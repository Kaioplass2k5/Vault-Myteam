import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceClock, buildPaper, canPlay, canPlayGroup, checkPracticeAnswer, checkPracticeAnswerAt,
  chooseAnswer, chooseAnswerAt, filterItems, finishSection, goTo, grade, markGroupPlayed, markPlayed,
  PART_COUNTS, remainingSeconds, restoreSession, sessionItems, startSession,
} from '../toeic/engine.ts';

const start = 1_800_000_000_000;
const minute = 60_000;
const groups = Object.entries(PART_COUNTS).map(([partKey, count]) => {
  const part = Number(partKey);
  return {
    id: 'demo-' + part, part, title: 'Group ' + part, tags: ['Office'], script: 'Audio',
    questions: Array.from({length: count}, (_, i) => ({
      prompt: 'Question ' + i, options: part === 2 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'],
      answer: i % 3, tag: i === 0 ? 'Mục đích' : 'Chi tiết', why: 'Explanation.',
    })),
  };
});
const paper = buildPaper(groups);
const roundTrip = (s, now = start) => restoreSession(JSON.stringify(s), paper, now);

test('paper validates quotas and choice count, retaining numbering for filtered items', () => {
  assert.deepEqual(paper.map(i => i.number), Array.from({length: 200}, (_, i) => i + 1));
  assert.equal(filterItems(paper, [3], 'Office').length, 39);
  const chosen = filterItems(paper, [2, 3], 'Mục đích');
  assert.deepEqual(chosen.map(item => item.number), [7, 32]);
  assert.equal(chosen[1].group.script, 'Audio');
  assert.throws(() => buildPaper(groups.slice(1)));
  const invalid = structuredClone(groups);
  invalid[1].questions[0].options.push('D');
  assert.throws(() => buildPaper(invalid));
  assert.throws(() => startSession(paper, 'practice', [1], 'Missing tag', start));
});

test('practice resumes the filtered set, locks only checked answers and grades skipped items', () => {
  let s = startSession(paper, 'practice', [3, 2, 3], 'Mục đích', start);
  const items = sessionItems(paper, s);
  assert.deepEqual(s.parts, [2, 3]);
  assert.equal(remainingSeconds(s, start), null);
  assert.equal(grade(s, items), null);
  assert.equal(checkPracticeAnswer(s, items), s);
  s = chooseAnswer(s, items, 0, start);
  s = checkPracticeAnswer(s, items);
  assert.equal(chooseAnswer(s, items, 1, start), s);
  assert.equal(markPlayed(s, items, start), s);
  assert.equal(canPlay(s, items, start), true);
  s = goTo(s, items, 1, start);
  assert.deepEqual(roundTrip(s, start + 10 * minute), s);
  s = finishSection(s, items, start);
  assert.deepEqual(grade(s, items), {
    total: 2, correct: 1, answered: 1,
    parts: [{label: 'Part 2', total: 1, correct: 1, answered: 1}, {label: 'Part 3', total: 1, correct: 0, answered: 0}],
    tags: [{label: 'Mục đích', total: 2, correct: 1, answered: 1}],
  });
  assert.equal(goTo(s, items, 0, start), s);
});

test('exam allows one audio play per group and keeps attempts within the active section', () => {
  let s = startSession(paper, 'exam', [7], 'ignored', start);
  assert.equal(sessionItems(paper, s).length, 200);
  assert.equal(goTo(s, paper, 100, start), s);
  s = markPlayed(s, paper, start);
  assert.equal(canPlay(s, paper, start), false);
  s = goTo(s, paper, 1, start);
  assert.equal(canPlay(s, paper, start), false);
  s = goTo(s, paper, 6, start);
  assert.equal(canPlay(s, paper, start), true);
  s = goTo(s, paper, 0, start);
  assert.equal(canPlay(roundTrip(s), paper, start), false);
  assert.equal(checkPracticeAnswer(s, paper), s);
  s = finishSection(s, paper, start + minute);
  assert.equal(s.index, 100);
  assert.equal(s.deadline, start + 76 * minute);
  assert.equal(goTo(s, paper, 99, start + minute), s);
});

