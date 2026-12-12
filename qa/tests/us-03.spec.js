import { expect, test } from '@playwright/test';

const questionId = '00000000-0000-4000-8000-000000000003';
const track = { code: 'a1-daily', title: 'Giao tiếp hằng ngày' };
const prompt = 'She ___ to school every day.';
const nextPrompt = 'They ___ football on Sundays.';
const explanation = 'Với chủ ngữ “she”, động từ ở hiện tại đơn thêm -s. Vì vậy chọn “goes”.';
const aiButton = 'Giải thích lỗi sai bằng AI';

// Start with an isolated learner session so the story begins at the lesson map.
async function openLesson(page, { cached = null, explain } = {}) {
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
    '/rest/v1/rpc/my_lesson_catalog': [{ id: 'qa-lesson', title: 'Hiện tại đơn', total: 2, answered: 0, score_percent: null }],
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
  await page.getByRole('button', { name: 'Bắt đầu bài học', exact: true }).click();
  await expect(page.getByText(prompt, { exact: true })).toBeVisible();
  return calls;
}

async function answer(page, choice) {
  await page.getByRole('button', { name: choice, exact: true }).click();
  await page.getByRole('button', { name: 'Kiểm tra đáp án' }).click();
}

async function continueLesson(page) {
  await page.getByRole('button', { name: 'Câu tiếp theo' }).click();
  await expect(page.getByText(nextPrompt, { exact: true })).toBeVisible();
}

test('TC-01 · AC-01 · chỉ hiện nút giải thích khi trả lời sai', async ({ page }) => {
  const calls = await openLesson(page);
  const button = page.getByRole('button', { name: aiButton });
  await expect(button).toHaveCount(0);
  await answer(page, 'goes');
  await expect(page.getByText(/Chính xác!/).first()).toBeVisible();
  await expect(button).toHaveCount(0);
  await continueLesson(page);
  expect(calls).toEqual({ cache: [], tutor: [] });
});

test('TC-02 · AC-01/02 · sai đáp án, bấm giải thích và dùng lời giải đã lưu', async ({ page }) => {
  const calls = await openLesson(page, { cached: explanation });
  await answer(page, 'go');
  await expect(page.getByText('Đáp án đúng: goes', { exact: true })).toBeVisible();
  const button = page.getByRole('button', { name: aiButton });
  await expect(button).toBeEnabled();
  expect(calls).toEqual({ cache: [], tutor: [] });
  await test.info().attach('Phản hồi sau đáp án sai', { body: await page.screenshot(), contentType: 'image/png' });
  await button.click();
  const text = page.getByText(explanation, { exact: true });
  await expect(text).toBeVisible();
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
  const calls = await openLesson(page, { explain: async route => {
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
  await continueLesson(page);
});

test('TC-04 · AC-03 · mất kết nối với trợ giảng vẫn học được câu kế', async ({ page }) => {
  const calls = await openLesson(page, { explain: route => route.abort('connectionfailed') });
  await answer(page, 'go');
  await page.getByRole('button', { name: aiButton }).click();
  await expect(page.getByText(/Chưa tải được giải thích/)).toBeVisible();
  await test.info().attach('Khi trợ giảng mất kết nối', { body: await page.screenshot(), contentType: 'image/png' });
  expect(calls.tutor).toEqual([{ question_id: questionId }]);
  await continueLesson(page);
});
