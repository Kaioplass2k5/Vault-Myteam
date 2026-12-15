import { expect, test } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const email = 'learner@example.invalid';
const track = { code: 'a1-daily', title: 'Giao tiếp hằng ngày' };
const lesson = { id: 'qa-present', title: 'Thì hiện tại đơn', estimated_minutes: 5 };
const bank = [
  ['She ___ to school every day.', ['go', 'goes'], 'goes'],
  ['My brother ___ football on Sundays.', ['plays', 'play'], 'plays'],
  ['We ___ books every week.', ['read', 'reads'], 'read'],
  ['The train ___ at eight.', ['leave', 'leaves'], 'leaves'],
  ['They ___ here on Mondays.', ['works', 'work'], 'work'],
];
const rule = 'Ở thì hiện tại đơn, she là chủ ngữ ngôi thứ ba số ít nên go đổi thành goes.';
const button = (page, name) => page.getByRole('button', { name, exact: true });
const visible = (page, text) => expect(page.getByText(text, { exact: true })).toBeVisible();

// The app stores its session in the browser. The Playwright process keeps
// simulated answers across page reloads and resets them between tests.
async function sandbox(page, { chooseTrack = false, total = 2, failFirst = false } = {}) {
  const localOrigin = new URL(test.info().project.use.baseURL).origin;
  const user = { id: randomUUID(), email, user_metadata: {}, app_metadata: {} };
  const profile = { display_name: 'QA', target_track: chooseTrack ? null : track.code,
    hearts_current: 5, xp_total: 0, streak_current: 0, reminder_time: null };
  const questions = bank.slice(0, total).map(([prompt_text, options_json], i) =>
    ({ id: 'qa-' + (i + 1), exercise: { kind: 'mcq' }, prompt_text, options_json }));
  const answers = new Map();
  const calls = { logins: 0, tracks: [], submissions: [], explanations: [] };
  let score = null;
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === localOrigin && url.hostname === '127.0.0.1') return route.continue();
    if (url.origin !== 'https://qa.invalid') return route.abort();
    const reply = json => route.fulfill({ json });
    if (url.pathname === '/auth/v1/token') {
      expect(url.searchParams.get('grant_type')).toBe('password');
      expect(request.postDataJSON().email).toBe(email);
      calls.logins++;
      return reply({ access_token: 'mock-session', refresh_token: 'mock-refresh',
        token_type: 'bearer', expires_in: 3600, user });
    }
    expect(request.headers().authorization).toBe('Bearer mock-session');
    switch (url.pathname) {
      case '/rest/v1/profiles':
        expect(url.searchParams.get('id')).toBe('eq.' + user.id);
        if (request.method() === 'PATCH') {
          const { target_track } = request.postDataJSON();
          calls.tracks.push(target_track);
          profile.target_track = target_track;
        }
        return reply(profile);
      case '/rest/v1/learning_tracks':
        return reply([track, { code: 'office', title: 'Tiếng Anh công sở' }]);
      case '/rest/v1/rpc/my_lesson_catalog':
        expect(request.postDataJSON().track_code).toBe(profile.target_track);
        return reply([{ ...lesson, total, answered: answers.size, score_percent: null, ...score }]);
      case '/rest/v1/questions':
        expect(url.searchParams.get('lesson_id')).toBe('eq.' + lesson.id);
        return reply(questions);
      case '/rest/v1/lesson_answers':
        return reply([...answers.values()]);
      case '/rest/v1/rpc/check_lesson_answer': {
        const { qid, selected } = request.postDataJSON();
        calls.submissions.push(qid);
        if (failFirst && calls.submissions.length === 1) {
          return route.fulfill({ status: 400, json: { message: 'SIMULATED_SYNC_ERROR' } });
        }
        const index = questions.findIndex(q => q.id === qid);
        expect(questions[index].options_json).toContain(selected);
        const answer = bank[index][2];
        const correct = selected === answer;
        answers.set(qid, { question_id: qid, choice: selected, is_correct: correct });
        const count = [...answers.values()].filter(a => a.is_correct).length;
        profile.xp_total = count * 10;
        profile.hearts_current = 5 - (answers.size - count);
        if (answers.size === total) {
          score = { score_percent: Math.round(100 * count / total), xp_earned: profile.xp_total };
          profile.streak_current = 1;
        }
        return reply({ correct, answer, choice: selected });
      }
      case '/rest/v1/rpc/explain_my_answer':
        calls.explanations.push(request.postDataJSON().qid);
        return reply(rule);
      case '/rest/v1/user_progress':
        expect(url.searchParams.get('lesson_id')).toBe('eq.' + lesson.id);
        return reply(score ? [score] : []);
      case '/rest/v1/rpc/my_lesson_mistakes':
        expect(request.postDataJSON().lesson).toBe(lesson.id);
        return reply(questions.flatMap(({ id, prompt_text }, i) => {
          const saved = answers.get(id);
          return saved && !saved.is_correct
            ? [{ id, prompt: prompt_text, choice: saved.choice, answer: bank[i][2] }] : [];
        }));
      default:
        throw new Error('Thiếu dữ liệu thử cho ' + url.pathname);
    }
  });
  await page.goto('/');
  const tab = page.getByRole('tab', { name: 'Đăng nhập' });
  await expect(tab).toBeVisible({ timeout: 60_000 });
  await tab.click();
  return calls;
}

