import { expect, test } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const questionId = '00000000-0000-4000-8000-000000000003';
const track = { code: 'a1-daily', title: 'Giao tiếp hằng ngày' };
const prompt = 'She ___ to school every day.';
const nextPrompt = 'They ___ football on Sundays.';
const explanation = 'Với “she” ở hiện tại đơn, “go” thêm đuôi -es. Vì vậy chọn “goes”.';
const aiButton = 'Giải thích lỗi sai bằng AI';

async function evidence(page, name, caption) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const body = await page.screenshot({ animations: 'disabled' });
  await test.info().attach(caption, { body, contentType: 'image/png' });
  if (process.env.QA_CAPTURE_EVIDENCE === '1') {
    const dir = new URL('../reports/evidence/', import.meta.url);
    await mkdir(dir, { recursive: true });
    await writeFile(new URL(name + '.png', dir), body);
  }
}

// Start with an isolated learner session so the story begins at the lesson map.
async function openLesson(page, { cached = null, explain, captureHome = false } = {}) {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.addInitScript(() => {
    const user = { id: '00000000-0000-4000-8000-000000000001', user_metadata: {}, app_metadata: {} };
    localStorage.setItem('sb-qa-auth-token', JSON.stringify({
      token_type: 'bearer', access_token: 'qa-session', refresh_token: 'qa-refresh',
      expires_at: Math.floor(Date.now() / 1000) + 3600, user,
    }));
  });
  const calls = { cache: [], tutor: [] };
  const question = (id, prompt_text, options_json) => ({ id, prompt_text, options_json, exercise: { kind: 'mcq' } });
  const responses = {
    '/rest/v1/profiles': { display_name: 'QA', target_track: track.code, hearts_current: 5, xp_total: 0, streak_current: 0 },
    '/rest/v1/learning_tracks': [track],
    '/rest/v1/rpc/my_lesson_catalog': [{ id: 'qa-lesson', title: 'Hiện tại đơn', estimated_minutes: 2, total: 2, answered: 0, score_percent: null }],
    '/rest/v1/questions': [question(questionId, prompt, ['go', 'goes']), question('qa-next', nextPrompt, ['play', 'plays'])],
    '/rest/v1/lesson_answers': [],
  };
  await page.route('https://qa.invalid/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/rest/v1/rpc/check_lesson_answer') {
      const { qid, selected } = route.request().postDataJSON();
      expect(qid).toBe(questionId);
      return route.fulfill({ json: { correct: selected === 'goes', answer: 'goes', choice: selected } });
    }
    if (path === '/rest/v1/rpc/explain_my_answer') {
      calls.cache.push(route.request().postDataJSON());
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify(cached) });
    }
    if (path === '/functions/v1/lingocraft-ai/explain') {
      calls.tutor.push(route.request().postDataJSON());
      return explain ? explain(route) : route.fulfill({ json: { text: explanation } });
    }
    if (Object.hasOwn(responses, path)) return route.fulfill({ json: responses[path] });
    throw new Error('Thiếu dữ liệu thử cho ' + path);
  });
  await page.goto('/');
  const start = page.getByRole('button', { name: 'Bắt đầu bài học', exact: true });
  await expect(start).toBeVisible({ timeout: 60_000 });
  if (captureHome) await evidence(page, 'home', 'Lộ trình của học viên thử');
  await start.click();
  await expect(page.getByText(prompt, { exact: true })).toBeVisible();
  return calls;
}

async function answer(page, choice) {
  await page.getByRole('button', { name: choice, exact: true }).click();
  await page.getByRole('button', { name: 'Kiểm tra đáp án' }).click();
}

async function continueLesson(page) {
  await page.getByRole('button', { name: /^(Câu tiếp theo|Tiếp tục)$/ }).click();
  await expect(page.getByText(nextPrompt, { exact: true })).toBeVisible();
  // Allow the exit animation and the Expo warning overlay to settle before checking for stale children.
  await page.waitForTimeout(500);
  await expect(page.getByText(prompt, { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'go', exact: true })).toHaveCount(0);
  await expect(page.getByText(nextPrompt, { exact: true })).toHaveCount(1);
  const warnings = (await page.consoleMessages()).map(message => message.text());
  expect(warnings.filter(message => /two children with the same key|duplicate key/i.test(message))).toEqual([]);
  await expect(page.getByTestId('feedback-bottom-sheet')).toHaveCount(0);
}

