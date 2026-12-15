// Assemble the Edge Function's read-only lessons from the same files as Expo.
import {readFileSync, writeFileSync} from 'node:fs';
const root = new URL('../', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const questions = {}, chapters = {}, tracks = {};
const tasks = {...read('mobile/grammarWorkshop.json'), ...read('mobile/chapterWriting.json')};
function add(q, topic) {
  let hash = 2166136261;
  for (const char of [q.prompt, q.answer, q.distractor].join('\x1f')) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  const id = 'g-' + (hash >>> 0).toString(16).padStart(8, '0');
  questions[id] = {prompt:q.prompt, answer:q.answer, distractor:q.distractor, why:q.why, topic};
}
for (const c of read('mobile/grammarChapters.json')) {
  chapters[c.number] = {topic:c.title, syllabus:c.sections.map(s=>s.heading), example:c.exercises[0]};
  c.exercises.forEach(q=>add(q,c.title));
  for (const t of c.tenses ?? []) {
    t.exercises.forEach(q=>add(q,t.title));
    tasks[t.english] = {task:'Viết một câu tiếng Anh dùng '+t.title, check:[t.positive,t.negative,t.question,t.usage].join(' / ')};
  }
}
for (const lesson of Object.values(read('mobile/grammarLessonBank.json'))) {
  [lesson,...lesson.additional].forEach(q=>add(q,lesson.title));
}
for (const [skill,q] of Object.entries(read('mobile/grammarTransfer.json'))) add(q,skill);
for (const track of ['a1-daily','office','toeic-b1']) {
  tracks[track] = read('content/tracks/'+track+'.json').flatMap(c=>c.lessons.map(l=>l.questions));
}
const missions = read('mobile/roleplayMissions.json');
writeFileSync(new URL('functions/lingocraft-ai/catalog.json', import.meta.url), JSON.stringify({questions,tasks,chapters,tracks,missions}));