async function login(page) {
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(randomUUID());
  await button(page, 'Đăng nhập bằng email').click();
}

async function begin(page, options) {
  const calls = await sandbox(page, options);
  await login(page);
  await button(page, 'Bắt đầu bài học').click();
  await visible(page, bank[0][0]);
  return calls;
}

async function submit(page, choice) {
  await button(page, choice).click();
  await button(page, 'Kiểm tra đáp án').click();
}

async function capture(page, name) {
  if (process.env.QA_CAPTURE_EVIDENCE !== '1') return;
  const dir = new URL('../reports/acceptance/', import.meta.url);
  await mkdir(dir, { recursive: true });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await writeFile(new URL(name + '.png', dir), await page.screenshot({ animations: 'disabled' }));
}

test('SIM-01 · Chặn email sai, đăng nhập và lưu lộ trình', async ({ page }) => {
  const calls = await sandbox(page, { chooseTrack: true });
  await page.getByLabel('Email', { exact: true }).fill('learner.@example.invalid');
  await button(page, 'Đăng nhập bằng email').click();
  await visible(page, 'Xóa dấu chấm ngay trước @ trong địa chỉ email.');
  await visible(page, 'Nhập mật khẩu.');
  expect(calls.logins).toBe(0);
  await login(page);
  await page.getByRole('button', { name: /Giao tiếp hằng ngày/ }).click();
  await button(page, 'Tiếng Anh công sở').click();
  await button(page, 'Lưu lộ trình').click();
  await expect(button(page, 'Bắt đầu bài học')).toBeVisible();
  expect(calls.tracks).toEqual(['office']);
  await page.reload();
  await visible(page, 'Tiếng Anh công sở');
  expect(calls.logins).toBe(1);
});

test('SIM-02 · Đọc lời giải, làm câu tương tự, xem lỗi và luyện lại', async ({ page }) => {
  const calls = await begin(page);
  await submit(page, 'go');
  await button(page, 'Giải thích lỗi sai bằng AI').click();
  await visible(page, rule);
  await button(page, 'Tiếp tục').click();
  await visible(page, bank[1][0]);
  await submit(page, 'plays');
  await button(page, 'Xem kết quả').click();
  await visible(page, 'Hoàn thành bài học!');
  await visible(page, 'Độ chính xác 50% · 10 XP');
  await button(page, 'Xem lại câu đã sai').click();
  await visible(page, 'Bạn chọn: go');
  await visible(page, 'Đáp án: goes');
  await capture(page, 'mistakes');
  await button(page, 'Luyện lại toàn bài').click();
  await submit(page, 'goes');
  await button(page, 'Câu tiếp theo').click();
  await submit(page, 'plays');
  await button(page, 'Xem kết quả').click();
  await visible(page, 'Đúng 2/2 câu');
  await visible(page, 'Đã sửa đúng');
  await visible(page, 'Đúng cả hai lần');
  expect(calls.submissions).toEqual(['qa-1', 'qa-2']);
  expect(calls.explanations).toEqual(['qa-1']);
  await capture(page, 'replay');
});

test('SIM-03 · Tải lại khi đang học và sau khi hoàn thành', async ({ page }) => {
  const calls = await begin(page);
  await submit(page, 'goes');
  await expect(button(page, 'Câu tiếp theo')).toBeEnabled();
  await page.reload();
  await expect(button(page, 'Học tiếp từ câu 2')).toBeVisible();
  await expect(page.getByLabel('10 XP', { exact: true })).toBeVisible();
  await capture(page, 'resume');
  await button(page, 'Học tiếp từ câu 2').click();
  await visible(page, bank[1][0]);
  await expect(page.getByText(bank[0][0])).toHaveCount(0);
  await submit(page, 'plays');
  await button(page, 'Xem kết quả').click();
  await visible(page, 'Độ chính xác 100% · 20 XP');
  await page.reload();
  await expect(page.getByText(/^Đã hoàn thành 1\/\d+ bài$/)).toBeVisible();
  await expect(page.getByLabel('20 XP', { exact: true })).toBeVisible();
  expect(calls.submissions).toEqual(['qa-1', 'qa-2']);
  expect(calls.logins).toBe(1);
});

test('SIM-04 · Thử lại sau lỗi đồng bộ và hoàn thành bài năm câu', async ({ page }) => {
  const calls = await begin(page, { total: 5, failFirst: true });
  await submit(page, 'goes');
  await visible(page, 'Chưa đồng bộ được kết quả. Hãy thử lại.');
  await visible(page, bank[0][0]);
  await button(page, 'Kiểm tra đáp án').click();
  for (const [prompt, , answer] of bank.slice(1)) {
    await button(page, 'Câu tiếp theo').click();
    await visible(page, prompt);
    await submit(page, answer);
  }
  await button(page, 'Xem kết quả').click();
  await visible(page, 'Độ chính xác 100% · 50 XP');
  await button(page, 'Xem lại câu đã sai').click();
  await visible(page, 'Bạn đã trả lời đúng tất cả các câu.');
  expect(calls.submissions).toEqual(['qa-1', 'qa-1', 'qa-2', 'qa-3', 'qa-4', 'qa-5']);
  await capture(page, 'completed');
});
