import {StoreOffers} from './StoreOffers';
import {Arrival,DeckButton,Meter} from './StudioUI';
import {Explain} from './Tutor';
import {FeedbackBottomSheet} from './FeedbackBottomSheet';
import {CafeReference} from './LibraryPractice';
import {ComposeAnswer,ListeningCue,QuickReview,type Exercise} from './GuidedPractice';
import React, {useEffect, useState} from 'react';
import {Image, Keyboard, Pressable, Text, useWindowDimensions, View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {db} from './supabase';
import type {AppTheme} from './theme';
import expansion from './trackExpansion.json';
import TrackPracticePreview,{AnswerFeedback, QuestionPanel, readPreviewProgress} from './TrackPracticePreview';

type Lesson = {id:string; title:string; estimated_minutes:number; answered:number;total:number;last_answer_at:string|null;score_percent:number|null;xp_earned:number|null;previewOrdinal?:number};
type Question = {id:string; prompt_text:string; options_json:string[];exercise:Exercise};
type Feedback = {correct:boolean; answer:string; choice:string};
type ReplayItem = {answer:string; originallyCorrect:boolean};
function normalizedAnswer(text:string) {
  return text.toLowerCase().replace(/[\p{P}\s]+/gu,' ').trim();
}
type Chapter=readonly [start:number,icon:string,title:string];
const chapterAccents=['sky','grape','mint','melon','rose','mango'] as const;
const maps:Record<string,Chapter[]>={
  'a1-daily':[[0,'☕','Làm quen và giao tiếp cơ bản'],[4,'🚌','Sinh hoạt và đi lại hằng ngày'],[9,'🚉','Thực hành ăn uống và đi lại']],
  office:[[0,'🏢','Trao đổi và sắp xếp lịch họp'],[2,'💼','Thư tín, báo cáo và hỗ trợ khách hàng']],
  'toeic-b1':[[0,'📋','Đọc hiểu thông báo và lịch trình'],[2,'✈','Đọc hiểu tuyển dụng và dịch vụ']]
};
const chapterIcons:Record<string,React.ComponentProps<typeof Ionicons>['name']>={
  '☕':'cafe-outline','🚌':'bus-outline','🚉':'train-outline','🏢':'business-outline','💼':'briefcase-outline',
  '📋':'clipboard-outline','✈':'airplane-outline','🏠':'home-outline','📚':'book-outline','📦':'cube-outline',
  '🎟️':'ticket-outline','🤝':'people-outline','📊':'bar-chart-outline','☎️':'call-outline','📨':'mail-open-outline','🗂️':'folder-open-outline',
};

export function LessonPractice({track, theme, onRefresh,uid,hearts,quiet,onQuiet,onNavigate}:{
  quiet:boolean;onQuiet:()=>void;track:string; uid:string; hearts:number; theme:AppTheme; onRefresh:()=>Promise<void>;
  onNavigate:(page:string)=>void;
}) {
  const [lessons,setLessons] = useState<Lesson[]>([]);
  const [openChapter,setOpenChapter]=useState<number|null|undefined>(undefined);
  const {width,fontScale}=useWindowDimensions();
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
  const [replay,setReplay]=useState<Map<string,ReplayItem>|null>(null);
  const [replies,setReplies]=useState<Record<string,boolean>>({});
  async function startReplay(){
    if(!lesson||busy)return;
    setBusy(true);setError('');
    try{
      const [answers,errors]=await Promise.all([
        db!.from('lesson_answers').select('question_id,choice,is_correct').eq('user_id',uid).in('question_id',questions.map(q=>q.id)),
        db!.rpc('my_lesson_mistakes',{lesson:lesson.id}),
      ]);
      if(answers.error||errors.error)throw Error();
      const key=new Map<string,ReplayItem>();
      for(const a of answers.data)if(a.is_correct)key.set(a.question_id,{answer:a.choice,originallyCorrect:true});
      for(const m of errors.data)key.set(m.id,{answer:m.answer,originallyCorrect:false});
      if(!questions.length||questions.some(q=>!key.has(q.id)))throw Error();
      setReplay(key);setReplies({});setIndex(0);setChoice('');setFeedback(null);
    }catch{setError('Chưa tải được lượt luyện lại. Vui lòng thử lại.');}finally{setBusy(false);}
  }
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(true);
  const [revision,reload] = useState(0);
  const [review,setReview]=useState<{id:string;prompt:string;options:string[];exercise:Exercise}|null>(null);
  async function recover(reply?:string) {
    setBusy(true);setError('');
    try {
      const {data,error}=await db!.rpc('heart_review',{candidate:reply?review?.id:null,reply:reply??null});
      if(error)throw error;
      if(data.hearts){setReview(null);await onRefresh();} else {
        const item=await db!.from('questions').select('exercise').eq('id',data.id).single();
        if(item.error)throw item.error;
        setReview({...data,exercise:item.data.exercise});if(data.retry)setError('Chưa đúng. Hãy thử lại.');
      }
    }catch{setError('Chưa mở được bài ôn. Hãy thử lại.');}finally{setBusy(false);}
  }
  const c = theme.colors;

  useEffect(()=>{
    let current=true;
    async function load() {
      setBusy(true); setError('');
      let catalog:Lesson[]=[];
      try {
        const {data,error}=await db!.rpc('my_lesson_catalog',{track_code:track});
        if(error)throw error;
        catalog=data;
      } catch {if(current)setError('Chưa tải được danh sách bài học.');}
      const extra=expansion[track as keyof typeof expansion]?.flatMap(ch=>ch.lessons)??[];
      const extension=await Promise.all(extra.map(async(l,i):Promise<Lesson>=>{
        const synced=catalog.find(row=>row.id===l.id);
        if(synced)return synced;
        const progress=await readPreviewProgress(uid,track,i+1).catch(()=>({answered:0,score_percent:null,last_answer_at:null}));
        return {...l,...progress,previewOrdinal:i+1,estimated_minutes:6,xp_earned:null};
      }));
      if(current){
        const path=[...catalog,...extension.filter(l=>l.previewOrdinal)];
        setLessons(path);
        setResults(Object.fromEntries(path.filter(l=>l.score_percent!==null)
          .map(l=>[l.id,{score_percent:l.score_percent!,xp_earned:l.xp_earned??0}])));
        setBusy(false);
      }
    }
    void load();
    return ()=>{current=false;};
  },[track,uid,revision]);

  async function openLesson(row:Lesson) {
    if(row.previewOrdinal){setError('');setLesson(row);return;}
    setBusy(true);setError('');
    try {
      const {data,error:loadError}=await db!.from('questions')
        .select('id,prompt_text,options_json,exercise').eq('lesson_id',row.id).order('position');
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
    Keyboard.dismiss();
    if(replay){
      const item=questions[index],previous=replay.get(item.id)!;
      const freeText=item.exercise.kind==='blank'||item.exercise.kind==='tiles';
      const correct=freeText?normalizedAnswer(choice)===normalizedAnswer(previous.answer):choice===previous.answer;
      setFeedback({correct,answer:previous.answer,choice});
      setReplies(old=>({...old,[item.id]:correct}));
      return;
    }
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
  function action(title:string,fn:()=>void,variant:'primary'|'secondary'|'quiet'='secondary',disabled=false,icon?:React.ComponentProps<typeof Ionicons>['name']) {
    return <DeckButton key={title} title={title} theme={theme} onPress={fn} variant={variant} icon={icon} disabled={busy||disabled}/>;
  }
  function leave(){setLesson(null);setReplay(null);setError('');reload(v=>v+1);}
  function advance(){setIndex(i=>i+1);setChoice('');setFeedback(null);}
  const started=lessons.filter(l=>l.answered>0&&l.answered<l.total)
    .sort((a,b)=>(b.last_answer_at??'').localeCompare(a.last_answer_at??''));
  const resume=started[0];
  const next=resume??lessons.find(l=>l.score_percent===null);
  const completed=lessons.filter(l=>l.score_percent!==null).length;
  const question=questions[index];
  const reference=question&&lesson&&/gọi đồ uống|gọi món|quán cà phê/i.test(lesson.title)
    ? <CafeReference key={'ref-'+question.id} prompt={question.prompt_text} theme={theme}/> : null;
  const extra=expansion[track as keyof typeof expansion]??[];
  const base=maps[track]??maps['a1-daily'];
  const firstExtra=lessons.findIndex(l=>l.id===extra[0]?.lessons[0].id);
  const chapters=firstExtra<0?base:[
    ...base.filter(([start])=>start<firstExtra),
    ...extra.map((chapter):Chapter=>[lessons.findIndex(l=>l.id===chapter.lessons[0].id),chapter.icon,chapter.title]),
  ];
  const visibleChapters=chapters.filter(([start])=>start>=0&&start<lessons.length);
  const sceneFor=(idx:number)=>visibleChapters.filter(([start])=>start<=idx).slice(-1)[0];
  const scene=sceneFor(Math.max(0,lessons.findIndex(l=>l.id===(lesson??next)?.id)));
  const finishedScene=lesson&&lessons.filter((_,i)=>sceneFor(i)===scene).every(l=>l.id===lesson.id||results[l.id]);
  const followingScene=chapters[chapters.indexOf(scene)+1];
  const expanded=openChapter===undefined?scene?.[0]:openChapter;
  useEffect(()=>{
    if(!lesson?.previewOrdinal)onNavigate(lesson?`${lesson.id}/${replay?'replay':'learn'}/${index}`:'path');
  },[lesson,replay,index,onNavigate]);
  if(lesson?.previewOrdinal)return <TrackPracticePreview key={lesson.id} track={track} ordinal={lesson.previewOrdinal}
    uid={uid} theme={theme} title={lesson.title} leave={leave} onNavigate={onNavigate}/>;
  return <View style={{gap:12}}>
    {lesson&&<Text style={{...theme.typography.headingMd,color:c.textPrimary}}>{lesson.title}</Text>}
    {lesson ? question ? <>
      <Arrival key={question.id}><QuestionPanel theme={theme} label={replay?'Luyện lại':({listen:'Nghe và chọn',tiles:'Sắp xếp từ',blank:'Điền vào chỗ trống',mcq:'Chọn đáp án'}[question.exercise.kind]??'Chọn đáp án')}
        prompt={question.prompt_text} position={index+1} total={questions.length} progress={(index+(feedback?1:0))/questions.length}/>
      {question.exercise.kind==='listen'&&question.exercise.audio&&<ListeningCue theme={theme} quiet={quiet} text={question.exercise.audio}/>}
      {question.exercise.kind==='tiles'||question.exercise.kind==='blank'?<ComposeAnswer theme={theme} exercise={question.exercise} value={choice} change={setChoice} disabled={busy||!!feedback}/>:
        question.options_json.map(option=><DeckButton key={option} theme={theme} title={option} align="left" variant="choice" selected={option===(feedback?.choice??choice)}
          disabled={busy||!!feedback} onPress={()=>setChoice(option)}/>)}
      </Arrival>
      {feedback && !feedback.correct && !replay ?
        <FeedbackBottomSheet key={'feedback-'+question.id} theme={theme} qid={question.id} answer={feedback.answer}
          busy={busy} last={index+1===questions.length} onContinue={advance}>{reference}</FeedbackBottomSheet>
      : feedback ? <>
        <AnswerFeedback theme={theme} correct={feedback.correct} text={feedback.correct?(replay?'Chính xác!':'Chính xác! +10 XP'):'Đáp án đúng: '+feedback.answer}/>
        {reference}
        {action(index+1===questions.length?'Xem kết quả':'Câu tiếp theo',advance,'primary',false,'arrow-forward')}
      </> : action('Kiểm tra đáp án',check,'primary',!choice.trim(),'checkmark')}
      {action('Về lộ trình',leave,'quiet',false,'arrow-back')}
    </> : replay ? <>
      <Arrival><Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>Kết quả luyện lại</Text>
        <Text style={{color:c.textPrimary}}>Đúng {Object.values(replies).filter(Boolean).length}/{questions.length} câu</Text>
        {questions.map((q,i)=>{
          const first=replay.get(q.id)!.originallyCorrect,now=replies[q.id];
          return <View key={q.id} style={{padding:12,borderRadius:12,gap:4,backgroundColor:c.background}}>
            <Text style={{color:c.textPrimary}}>{i+1}. {q.prompt_text}</Text>
            <Text style={{color:c.textSecondary}}>{now?(first?'Đúng cả hai lần':'Đã sửa đúng'):(first?'Lần đầu đúng · Cần xem lại':'Cần ôn thêm')}</Text>
          </View>;
        })}
      </Arrival>
      {action('Luyện thêm một lượt',startReplay)}
      {action('Về lộ trình',leave,'primary',false,'map-outline')}
    </> : <>
      <Arrival><View style={{borderRadius:24,padding:24,gap:12,backgroundColor:c.successSurface,alignItems:'center'}}>
        <Ionicons accessible={false} name="ribbon" size={44} color={c.success}/>
        <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>Hoàn thành bài học!</Text>
        {finishedScene&&<Text style={{color:c.textPrimary,textAlign:'center'}}>✓ Đã hoàn thành chặng {scene[2]}{followingScene?' · Chặng tiếp theo: '+followingScene[2]:''}</Text>}
      </View></Arrival>
      {results[lesson.id]&&<Text style={{color:c.textPrimary}}>Độ chính xác {results[lesson.id].score_percent}% · {results[lesson.id].xp_earned} XP</Text>}
      {action('Luyện lại toàn bài',startReplay)}
      {mistakes===null?action('Xem lại câu đã sai',loadMistakes):mistakes.length===0?
        <Text style={{color:c.success}}>Bạn đã trả lời đúng tất cả các câu.</Text>:
        mistakes.map(m=><View key={m.id} style={{padding:14,gap:6,borderRadius:14,backgroundColor:c.primarySurface}}>
          <Text style={{...theme.typography.buttonLabel,color:c.textPrimary}}>{m.prompt}</Text>
          <Text style={{color:c.textSecondary}}>Bạn chọn: {m.choice}</Text>
          <Text style={{color:c.textPrimary}}>Đáp án: {m.answer}</Text>
          <Explain qid={m.id} theme={theme}/></View>)}
      {action('Về lộ trình',leave,'primary',false,'map-outline')}
    </> : <>
      {lessons.length>0&&<Arrival>
        <View style={{borderRadius:24,overflow:'hidden',backgroundColor:c.surface,borderWidth:1,borderColor:c.border}}>
          <View style={{padding:20,gap:14,backgroundColor:c.heroSurface,overflow:'hidden'}}>
            <View style={{flexDirection:'row',alignItems:'center',gap:7}}>
              <Ionicons accessible={false} name="compass-outline" size={19} color={c.heroMuted}/>
              <Text style={{flex:1,fontSize:14,fontWeight:'700',color:c.heroMuted}}>{next?'Chặng '+(visibleChapters.indexOf(scene)+1)+' · '+scene[2]:'Đã hoàn thành lộ trình'}</Text>
            </View>
            <View style={{flexDirection:'row',alignItems:'center',gap:10,minHeight:78}}>
              <Text accessibilityRole="header" style={{flex:1,fontSize:27,lineHeight:34,fontWeight:'800',letterSpacing:-0.8,color:c.heroInk}}>{next?.title??'Hoàn tất lộ trình'}</Text>
              {fontScale<1.35&&width>=340&&<View accessible={false} importantForAccessibility="no-hide-descendants" style={{width:width>=580?132:88,aspectRatio:1}}>
                <View style={{position:'absolute',top:2,right:0,bottom:2,left:0,backgroundColor:c.heroArt,borderRadius:90}}/>
                <Image accessible={false} resizeMode="contain" source={require('./assets/studio.webp')} style={{width:'115%',height:'110%',alignSelf:'center'}}/>
              </View>}
            </View>
          </View>
          <View style={{padding:16,gap:10}}>
            <Text style={{...theme.typography.caption,color:c.textSecondary}}>Đã hoàn thành {completed}/{lessons.length} bài</Text>
            <Meter theme={theme} value={completed/lessons.length}/>
            {next&&action(resume?'Học tiếp từ câu '+(resume.answered+1):'Bắt đầu bài học',()=>openLesson(next),'primary',false,'play')}
          </View>
        </View>
        <QuickReview theme={theme} quiet={quiet}/>
        <View style={{marginTop:8,flexDirection:'row',alignItems:'baseline',flexWrap:'wrap',justifyContent:'space-between',gap:4}}>
          <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>Các chặng học</Text>
          <Text style={{...theme.typography.caption,color:c.textSecondary}}>{visibleChapters.length} chặng</Text>
        </View>
        {visibleChapters.map(([start,icon,title],chapterIndex)=>{
          const rows=lessons.slice(start,visibleChapters[chapterIndex+1]?.[0]??lessons.length);
          const finished=rows.filter(l=>l.score_percent!==null).length;
          const isOpen=expanded===start;
          const accent=theme.accents[chapterAccents[chapterIndex%chapterAccents.length]];
          return <View key={start} style={{borderWidth:1,borderRadius:18,borderColor:isOpen?accent.ink:c.border,backgroundColor:c.surface,overflow:'hidden'}}>
            <Pressable accessibilityRole="button" aria-expanded={isOpen} accessibilityState={{expanded:isOpen}} accessibilityLabel={`Chặng ${chapterIndex+1}. ${title}. Hoàn thành ${finished} trên ${rows.length} bài.`}
              onPress={()=>setOpenChapter(isOpen?null:start)} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:12,
                padding:15,minHeight:68,backgroundColor:pressed?accent.surface:c.surface})}>
              <View style={{width:42,height:42,borderRadius:13,alignItems:'center',justifyContent:'center',backgroundColor:accent.surface}}>
                <Ionicons accessible={false} name={chapterIcons[icon]??'book-outline'} size={23} color={accent.ink}/>
              </View>
              <View style={{flex:1,minWidth:0,gap:3}}><Text style={{...theme.typography.micro,color:c.textSecondary}}>Chặng {chapterIndex+1} · {finished}/{rows.length} bài</Text>
                <Text style={{...theme.typography.buttonLabel,color:c.textPrimary}}>{title}</Text></View>
              <Ionicons accessible={false} name={isOpen?'chevron-up':'chevron-down'} size={18} color={c.textSecondary}/>
            </Pressable>
            {isOpen&&<Arrival><View style={{borderTopWidth:1,borderColor:c.border,paddingVertical:4}}>
              {rows.map((l,i)=>{
                const done=l.score_percent!==null,current=l.id===next?.id;
                const stateLabel=done?'Đã hoàn thành':l.answered>0?`Đã làm ${l.answered}/${l.total} câu`:current?'Bài tiếp theo':`${l.total} câu`;
                return <Pressable key={l.id} accessibilityRole="button" accessibilityState={{disabled:busy}} disabled={busy} onPress={()=>openLesson(l)}
                  style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:16,minHeight:66,backgroundColor:pressed?c.primarySurface:c.surface})}>
                  <View style={{width:34,alignSelf:'stretch',alignItems:'center',justifyContent:'center'}}>
                    {i>0&&<View style={{position:'absolute',top:0,bottom:'50%',width:2,backgroundColor:c.border}}/>}
                    {i<rows.length-1&&<View style={{position:'absolute',top:'50%',bottom:0,width:2,backgroundColor:c.border}}/>}
                    <View style={{width:32,height:32,borderRadius:16,borderWidth:1,alignItems:'center',justifyContent:'center',
                      backgroundColor:current?c.primary:done?c.successSurface:c.surface,borderColor:current?c.primary:done?c.success:c.border}}>
                      {current||done?<Ionicons accessible={false} name={done?'checkmark':'play'} size={16} color={current?c.textOnPrimary:c.success}/>:
                        <Text style={{fontSize:13,fontWeight:'700',color:c.textSecondary}}>{i+1}</Text>}
                    </View>
                  </View>
                  <View style={{flex:1,minWidth:0,gap:4,paddingVertical:12}}><Text style={{...theme.typography.buttonLabel,color:c.textPrimary}}>{l.title}</Text>
                    <Text style={{...theme.typography.micro,color:c.textSecondary}}>{stateLabel} · {l.estimated_minutes} phút</Text></View>
                  <Ionicons name="chevron-forward" accessible={false} size={16} color={c.textSecondary}/>
                </Pressable>;
              })}
            </View></Arrival>}
          </View>;
        })}
      </Arrival>}
      {busy&&<Text style={{color:c.textSecondary}}>Đang tải…</Text>}
      {!busy&&!error&&!lessons.length&&<Text style={{color:c.textSecondary}}>Lộ trình này chưa có bài học.</Text>}
    </>}
    {action(quiet?'Bật lại Nghe/Nói':'Tạm ẩn Nghe/Nói 15 phút',onQuiet,'quiet',false,quiet?'volume-high-outline':'volume-mute-outline')}
    {hearts===0&&<View style={{gap:8}}><Text style={{color:c.textPrimary}}>Hết tim · Ôn lại một câu đã sai để hồi 1 tim.</Text>
      <StoreOffers uid={uid} theme={theme} onRefresh={onRefresh}/>
      {review?<><Text style={{color:c.textPrimary}}>{review.prompt}</Text>
        {review.exercise.kind==='listen'&&review.exercise.audio&&<ListeningCue text={review.exercise.audio} quiet={quiet} theme={theme}/>}
        {review.options.map(o=>action(o,()=>recover(o)))}</>:action('Ôn để hồi tim',()=>recover())}</View>}
    {error!==''&&<><Text accessibilityLiveRegion="polite" style={{color:c.error}}>{error}</Text>{!lesson&&action('Tải lại',()=>reload(v=>v+1))}</>}
  </View>;
}
