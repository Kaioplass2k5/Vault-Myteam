export const PAPER_ID = 'lingocraft-lr-001-v1';
export const PART_COUNTS: Readonly<Record<number, number>> = {1: 6, 2: 25, 3: 39, 4: 30, 5: 30, 6: 16, 7: 54};
const ALL_PARTS = [1, 2, 3, 4, 5, 6, 7];
const LISTENING_MS = 45 * 60_000;
const READING_MS = 75 * 60_000;

export type ToeicQuestion = {
  prompt: string;
  options: string[];
  answer: number;
  why: string;
  tag: string;
};

export type ToeicGroup = {
  id: string;
  part: number;
  title: string;
  tags: string[];
  photo?: string;
  graphic?: string;
  script?: string;
  passage?: string;
  questions: ToeicQuestion[];
};

export type ToeicItem = {id: string; number: number; group: ToeicGroup; question: ToeicQuestion};
type Mode = 'practice' | 'exam';
type Phase = 'practice' | 'listening' | 'reading' | 'finished';
export type ToeicSession = {
  paperId: string;
  mode: Mode;
  phase: Phase;
  startedAt: number;
  deadline: number | null;
  finishedAt: number | null;
  parts: number[];
  tag: string;
  index: number;
  answers: Record<string, number>;
  checked: string[];
  played: string[];
};

export function buildPaper(groups: readonly ToeicGroup[]): ToeicItem[] {
  const counts: Record<number, number> = {};
  const ids = new Set<string>();
  const items: ToeicItem[] = [];
  let previousPart = 0;
  for (const group of groups) {
    if (!ALL_PARTS.includes(group.part) || group.part < previousPart ||
        ids.has(group.id) || !group.id || !group.questions.length) {
      throw Error('Nhóm câu hỏi trong đề không hợp lệ: ' + group.id);
    }
    previousPart = group.part;
    ids.add(group.id);
    for (const [position, question] of group.questions.entries()) {
      const size = group.part === 2 ? 3 : 4;
      if (question.options.length !== size || new Set(question.options).size !== size ||
          !Number.isInteger(question.answer) || question.answer < 0 || question.answer >= size ||
          !question.prompt || !question.why || !question.tag) {
        throw Error('Câu hỏi trong đề không hợp lệ: ' + group.id + '/' + (position + 1));
      }
      items.push({id: group.id + '/' + (position + 1), number: items.length + 1, group, question});
      counts[group.part] = (counts[group.part] ?? 0) + 1;
    }
  }
  if (ALL_PARTS.some(part => counts[part] !== PART_COUNTS[part])) {
    throw Error('Phân bổ số câu chưa đúng cấu trúc đề 200 câu.');
  }
  return items;
}

export function filterItems(paper: ToeicItem[], parts: number[] = ALL_PARTS, tag = '') {
  return paper.filter(({group, question}) => parts.includes(group.part) &&
    (!tag || question.tag === tag || group.tags.includes(tag)));
}

export function startSession(paper: ToeicItem[], mode: Mode, parts: number[] = ALL_PARTS, tag = '', now = Date.now(), paperId = PAPER_ID): ToeicSession {
  const selected = mode === 'exam' ? [...ALL_PARTS] : ALL_PARTS.filter(part => parts.includes(part));
  const category = mode === 'exam' ? '' : tag;
  if (!filterItems(paper, selected, category).length) throw Error('Chưa có câu hỏi khớp với lựa chọn.');
  return {
    paperId, mode, parts: selected, tag: category, phase: mode === 'exam' ? 'listening' : 'practice',
    startedAt: now, deadline: mode === 'exam' ? now + LISTENING_MS : null,
    finishedAt: null, index: 0, answers: {}, checked: [], played: [],
  };
}

export function sessionItems(paper: ToeicItem[], s: ToeicSession) {
  return s.mode === 'exam' ? paper : filterItems(paper, s.parts, s.tag);
}