test('deadline passes in the background, preserves the Reading deadline and ignores stale touches', () => {
  const s = startSession(paper, 'exam', undefined, undefined, start);
  const endListening = start + 45 * minute;
  const deadline = start + 120 * minute;
  assert.equal(remainingSeconds(s, endListening - 1), 1);
  const reading = chooseAnswer(s, paper, 0, endListening);
  assert.equal(reading.phase, 'reading');
  assert.deepEqual(reading.answers, {});
  assert.equal(reading.index, 100);
  assert.equal(reading.deadline, deadline);
  assert.deepEqual(roundTrip(s, start + 70 * minute), reading);
  assert.deepEqual(finishSection(s, paper, endListening), reading);
  const answered = chooseAnswer(reading, paper, 0, deadline - 1);
  const finished = chooseAnswer(answered, paper, 1, deadline);
  assert.equal(finished.phase, 'finished');
  assert.equal(finished.finishedAt, deadline);
  assert.equal(grade(finished, paper).correct, 1);
  assert.equal(grade(finished, paper).total, 200);
  assert.equal(advanceClock(s, paper, deadline + 10 * minute).finishedAt, deadline);
  assert.equal(roundTrip(answered, deadline + 10 * minute).phase, 'finished');
});

test('restore rejects incompatible paper, invalid indices, answers, duplicate plays and malformed JSON', () => {
  const s = startSession(paper, 'exam', undefined, undefined, start);
  for (const changes of [
    {paperId: 'old'}, {parts: []}, {index: 100}, {index: -1}, {deadline: s.deadline + 1},
    {phase: ['listening']}, {answers: {'unknown': 1}}, {answers: {[paper[100].id]: 1}},
    {answers: {[paper[6].id]: 3}}, {played: ['demo-1', 'demo-1']}, {played: ['demo-7']},
  ]) assert.equal(roundTrip({...s, ...changes}), null);
  assert.equal(restoreSession('{', paper), null);
  assert.equal(restoreSession(null, paper), null);
});

test('one Part accepts out-of-order answers, checks and independent group plays', () => {
  let s = startSession(paper, 'practice', [2], '', start);
  const items = sessionItems(paper, s);
  s = chooseAnswerAt(s, items, 24, 2, start);
  s = chooseAnswerAt(s, items, 5, 1, start);
  s = checkPracticeAnswerAt(s, items, 24);
  assert.deepEqual(s.answers, {[items[24].id]: 2, [items[5].id]: 1});
  assert.deepEqual(s.checked, [items[24].id]);
  assert.equal(chooseAnswerAt(s, items, 24, 0, start), s);
  assert.equal(checkPracticeAnswerAt(s, items, 0), s);
  s = chooseAnswerAt(s, items, 5, 2, start);
  assert.equal(s.answers[items[5].id], 2);

  const exam = startSession(paper, 'exam', undefined, '', start);
  const played = markGroupPlayed(exam, paper, paper[8].group.id, start);
  assert.equal(canPlayGroup(played, paper, paper[0].group.id, start), true);
  assert.equal(canPlayGroup(played, paper, paper[8].group.id, start), false);
  assert.equal(markGroupPlayed(played, paper, 'missing', start), played);
  assert.equal(chooseAnswerAt(played, paper, 199, 0, start), played);
  const reading = chooseAnswerAt(played, paper, 8, 1, start + 45 * minute);
  assert.equal(reading.phase, 'reading');
  assert.deepEqual(reading.answers, {});
  assert.equal(markGroupPlayed(reading, paper, paper[0].group.id, start + 46 * minute), reading);
});

test('restore isolates papers even when every question uses the same local ID', () => {
  const secondId = 'lingocraft-lr-002-v1';
  let s = startSession(paper, 'exam', undefined, '', start, secondId);
  s = chooseAnswerAt(s, paper, 5, 1, start);
  const raw = JSON.stringify(s);
  assert.equal(restoreSession(raw, paper, start), null);
  assert.deepEqual(restoreSession(raw, paper, start, secondId), s);
  assert.equal(restoreSession(raw, paper, start, 'lingocraft-lr-003-v1'), null);
  assert.deepEqual(roundTrip(startSession(paper, 'exam', undefined, '', start)).answers, {});
});
