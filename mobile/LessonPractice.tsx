import {StoreOffers} from './StoreOffers';
import {DeckButton,Meter} from './StudioUI';
import {Explain} from './Tutor';
import React, {useEffect, useState} from 'react';
import {Pressable, Text, View} from 'react-native';
import {db} from './supabase';
import type {AppTheme} from './theme';

type Lesson = {id:string; title:string; estimated_minutes:number; answered:number;total:number;last_answer_at:string|null;score_percent:number|null;xp_earned:number|null};
type Question = {id:string; prompt_text:string; options_json:string[]};
type Feedback = {correct:boolean; answer:string; choice:string};

export function LessonPractice({track, theme, onRefresh,uid,hearts,quiet,onQuiet}:{
  quiet:boolean;onQuiet:()=>void;track:string; uid:string; hearts:number; theme:AppTheme; onRefresh:()=>Promise<void>;
}) {
  const [lessons,setLessons] = useState<Lesson[]>([]);
  const [mistakes,setMistakes]=useState<{id:string;prompt:string;choice:string;answer:string}[]|null>(null);
  async function loadMistakes(){
    if(!lesson)return;
    setBusy(true);setError('');
    try{
      const {data,error}=await db!.rpc('my_lesson_mistakes',{lesson:lesson.id});
      if(error)throw error;setMistakes(data);
    }catch{setError('Chưa tải được câu cần ôn. Hãy thử lại.');}finally{setBusy(false);}
  }
  const [results,setResults] = useState<Record<string,{score_percent:number;xp_earned:number}>>({});
  const [lesson,setLesson] = useState<Lesson|null>(null);
  const [questions,setQuestions] = useState<Question[]>([]);
  const [index,setIndex] = useState(0);
  const [choice,setChoice] = useState('');
  const [feedback,setFeedback] = useState<Feedback|null>(null);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(true);
  const [revision,reload] = useState(0);
  const [review,setReview]=useState<{id:string;prompt:string;options:string[]}|null>(null);
  async function recover(reply?:string) {
    setBusy(true);setError('');
    try {
      const {data,error}=await db!.rpc('heart_review',{candidate:reply?review?.id:null,reply:reply??null});
      if(error)throw error;
      if(data.hearts){setReview(null);await onRefresh();} else {setReview(data);if(data.retry)setError('Chưa đúng. Hãy thử lại.');}
    }catch{setError('Chưa mở được bài ôn. Hãy thử lại.');}finally{setBusy(false);}
  }
  const c = theme.colors;

  useEffect(()=>{
    let current=true;
    async function load() {
      setBusy(true); setError('');
      try {
        const {data,error}=await db!.rpc('my_lesson_catalog',{track_code:track});
        if(error)throw error;
        const catalog:Lesson[]=data;
        if(current){
          setLessons(catalog);
          setResults(Object.fromEntries(catalog.filter(l=>l.score_percent!==null)
            .map(l=>[l.id,{score_percent:l.score_percent!,xp_earned:l.xp_earned??0}])));
        }
      } catch {if(current)setError('Chưa tải được danh sách bài học.');}
      finally {if(current)setBusy(false);}
    }
    void load();
    return ()=>{current=false;};
  },[track,revision]);

  async function openLesson(row:Lesson) {
    setBusy(true);setError('');
    try {
      const {data,error:loadError}=await db!.from('questions')
        .select('id,prompt_text,options_json').eq('lesson_id',row.id).order('position');
      if(loadError || !data.length) throw Error();
      const answers=await db!.from('lesson_answers').select('question_id').in('question_id',data.map(q=>q.id));
      if(answers.error) throw Error();
      const done=new Set(answers.data.map(a=>a.question_id));
      setIndex(data.filter(q=>done.has(q.id)).length);
      // Resume even if earlier answers were submitted on a different device.
      setQuestions([...data.filter(q=>done.has(q.id)),...data.filter(q=>!done.has(q.id))]);
      setMistakes(null);setLesson(row);setFeedback(null);setChoice('');
    } catch {setError('Chưa mở được bài. Hãy thử lại.');}
    finally {setBusy(false);}
  }
  async function check() {
    setBusy(true);setError('');
    try {
      const {data,error:gradeError}=await db!.rpc('check_lesson_answer',{qid:questions[index].id,selected:choice});
      if(gradeError) {
        if(gradeError.message.includes('NO_HEARTS')) {setError('Bạn đã hết tim. Tiến độ bài này đã được lưu.');return;}
        throw gradeError;
      }
      setFeedback(data);
      if(index===questions.length-1){
        const result=await db!.from('user_progress').select('score_percent,xp_earned').eq('lesson_id',lesson!.id).maybeSingle();
        if(result.data)setResults(old=>({...old,[lesson!.id]:result.data!}));
      }
      await onRefresh();
    } catch {setError('Chưa đồng bộ được kết quả. Hãy thử lại.');}
    finally {setBusy(false);}
  }
  function action(title:string,fn:()=>void,active=false,disabled=false) {
    return <DeckButton key={title} title={title} theme={theme} onPress={fn} selected={active} primary={active&&!disabled} disabled={busy||disabled}/>;
  }
  function leave(){setLesson(null);setError('');reload(v=>v+1);}
  const started=lessons.filter(l=>l.answered>0&&l.answered<l.total)
    .sort((a,b)=>(b.last_answer_at??'').localeCompare(a.last_answer_at??''));
  const resume=started[0];
  const question=questions[index];
  return <View style={{gap:12}}>
    <Text style={{...theme.typography.headingMd,color:c.textPrimary}}>{lesson?.title ?? 'Bài học của bạn'}</Text>
    {lesson ? question ? <>
      <Text style={{color:c.textSecondary}}>Câu {index+1} / {questions.length}</Text>
      <Meter theme={theme} value={(index+(feedback?1:0))/questions.length}/>
      <Text style={{...theme.typography.questionTitle,color:c.textPrimary}}>{question.prompt_text}</Text>
      {question.options_json.map(option=>action(option,()=>setChoice(option),option===(feedback?.choice??choice),!!feedback))}
      {feedback ? <>
        <View style={{backgroundColor:feedback.correct?c.successSurface:c.errorSurface,padding:14,borderRadius:16}}><Text accessibilityLiveRegion="polite" style={{color:feedback.correct?c.success:c.error}}>
          {feedback.correct?'Chính xác! +10 XP':'Đáp án đúng: '+feedback.answer}</Text></View>
        {!feedback.correct&&<Explain key={question.id} qid={question.id} theme={theme}/>}
        {action('Tiếp tục',()=>{setIndex(i=>i+1);setChoice('');setFeedback(null);},true)}
      </> : action('Kiểm tra',check,true,!choice)}
      {action('Quay lại lộ trình',leave)}
    </> : <>
      <Meter theme={theme} value={1}/><Text style={{...theme.typography.headingMd,color:c.textPrimary}}>Đã hoàn thành bài học. Kết quả của bạn đã được lưu.</Text>
      {results[lesson.id]&&<Text style={{color:c.textPrimary}}>Độ chính xác {results[lesson.id].score_percent}% · {results[lesson.id].xp_earned} XP</Text>}
      {mistakes===null?action('Xem lại câu đã sai',loadMistakes):mistakes.length===0?
        <Text style={{color:c.success}}>Bạn đã trả lời đúng tất cả các câu.</Text>:
        mistakes.map(m=><View key={m.id} style={{padding:14,gap:6,borderRadius:14,backgroundColor:c.primarySurface}}>
          <Text style={{...theme.typography.buttonLabel,color:c.textPrimary}}>{m.prompt}</Text>
          <Text style={{color:c.textSecondary}}>Bạn chọn: {m.choice}</Text>
          <Text style={{color:c.textPrimary}}>Đáp án: {m.answer}</Text>
          <Explain qid={m.id} theme={theme}/></View>)}
      {action('Về lộ trình',leave,true)}
    </> : <>
      {resume&&action('Học tiếp: '+resume.title+' · câu '+(resume.answered+1)+'/'+resume.total,()=>openLesson(resume),true)}
      {lessons.map((l,i)=><Pressable key={l.id} accessibilityRole="button" disabled={busy} onPress={()=>openLesson(l)}
        style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:12,padding:14,minHeight:78,borderRadius:19,borderWidth:1,borderBottomWidth:pressed?1:3,borderColor:c.border,backgroundColor:c.background})}>
        <View style={{width:44,height:44,borderRadius:14,backgroundColor:['#D5C3FF','#CAECB8','#FFD9B3'][i%3],alignItems:'center',justifyContent:'center',borderBottomWidth:3,borderColor:['#AB91DE','#A1C98F','#DBB18C'][i%3]}}>
          <Text style={{fontWeight:'900',fontSize:20,color:'#382B48'}}>{String(i+1).padStart(2,'0')}</Text></View>
        <View style={{flex:1,gap:4}}><Text style={{...theme.typography.buttonLabel,color:c.textPrimary}}>{l.title}</Text>
          <Text style={{fontSize:13,color:c.textSecondary}}>{l.estimated_minutes} phút{l.score_percent!==null?' · Đã hoàn thành':l.answered>0?' · '+l.answered+'/'+l.total+' câu':''}</Text></View><Text style={{color:c.primary,fontSize:24}}>›</Text></Pressable>)}
      {busy&&<Text style={{color:c.textSecondary}}>Đang tải…</Text>}
      {!busy&&!error&&!lessons.length&&<Text style={{color:c.textSecondary}}>Lộ trình này chưa có bài học.</Text>}
    </>}
    {action(quiet?'Bật lại Nghe/Nói':'Tạm ẩn Nghe/Nói 15 phút',onQuiet)}
    {hearts===0&&<View style={{gap:8}}><Text style={{color:c.textPrimary}}>Hết tim · Ôn lại một câu đã sai để hồi 1 tim.</Text>
      <StoreOffers uid={uid} theme={theme} onRefresh={onRefresh}/>
      {review?<><Text style={{color:c.textPrimary}}>{review.prompt}</Text>{review.options.map(o=>action(o,()=>recover(o)))}</>:action('Ôn để hồi tim',()=>recover())}</View>}
    {error!==''&&<><Text accessibilityLiveRegion="polite" style={{color:c.error}}>{error}</Text>{!lesson&&action('Tải lại',()=>reload(v=>v+1))}</>}
  </View>;
}