function submit(s: ToeicSession, now: number): ToeicSession {
  return {...s, phase: 'finished', deadline: null, finishedAt: now};
}

function beginReading(s: ToeicSession, items: ToeicItem[], at: number): ToeicSession {
  return {...s, phase: 'reading', index: items.findIndex(item => item.group.part === 5), deadline: at + READING_MS};
}

// A phone waking up in Reading gets only the time left on the original schedule.
export function advanceClock(s: ToeicSession, items: ToeicItem[], now = Date.now()): ToeicSession {
  if (s.deadline === null || now < s.deadline) return s;
  if (s.phase === 'listening') {
    const reading = beginReading(s, items, s.deadline);
    return now >= reading.deadline! ? submit(reading, reading.deadline!) : reading;
  }
  return submit(s, s.deadline);
}

export function remainingSeconds(s: ToeicSession, now = Date.now()): number | null {
  return s.deadline === null ? null : Math.max(0, Math.ceil((s.deadline - now) / 1000));
}

function allowedAt(phase: Phase, item: ToeicItem) {
  return phase === 'practice' || (phase === 'listening' && item.group.part <= 4) ||
    (phase === 'reading' && item.group.part >= 5);
}

export function goTo(s: ToeicSession, items: ToeicItem[], index: number, now = Date.now()): ToeicSession {
  const current = advanceClock(s, items, now);
  if (current !== s || !Number.isInteger(index) || !items[index] || !allowedAt(s.phase, items[index])) return current;
  return index === s.index ? s : {...s, index};
}

export function chooseAnswer(s: ToeicSession, items: ToeicItem[], option: number, now = Date.now()): ToeicSession {
  return chooseAnswerAt(s, items, s.index, option, now);
}

export function chooseAnswerAt(s: ToeicSession, items: ToeicItem[], index: number, option: number, now = Date.now()): ToeicSession {
  const current = advanceClock(s, items, now);
  const item = items[index];
  if (current !== s || !item || !allowedAt(s.phase, item) || s.checked.includes(item.id) ||
      !Number.isInteger(option) || option < 0 || option >= item.question.options.length) return current;
  return {...s, index, answers: {...s.answers, [item.id]: option}};
}

export function checkPracticeAnswer(s: ToeicSession, items: ToeicItem[]): ToeicSession {
  return checkPracticeAnswerAt(s, items, s.index);
}

export function checkPracticeAnswerAt(s: ToeicSession, items: ToeicItem[], index: number): ToeicSession {
  const id = items[index]?.id;
  if (s.phase !== 'practice' || !id || s.answers[id] === undefined || s.checked.includes(id)) return s;
  return {...s, index, checked: [...s.checked, id]};
}

export function canPlay(s: ToeicSession, items: ToeicItem[], now = Date.now()) {
  return canPlayGroup(s, items, items[s.index]?.group.id, now);
}

export function canPlayGroup(s: ToeicSession, items: ToeicItem[], groupId: string | undefined, now = Date.now()) {
  const group = items.find(item => item.group.id === groupId)?.group;
  if (!group || group.part > 4) return false;
  return s.phase === 'practice' ||
    (s.phase === 'listening' && s.deadline !== null && now < s.deadline && !s.played.includes(group.id));
}

export function markPlayed(s: ToeicSession, items: ToeicItem[], now = Date.now()): ToeicSession {
  return markGroupPlayed(s, items, items[s.index]?.group.id, now);
}

export function markGroupPlayed(s: ToeicSession, items: ToeicItem[], groupId: string | undefined, now = Date.now()): ToeicSession {
  const current = advanceClock(s, items, now);
  if (current !== s || !groupId || s.mode === 'practice' || !canPlayGroup(s, items, groupId, now)) return current;
  return {...s, played: [...s.played, groupId]};
}

