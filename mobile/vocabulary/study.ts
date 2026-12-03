export type VocabularyWord = {
  term: string;
  ipa: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  usage?: string;
  credit?: {author: string; url: string; license: string; licenseUrl: string};
};

export type VocabularyTopic = {id: string; title: string; words: VocabularyWord[]};

export const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

const legacyTerms: Record<string, string> = {
  'a cup of tea': 'tea', 'without sugar': 'sugar', 'to go': 'takeout', 'pay by card': 'card',
  'the bill': 'bill', 'oat milk': 'milk', 'black tea': 'tea', 'another coffee': 'coffee',
  'bus stop': 'stop', 'turn left': 'left', 'across from': 'opposite', 'single ticket': 'ticket',
  'get off': 'exit', 'rush hour': 'rush', 'reschedule a meeting': 'reschedule', 'meet a deadline': 'deadline',
  'an attachment': 'attachment', 'an update': 'update', 'take notes': 'note', 'room key': 'key',
  'check out': 'checkout', 'boarding pass': 'pass', 'departure gate': 'gate', 'carry-on bag': 'bag',
  'fitting room': 'fitting', 'price tag': 'price', 'hand in': 'submit',
};

export function restoreBookmarks(stored: unknown, known: ReadonlyMap<string, VocabularyWord>) {
  const result = new Set<string>();
  if (Array.isArray(stored)) {
    for (const old of stored) {
      if (typeof old !== 'string') continue;
      const term = known.has(old) ? old : legacyTerms[old];
      if (known.has(term)) result.add(term);
    }
  }
  return [...result];
}

export function vocabularyExercises(words: VocabularyWord[]) {
  const offset = Math.ceil(words.length / 2);
  return words.map((word, index) => {
    // Nearby cards often introduce a general word and a more specific one (cup and mug).
    const alternative = words[(index + offset) % words.length];
    return {prompt: 'Từ nào có nghĩa là “' + word.meaning + '”?', answer: word.term,
      distractor: alternative.term, why: word.term + ' (' + word.partOfSpeech.toLowerCase() + ') nghĩa là ' + word.meaning + '. ' + word.example};
  });
}
