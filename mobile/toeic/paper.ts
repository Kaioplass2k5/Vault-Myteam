import {buildPaper, PAPER_ID, type ToeicGroup, type ToeicItem} from './engine';

export const partNames = ['Mô tả ảnh', 'Hỏi và đáp', 'Hội thoại', 'Bài nói ngắn',
  'Hoàn thành câu', 'Hoàn thành văn bản', 'Đọc hiểu'];

// Metro bundles each matching file for offline use and evaluates it when requested.
declare const require: {
  context(directory: string, recursive: boolean, filter: RegExp): (path: string) => unknown;
};
const readGroups = require.context('.', true, /\/(listening|reading)\.json$/) as (path: string) => ToeicGroup[];
const media = require.context('.', true, /\/media\/(p1-\d\d\.jpg|audio\/p[1-4]-\d\d\.mp3)$/) as (path: string) => number | undefined;

export const PAPERS = [1, 2, 3, 4, 5, 6].map(number => {
  const digits = String(number).padStart(2, '0');
  return {number, id: number === 1 ? PAPER_ID : 'lingocraft-lr-' + String(number).padStart(3, '0') + '-v1',
    title: 'Đề số ' + digits, directory: number === 1 ? './' : './papers/' + digits + '/'};
});

function directoryFor(paperId: string) {
  const paper = PAPERS.find(entry => entry.id === paperId);
  if (!paper) throw Error('Không tìm thấy đề TOEIC: ' + paperId);
  return paper.directory;
}

const cache = new Map<string, ToeicItem[]>();
export function getPaper(paperId = PAPER_ID): ToeicItem[] {
  const cached = cache.get(paperId);
  if (cached) return cached;
  const directory = directoryFor(paperId);
  const items = buildPaper([...readGroups(directory + 'listening.json'), ...readGroups(directory + 'reading.json')]);
  cache.set(paperId, items);
  return items;
}

export function photoFor(group: ToeicGroup, paperId = PAPER_ID) {
  return group.photo ? media(directoryFor(paperId) + 'media/' + group.photo + '.jpg') : undefined;
}

export function audioSourceFor(groupId: string, paperId = PAPER_ID) {
  return media(directoryFor(paperId) + 'media/audio/' + groupId + '.mp3');
}