export function finishSection(s: ToeicSession, items: ToeicItem[], now = Date.now()): ToeicSession {
  const current = advanceClock(s, items, now);
  if (current !== s || s.phase === 'finished') return current;
  return s.phase === 'listening' ? beginReading(s, items, now) : submit(s, now);
}

type Bucket = {label: string; correct: number; total: number; answered: number};

export function grade(s: ToeicSession, items: ToeicItem[]) {
  if (s.phase !== 'finished') return null;
  const parts = new Map<string, Bucket>();
  const tags = new Map<string, Bucket>();
  let correct = 0;
  let answered = 0;
  function add(buckets: Map<string, Bucket>, label: string, tried: boolean, right: boolean) {
    const bucket = buckets.get(label) ?? {label, correct: 0, total: 0, answered: 0};
    bucket.total++;
    bucket.correct += Number(right);
    bucket.answered += Number(tried);
    buckets.set(label, bucket);
  }
  for (const {id, group, question} of items) {
    const tried = s.answers[id] !== undefined;
    const right = s.answers[id] === question.answer;
    answered += Number(tried);
    correct += Number(right);
    add(parts, 'Part ' + group.part, tried, right);
    add(tags, question.tag, tried, right);
  }
  return {correct, total: items.length, answered, parts: [...parts.values()],
    tags: [...tags.values()].sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total)};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function orderedParts(value: unknown): value is number[] {
  return Array.isArray(value) && value.length > 0 && value.every((part, i) =>
    ALL_PARTS.includes(part) && (i === 0 || value[i - 1] < part));
}

function stringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(v => typeof v === 'string') && new Set(value).size === value.length;
}

export function restoreSession(raw: string | null, paper: ToeicItem[], now = Date.now(), paperId = PAPER_ID): ToeicSession | null {
  if (!raw) return null;
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return null; }
  if (!isRecord(data) || data.paperId !== paperId || (data.mode !== 'exam' && data.mode !== 'practice') ||
      typeof data.phase !== 'string' || typeof data.tag !== 'string' || !orderedParts(data.parts) ||
      typeof data.startedAt !== 'number' || !Number.isFinite(data.startedAt) ||
      typeof data.index !== 'number' || !Number.isInteger(data.index) || !isRecord(data.answers) ||
      !stringList(data.checked) || !stringList(data.played)) return null;
  if (data.mode === 'exam') {
    if (data.parts.length !== ALL_PARTS.length || data.tag || data.checked.length ||
        !['listening','reading','finished'].includes(data.phase)) return null;
  } else if ((data.phase !== 'practice' && data.phase !== 'finished') || data.played.length) return null;
  const activeTimer = data.phase === 'listening' || data.phase === 'reading';
  if (activeTimer) {
    if (typeof data.deadline !== 'number' || !Number.isFinite(data.deadline)) return null;
    const fromStart = data.deadline - data.startedAt;
    if (data.phase === 'listening' ? fromStart !== LISTENING_MS : fromStart < READING_MS || fromStart > LISTENING_MS + READING_MS) return null;
  } else if (data.deadline !== null) return null;
  if (data.phase === 'finished' ? typeof data.finishedAt !== 'number' || !Number.isFinite(data.finishedAt) : data.finishedAt !== null) return null;

  const s = data as unknown as ToeicSession;
  const items = sessionItems(paper, s);
  if (!items[s.index] || (s.phase !== 'finished' && !allowedAt(s.phase, items[s.index]))) return null;
  const byId = new Map(items.map(item => [item.id, item]));
  for (const [id, option] of Object.entries(s.answers)) {
    const item = byId.get(id);
    if (!item || (s.phase === 'listening' && item.group.part > 4) ||
        !Number.isInteger(option) || option < 0 || option >= item.question.options.length) return null;
  }
  const recordings = new Set(items.filter(item => item.group.part <= 4).map(item => item.group.id));
  if (s.checked.some(id => !byId.has(id) || s.answers[id] === undefined) ||
      s.played.some(id => !recordings.has(id))) return null;
  return advanceClock(s, items, now);
}
