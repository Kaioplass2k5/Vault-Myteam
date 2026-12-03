import {useEffect, useRef, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Text, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {Arrival, DeckButton, Meter} from './StudioUI';
import type {AppTheme} from './theme';
import {tutorRequest} from './tutorClient';

type Question = {prompt:string; options:string[]};
type Snapshot = {
  signature:string;
  outcomes:boolean[];
  best:number|null;
  lastAnswer:string|null;
};
type Result = {correct:boolean; answer:string; choice:string; position:number};
type Props = {track:string; ordinal:number; title:string; theme:AppTheme; uid:string; leave:()=>void; onNavigate:(page:string)=>void};

export function QuestionPanel({theme,label,prompt,position,total,progress}:{theme:AppTheme;label:string;prompt:string;position:number;total:number;progress:number}){
  const c=theme.colors;
  return <View style={{gap:12,borderRadius:20,padding:18,borderWidth:1,borderColor:c.border,backgroundColor:c.surface}}>
    <View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:6}}>
      <Text style={{...theme.typography.caption,color:c.primary,fontWeight:'700'}}>{label}</Text>
      <Text style={{...theme.typography.caption,color:c.textSecondary}}>Câu {position}/{total}</Text>
    </View>
    <Meter value={progress} theme={theme}/>
    <Text accessibilityRole="header" style={{...theme.typography.questionTitle,color:c.textPrimary}}>{prompt}</Text>
  </View>;
}

export function AnswerFeedback({theme,correct,text}:{theme:AppTheme;correct:boolean;text:string}){
  const c=theme.colors;
  return <Arrival><View style={{gap:10,flexDirection:'row',alignItems:'flex-start',padding:15,borderRadius:16,backgroundColor:correct?c.successSurface:c.errorSurface}}>
    <Ionicons accessible={false} name={correct?'checkmark-circle':'alert-circle'} color={correct?c.success:c.error} size={23}/>
    <Text accessibilityLiveRegion="polite" style={{flex:1,...theme.typography.body,color:c.textPrimary,fontWeight:'600'}}>{text}</Text>
  </View></Arrival>;
}

function storageKey(uid:string, track:string, ordinal:number){
  return 'track-practice-v1:'+JSON.stringify([uid,track,ordinal]);
}

function decode(raw:string|null):Snapshot|null{
  if(!raw)return null;
  try{
    const item=JSON.parse(raw);
    if(typeof item?.signature!=='string'||!Array.isArray(item.outcomes)||
      !item.outcomes.every((v:unknown)=>typeof v==='boolean')||
      !(item.best===null||(Number.isInteger(item.best)&&item.best>=0&&item.best<=100))||
      !(item.lastAnswer===null||(typeof item.lastAnswer==='string'&&Number.isFinite(Date.parse(item.lastAnswer)))))return null;
    return item;
  }catch{return null;}
}

export async function readPreviewProgress(uid:string,track:string,ordinal:number){
  const item=decode(await AsyncStorage.getItem(storageKey(uid,track,ordinal)));
  return {answered:item?.outcomes.length??0,score_percent:item?.best??null,last_answer_at:item?.lastAnswer??null};
}

export default function TrackPracticePreview(props:Props){
  return <LessonSession key={storageKey(props.uid,props.track,props.ordinal)} {...props}/>;
}

