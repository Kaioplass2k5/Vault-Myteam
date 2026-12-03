import AsyncStorage from '@react-native-async-storage/async-storage';
import chapters from './grammarChapters.json';
import lessonBank from './grammarLessonBank.json';
import transferBank from './grammarTransfer.json';
import type {Exercise} from './grammarExercises';

export type GrammarQuestion={id:string;skill:string;title:string;exercise:Exercise;reserved:boolean};
type Gap={due:number;sourceId:string;misses:number};
export type ReviewRecord={seen:Record<string,true>;gaps:Record<string,Gap>;correct:number;attempts:number};
const DAY=24*60*60*1000;
export const catalogue=new Map<string,GrammarQuestion>();
export function grammarId(question:Exercise){
  let hash=2166136261;
  for(const char of [question.prompt,question.answer,question.distractor].join('\x1f'))hash=Math.imul(hash^char.codePointAt(0)!,16777619);
  return 'g-'+(hash>>>0).toString(16).padStart(8,'0');
}
function register(skill:string,title:string,exercise:Exercise,reserved=false){
  const id=grammarId(exercise);
  catalogue.set(id,{id,skill,title,exercise,reserved});
}
const titles=new Map<string,string>();
for(const chapter of chapters){
  titles.set(chapter.id,chapter.title);
  chapter.exercises.forEach(q=>register(chapter.id,chapter.title,q));
  for(const tense of chapter.tenses??[]){
    titles.set(tense.english,tense.title);
    tense.exercises.forEach(q=>register(tense.english,tense.title,q));
  }
  for(const name of chapter.lessons){
    const lesson=lessonBank[name as keyof typeof lessonBank];
    [lesson,...lesson.additional].forEach(q=>register(chapter.id,chapter.title,q));
  }
}
for(const [skill,q] of Object.entries(transferBank))register(skill,titles.get(skill)!,q,true);

function emptyRecord():ReviewRecord {return {seen:{},gaps:{},correct:0,attempts:0};}
let pending:Promise<unknown>=Promise.resolve();
const key=(uid:string)=>'grammar-review-v1:'+uid;
async function load(uid:string):Promise<ReviewRecord>{
  const raw=await AsyncStorage.getItem(key(uid));
  return raw?JSON.parse(raw) as ReviewRecord:emptyRecord();
}
export async function readReview(uid:string){await pending;return load(uid);}
function update(uid:string,change:(record:ReviewRecord)=>void){
  const work=pending.then(async()=>{
    const record=await load(uid);
    change(record);
    await AsyncStorage.setItem(key(uid),JSON.stringify(record));
  });
  pending=work.catch(()=>{});
  return work;
}
function addGap(record:ReviewRecord,skill:string,id:string,now:number){
  const previous=record.gaps[skill];
  record.gaps[skill]={sourceId:id,due:previous?.due??now+DAY,misses:(previous?.misses??0)+1};
}
export function recordPractice(uid:string,q:GrammarQuestion,correct:boolean,review:boolean){
  const now=Date.now();
  return update(uid,record=>{
    const unseen=!record.seen[q.id];
    record.seen[q.id]=true;
    if(review){
      if(unseen){record.attempts++;if(correct)record.correct++;}
      if(correct){delete record.gaps[q.skill];return;}
    }
    if(!correct){
      addGap(record,q.skill,q.id,now);
      if(review)record.gaps[q.skill].due=now+DAY;
    }
  });
}
export function recordWritingGap(uid:string,lesson:string){
  const skill=titles.has(lesson)?lesson:chapters.find(ch=>ch.lessons.includes(lesson))?.id;
  if(!skill)return Promise.resolve();
  return update(uid,record=>addGap(record,skill,'',Date.now()));
}
export type ReviewItem={question:GrammarQuestion; previousId:string};
export function dueQuestions(record:ReviewRecord,now=Date.now()):ReviewItem[]{
  const result:ReviewItem[]=[];
  for(const [skill,gap] of Object.entries(record.gaps).sort((a,b)=>a[1].due-b[1].due||b[1].misses-a[1].misses)){
    if(gap.due>now)continue;
    const candidates=[...catalogue.values()].filter(q=>q.skill===skill&&q.id!==gap.sourceId);
    const question=candidates.find(q=>q.reserved&&!record.seen[q.id])??candidates.find(q=>!record.seen[q.id])??candidates[0];
    if(question)result.push({question,previousId:gap.sourceId});
    if(result.length===5)break;
  }
  return result;
}
