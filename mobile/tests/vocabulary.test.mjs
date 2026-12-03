import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import test from 'node:test';
import {restoreBookmarks, vocabularyExercises} from '../vocabulary/study.ts';

const directory = new URL('../vocabulary/', import.meta.url);
const topics = readdirSync(directory).filter(file => file.endsWith('.json')).map(file =>
  JSON.parse(readFileSync(new URL(file, directory), 'utf8')));
const allWords = topics.flatMap(topic => topic.words);
const known = new Map(allWords.map(word => [word.term, word]));

test('each topic offers at least 50 distinct single words with a usable card and practice question', () => {
  assert.ok(topics.length >= 12);
  assert.equal(new Set(topics.map(topic => topic.id)).size, topics.length);
  assert.equal(known.size, allWords.length, 'duplicate English headword in the library');
  for (const {id, words} of topics) {
    assert.ok(words.length >= 50, id);
    const questions = vocabularyExercises(words);
    assert.equal(questions.length, words.length);
    for (const [i, word] of words.entries()) {
      assert.match(word.term, /^[a-z]+$/);
      assert.match(word.ipa, /^\/.+\/$/);
      assert.ok(word.partOfSpeech && word.meaning.trim());
      assert.match(word.example, new RegExp('\\b' + word.term + '\\b', 'i'));
      if (word.credit) assert.ok(word.credit.author && word.credit.license && word.credit.url && word.credit.licenseUrl);
      assert.equal(questions[i].answer, word.term);
      assert.ok(known.has(questions[i].distractor));
      assert.notEqual(questions[i].distractor, word.term);
    }
  }
});

test('old phrase bookmarks migrate to single words in the original order and merge duplicates', () => {
  const old = ['a cup of tea', 'hotel room not in this library', 'black tea', 'menu', 'to go',
    'carry-on bag', 'boarding pass', 'check out', 'fitting room', 'take notes', 'hand in', 8];
  const result = ['tea', 'menu', 'takeout', 'bag', 'pass', 'checkout', 'fitting', 'note', 'submit'];
  assert.deepEqual(restoreBookmarks(old, known), result);
  assert.deepEqual(restoreBookmarks(result, known), result);
  assert.deepEqual(restoreBookmarks(null, known), []);
});