async function wrongAnswerSheet(page) {
  const sheet = page.getByRole('dialog').getByTestId('feedback-bottom-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveCSS('background-color', 'rgb(255, 227, 231)');
  await expect(sheet.getByText('Đáp án đúng: goes', { exact: true })).toBeInViewport();
  await expect(sheet.getByRole('button', { name: 'Tiếp tục' })).toBeInViewport();
  const button = sheet.getByRole('button', { name: aiButton });
  await expect(button).toBeEnabled();
  await expect(button).toBeInViewport();
  await expect.poll(async () => {
    const box = await sheet.boundingBox();
    return box ? Math.abs(box.y + box.height - page.viewportSize().height) : Infinity;
  }).toBeLessThan(1);
  expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(48);
  return button;
}

test('TC-01 · AC-01 · chỉ hiện nút giải thích khi trả lời sai', async ({ page }) => {
  const calls = await openLesson(page);
  const button = page.getByRole('button', { name: aiButton });
  await expect(button).toHaveCount(0);
  await answer(page, 'goes');
  await expect(page.getByText(/Chính xác!/).first()).toBeVisible();
  await expect(button).toHaveCount(0);
  await expect(page.getByTestId('feedback-bottom-sheet')).toHaveCount(0);
  await continueLesson(page);
  expect(calls).toEqual({ cache: [], tutor: [] });
});

test('TC-02 · AC-01/02 · sai đáp án, bấm giải thích và dùng lời giải đã lưu', async ({ page }) => {
  const calls = await openLesson(page, { cached: explanation, captureHome: true });
  await answer(page, 'go');
  const button = await wrongAnswerSheet(page);
  expect(calls).toEqual({ cache: [], tutor: [] });
  await evidence(page, 'wrong-answer', 'Phản hồi sau đáp án sai');
  await button.click();
  const text = page.getByTestId('feedback-bottom-sheet').getByText(explanation, { exact: true });
  await expect(text).toBeInViewport();
  const size = await text.evaluate(el => {
    const style = getComputedStyle(el);
    return { font: parseFloat(style.fontSize), lines: el.scrollHeight / parseFloat(style.lineHeight) };
  });
  expect(size.font).toBeGreaterThanOrEqual(15);
  expect(size.font).toBeLessThanOrEqual(16);
  expect(size.lines).toBeLessThanOrEqual(4);
  expect(calls).toEqual({ cache: [{ qid: questionId }], tutor: [] });
  await continueLesson(page);
});

test('TC-03 · AC-02 · thiếu lời giải, hỏi trợ giảng đúng câu và hiển thị kết quả', async ({ page }) => {
  const reply = Promise.withResolvers();
  const calls = await openLesson(page, { cached: '   ', explain: async route => {
    expect(route.request().headers()).toMatchObject({ authorization: 'Bearer qa-session', apikey: 'offline-qa' });
    await reply.promise;
    await route.fulfill({ json: { text: explanation } });
  } });
  await answer(page, 'go');
  await page.getByRole('button', { name: aiButton }).click();
  try {
    await expect(page.getByRole('button', { name: 'Đang giải thích…' })).toBeDisabled();
  } finally {
    reply.resolve();
  }
  await expect(page.getByText(explanation, { exact: true })).toBeVisible();
  expect(calls).toEqual({ cache: [{ qid: questionId }], tutor: [{ question_id: questionId }] });
  await evidence(page, 'explained', 'Lời giải của trợ giảng giả lập');
  await continueLesson(page);
  await evidence(page, 'next-question', 'Câu kế tiếp sau khi đọc lời giải');
});

test('TC-04 · AC-03 · thử lại khi lời giải rỗng và đi tiếp khi mất kết nối', async ({ page }) => {
  let attempt = 0;
  const calls = await openLesson(page, { explain: route => {
    if (++attempt === 1) return route.fulfill({ json: { text: '   ' } });
    return route.abort('connectionfailed');
  } });
  await answer(page, 'go');
  await page.getByRole('button', { name: aiButton }).click();
  await expect(page.getByText(/Không đọc được lời giải/)).toBeVisible();
  await page.getByRole('button', { name: aiButton }).click();
  await expect(page.getByText(/Chưa tải được giải thích/)).toBeVisible();
  await evidence(page, 'offline', 'Khi trợ giảng mất kết nối');
  expect(calls.tutor).toEqual([{ question_id: questionId }, { question_id: questionId }]);
  await continueLesson(page);
});

test('TC-06 · AC-01/02 · mở lại bảng khi đang chờ và khi đã có lời giải', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const reply = Promise.withResolvers();
  const calls = await openLesson(page, { explain: async route => {
    await reply.promise;
    await route.fulfill({ json: { text: explanation } });
  } });
  async function reopen() {
    await page.getByRole('button', { name: 'Đóng phản hồi' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.getByRole('button', { name: 'Xem lại đáp án và giải thích' }).click();
  }
  await answer(page, 'go');
  await wrongAnswerSheet(page);
  await reopen();
  const button = await wrongAnswerSheet(page);
  expect(calls).toEqual({ cache: [], tutor: [] });
  await button.click();
  try {
    await expect.poll(() => calls.tutor.length).toBe(1);
    await reopen();
    await expect(page.getByRole('button', { name: 'Đang giải thích…' })).toBeDisabled();
    await evidence(page, 'reopened-pending', 'Bảng đang chờ lời giải sau khi mở lại');
  } finally {
    reply.resolve();
  }
  const text = page.getByTestId('feedback-bottom-sheet').getByText(explanation, { exact: true });
  await expect(text).toBeInViewport();
  await reopen();
  await expect(text).toBeInViewport();
  await evidence(page, 'reopened', 'Lời giải được giữ lại sau khi mở lại bảng');
  await continueLesson(page);
  await expect(page.getByText(explanation, { exact: true })).toHaveCount(0);
  expect(calls).toEqual({ cache: [{ qid: questionId }], tutor: [{ question_id: questionId }] });
});