function LessonSession({uid,track,ordinal,title,theme,leave,onNavigate}:Props){
  const key=storageKey(uid,track,ordinal);
  const c=theme.colors;
  const [questions,setQuestions]=useState<Question[]>([]);
  const [saved,setSaved]=useState<Snapshot|null>(null);
  const [feedback,setFeedback]=useState<Result|null>(null);
  const [choice,setChoice]=useState('');
  const [attempt,reload]=useState(0);
  const [error,report]=useState('');
  const [busy,setBusy]=useState(false);
  const active=useRef<AbortController|null>(null);
  const submitting=useRef(false);

  useEffect(()=>{
    const controller=new AbortController();
    active.current=controller;
    async function load(){
      const [data,raw]=await Promise.all([
        tutorRequest('/track/practice',JSON.stringify({track,lesson:ordinal}),'application/json',controller.signal),
        AsyncStorage.getItem(key),
      ]);
      if(controller.signal.aborted)return;
      const list:Question[]=data.questions;
      if(!Array.isArray(list)||!list.length||!list.every(q=>typeof q?.prompt==='string'&&Array.isArray(q.options)&&
        q.options.length>=2&&q.options.every(s=>typeof s==='string')))throw Error('Dữ liệu bài luyện chưa sẵn sàng.');
      // Sorting a copy keeps a resumed attempt valid when only choice order changes.
      const signature=JSON.stringify(list.map(q=>[q.prompt,[...q.options].sort()]));
      const old=decode(raw);
      setQuestions(list);
      setSaved(old?.signature===signature&&old.outcomes.length<=list.length
        ?old:{signature,outcomes:[],best:null,lastAnswer:null});
    }
    void load().catch(e=>{if(!controller.signal.aborted)report(e instanceof Error?e.message:'Chưa mở được bài luyện.');});
    return ()=>controller.abort();
  },[key,track,ordinal,attempt]);

  async function answer(choice:string){
    if(!saved||feedback||submitting.current||saved.outcomes.length>=questions.length)return;
    const signal=active.current?.signal;
    const position=saved.outcomes.length;
    submitting.current=true;setBusy(true);report('');
    try{
      const r=await tutorRequest('/track/check',JSON.stringify({track,lesson:ordinal,position:position+1,choice}),'application/json',signal);
      if(signal?.aborted)return;
      if(typeof r.correct!=='boolean'||!questions[position].options.includes(r.answer)||
        r.correct!==(choice===r.answer))throw Error('Chưa xác nhận được kết quả. Hãy thử lại.');
      const outcomes=[...saved.outcomes,r.correct];
      const percent=Math.round(100*outcomes.filter(Boolean).length/questions.length);
      const next={...saved,outcomes,lastAnswer:new Date().toISOString(),
        best:outcomes.length===questions.length?Math.max(saved.best??0,percent):saved.best};
      await AsyncStorage.setItem(key,JSON.stringify(next));
      if(signal?.aborted)return;
      setSaved(next);setFeedback({choice,position,correct:r.correct,answer:r.answer});
    }catch(e){if(!signal?.aborted)report(e instanceof Error?e.message:'Chưa lưu được câu trả lời. Hãy thử lại.');}
    finally{submitting.current=false;if(!signal?.aborted)setBusy(false);}
  }

  async function replay(){
    if(!saved||submitting.current)return;
    const signal=active.current?.signal;
    submitting.current=true;setBusy(true);report('');
    try{
      const next={...saved,outcomes:[]};
      await AsyncStorage.setItem(key,JSON.stringify(next));
      if(!signal?.aborted){setSaved(next);setFeedback(null);setChoice('');}
    }catch{if(!signal?.aborted)report('Chưa bắt đầu được lượt mới trên thiết bị. Hãy thử lại.');}
    finally{submitting.current=false;if(!signal?.aborted)setBusy(false);}
  }

  const position=feedback?.position??saved?.outcomes.length??0;
  const question=questions[position];
  useEffect(()=>{onNavigate(`preview/${track}/${ordinal}/${position}`);},[track,ordinal,position,onNavigate]);
  return <View style={{gap:12}}>
    <DeckButton theme={theme} title="Về lộ trình" icon="arrow-back" variant="quiet" align="left" disabled={busy} onPress={leave}/>
    <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>{title}</Text>
    <Text style={{color:c.textSecondary}}>Luyện tập trên thiết bị · Tiến độ được lưu cho tài khoản này. Lượt luyện này không cộng XP.</Text>
    {!saved&&!error&&<Text style={{color:c.textSecondary}}>Đang tải bài luyện…</Text>}
    {!!error&&<Text accessibilityLiveRegion="polite" style={{color:c.error}}>{error}</Text>}
    {!saved&&!!error&&<DeckButton theme={theme} title="Tải lại bài luyện" onPress={()=>{report('');reload(n=>n+1);}}/>}
    {saved&&<>
      {question?<Arrival key={position}>
        <QuestionPanel theme={theme} label="Chọn đáp án" prompt={question.prompt} position={position+1} total={questions.length} progress={saved.outcomes.length/questions.length}/>
        {question.options.map(s=><DeckButton key={s} theme={theme} title={s} variant="choice" align="left" selected={(feedback?.choice??choice)===s}
          disabled={busy||!!feedback} onPress={()=>setChoice(s)}/>)}
        {feedback?<>
          <AnswerFeedback theme={theme} correct={feedback.correct} text={feedback.correct?'Chính xác!':'Đáp án đúng: '+feedback.answer}/>
          <DeckButton theme={theme} variant="primary" icon="arrow-forward" title={position+1===questions.length?'Xem kết quả':'Câu tiếp theo'} onPress={()=>{setChoice('');setFeedback(null);}}/>
        </>:<DeckButton theme={theme} variant="primary" icon="checkmark" title="Kiểm tra đáp án" disabled={!choice||busy} onPress={()=>void answer(choice)}/>}
      </Arrival>:<>
        <Text accessibilityLiveRegion="polite" style={{...theme.typography.questionTitle,color:c.textPrimary}}>Đã hoàn thành · {saved.outcomes.filter(Boolean).length}/{questions.length} câu đúng</Text>
        <Text style={{color:c.textSecondary}}>Điểm luyện tập tốt nhất trên thiết bị · {saved.best}%</Text>
        <DeckButton theme={theme} primary title="Luyện lại bài này" disabled={busy} onPress={()=>void replay()}/>
      </>}
    </>}
  </View>;
}
