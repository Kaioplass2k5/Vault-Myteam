import cafe from './cafe.json';
import city from './city.json';
import work from './work.json';
import hotel from './hotel.json';
import airport from './airport.json';
import shopping from './shopping.json';
import classroom from './classroom.json';
import clothing from './clothing.json';
import technology from './technology.json';
import health from './health.json';
import nature from './nature.json';
import sports from './sports.json';
import {fold, type VocabularyTopic} from './study';

export const topics: VocabularyTopic[] = [cafe, city, work, hotel, airport, shopping, classroom, clothing, technology, health, nature, sports];
const vocabularyEntries = topics.flatMap(topic => topic.words.map((word, index) => ({
  word, topic, index, searchTerm: fold(word.term), searchMeaning: fold(word.meaning),
})));
export const wordsByTerm = new Map(vocabularyEntries.map(({word}) => [word.term, word]));

export function findWords(query: string) {
  const search = fold(query.trim());
  if (!search) return [];
  const parts = search.split(/\s+/);
  const matches = vocabularyEntries.filter(entry => parts.every(part =>
    entry.searchTerm.includes(part) || entry.searchMeaning.includes(part)));
  function rank(entry: typeof matches[number]) {
    if (entry.searchTerm === search || entry.searchMeaning === search) return 0;
    return entry.searchTerm.startsWith(search) || entry.searchMeaning.startsWith(search) ? 1 : 2;
  }
  return matches.sort((a, b) => rank(a) - rank(b));
}
