import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {buildPaper, grade, finishSection, startSession} from '../toeic/engine.ts';

const root = new URL('../toeic/', import.meta.url);
const readBank = (directory, name) => JSON.parse(readFileSync(new URL(name + '.json', directory), 'utf8'));

test('six complete papers ship independently answerable items and their own listening media', () => {
  const passages = new Set();
  const photos = new Set();
  const recordings = new Set();
  const gapSentences = new Set();
  const choicesByPrompt = new Set();
  for (let number = 1; number <= 6; number++) {
    const directory = number === 1 ? root : new URL('papers/' + String(number).padStart(2, '0') + '/', root);
    const listening = readBank(directory, 'listening');
    const reading = readBank(directory, 'reading');
    const paper = buildPaper([...listening, ...reading]);
    assert.equal(paper.length, 200);
    for (const {id, question} of paper) {
      const fingerprint = JSON.stringify([question.prompt, [...question.options].sort()]);
      assert.equal(choicesByPrompt.has(fingerprint), false, 'Reused question and answer choices in paper ' + number + ': ' + id);
      choicesByPrompt.add(fingerprint);
    }
    assert.deepEqual([1, 2, 3, 4].map(p => listening.filter(g => g.part === p).length), [6, 25, 13, 10]);
    for (const group of listening) {
      assert.equal(group.questions.length, group.part < 3 ? 1 : 3);
      assert.ok(group.script?.trim());
      const audio = readFileSync(new URL('media/audio/' + group.id + '.mp3', directory));
      assert.ok(audio.length > 5000, group.id);
      const audioHash = createHash('sha256').update(audio).digest('hex');
      assert.equal(recordings.has(audioHash), false, 'Reused recording ' + group.id);
      recordings.add(audioHash);
      if (group.part !== 1) continue;
      const photo = createHash('sha256').update(readFileSync(new URL('media/' + group.photo + '.jpg', directory))).digest('hex');
      assert.equal(photos.has(photo), false, 'Reused photo ' + group.id);
      photos.add(photo);
    }
    for (const group of reading) {
      if (group.part === 5) {
        const stem = group.questions[0].prompt.toLowerCase();
        assert.equal(gapSentences.has(stem), false, stem);
        gapSentences.add(stem);
      } else {
        assert.ok(group.passage?.trim());
        assert.equal(passages.has(group.passage), false, 'Reused passage ' + group.id);
        passages.add(group.passage);
        if (group.part === 6) assert.equal(group.questions.length, 4);
      }
    }
    const answers = Object.fromEntries(paper.map(item => [item.id, item.question.answer]));
    const exam = {...startSession(paper, 'exam', undefined, '', 0, 'paper-' + number), answers};
    const result = grade(finishSection(finishSection(exam, paper, 1), paper, 2), paper);
    assert.equal(result.correct, 200);
    assert.equal(result.answered, 200);
  }
  assert.equal(photos.size, 36);
  assert.equal(recordings.size, 324);
  assert.equal(gapSentences.size, 180);
  assert.equal(choicesByPrompt.size, 1200);
});
