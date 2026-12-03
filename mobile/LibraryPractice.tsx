import {useEffect,useRef,useState} from 'react';
import {Pressable,Text,View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Speech from 'expo-speech';
import {AudioModule,RecordingPresets,setAudioModeAsync,useAudioPlayer,useAudioRecorder} from 'expo-audio';
import {Arrival,DeckButton,Meter} from './StudioUI';
import type {AppTheme} from './theme';
import {grammar,sounds,type Grammar} from './libraryContent';
import {topics} from './vocabulary/catalog';
import {vocabularyExercises, type VocabularyTopic} from './vocabulary/study';
import {WordNavigation} from './vocabulary/WordCard';
import {extraExercises,type Exercise} from './grammarExercises';
import workshops from './grammarWorkshop.json';
import {useAccount} from './LearningShell';
import {catalogue,grammarId,recordPractice,type ReviewItem} from './grammarReview';
import {GrammarHint,GrammarWriting} from './GrammarTutor';

export function ReadingRow({theme,title,detail,number,icon='book-outline',accent='grape',onPress}:{
  theme:AppTheme;title:string;detail?:string;number?:number;icon?:keyof typeof Ionicons.glyphMap;onPress:()=>void;
  accent?:keyof AppTheme['accents'];
}){
  const c=theme.colors;
  const tone=theme.accents[accent];
  return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>({
    minHeight:56,flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:14,paddingVertical:12,
    backgroundColor:pressed?tone.surface:c.surface,borderBottomWidth:1,borderColor:c.border,
  })}>
    <View style={{minWidth:36,minHeight:36,paddingHorizontal:4,borderRadius:10,backgroundColor:tone.surface,alignItems:'center',justifyContent:'center'}}>
      {number!=null?<Text accessibilityLabel={'Chuyên đề '+number} style={{fontSize:15,fontWeight:'800',fontVariant:['tabular-nums'],color:tone.ink}}>{String(number).padStart(2,'0')}</Text>
        :<Ionicons accessible={false} name={icon} size={19} color={tone.ink}/>}
    </View>
    <View style={{flex:1,minWidth:0,gap:3}}><Text style={{...theme.typography.buttonLabel,color:c.textPrimary}}>{title}</Text>
      {!!detail&&<Text style={{fontSize:13,color:c.textSecondary}}>{detail}</Text>}</View>
    <Ionicons accessible={false} name="chevron-forward" size={17} color={c.textSecondary}/>
  </Pressable>;
}

export function TheorySection({title,body,theme}:{title:string;body:string;theme:AppTheme}){
  return <View style={{gap:7,paddingLeft:13,borderLeftWidth:2,borderColor:theme.colors.border}}>
    <Text accessibilityRole="header" style={{...theme.typography.buttonLabel,color:theme.colors.textPrimary}}>{title}</Text>
    <Text style={{...theme.typography.body,color:theme.colors.textPrimary,lineHeight:24}}>{body}</Text>
  </View>;
}

export function StudyThenPractice({theme,children,practice,onNavigate}:{theme:AppTheme;children:React.ReactNode;practice:React.ReactNode;onNavigate?:(active:boolean)=>void}){
  const [active,setActive]=useState(false);
  function switchMode(next:boolean){setActive(next);onNavigate?.(next);}
  return <View style={{gap:14}}>
    {active?<><DeckButton variant="quiet" icon="reader-outline" title="Xem lại lý thuyết" theme={theme} onPress={()=>switchMode(false)}/>{practice}</>:
      <>{children}<DeckButton variant="primary" icon="play" title="Luyện tập áp dụng" theme={theme} onPress={()=>switchMode(true)}/></>}
  </View>;
}

export function PracticeSet({questions,theme,transfer,reviewItems}:{questions:Exercise[];theme:AppTheme;transfer?:React.ReactNode;reviewItems?:ReviewItem[]}){
  const {uid}=useAccount();
  const [index,advance]=useState(0);
  const [choice,choose]=useState('');
  const [showWhy,revealWhy]=useState(false),[storageNote,report]=useState('');
  const first=useRef(true);
  const [answerFirst]=useState(()=>questions.map(()=>Math.random()<0.5));
  function go(next:number){ first.current=true;choose('');revealWhy(false);advance(next); }
  const question=questions[index];
  if(!question)return <View style={{gap:10}}>
    <View style={{padding:18,gap:8,alignItems:'flex-start',backgroundColor:theme.colors.successSurface,borderRadius:18}}>
      <Ionicons accessible={false} name="checkmark-circle" size={28} color={theme.colors.success}/>
      <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:theme.colors.textPrimary}}>Đã hoàn thành {questions.length} câu</Text>
    </View>
    {transfer}
    {!reviewItems&&<DeckButton theme={theme} icon="refresh-outline" title="Luyện lại" onPress={()=>go(0)}/>}
  </View>;
  const options=answerFirst[index]?[question.answer,question.distractor]:[question.distractor,question.answer];
  const known=catalogue.get(grammarId(question));
  function select(option:string){
    choose(option);revealWhy(false);
    if(!first.current||!known)return;
    first.current=false;
    void recordPractice(uid,known,option===question.answer,!!reviewItems).catch(()=>report('Chưa lưu được lịch ôn trên máy.'));
  }
  const correct=choice===question.answer,c=theme.colors;
  return <View style={{gap:12}}>
    <View style={{gap:8}}>
      <Text style={{...theme.typography.buttonLabel,color:c.textSecondary}}>Câu {index+1}/{questions.length}</Text>
      <Meter theme={theme} value={(index+(correct?1:0))/questions.length}/>
    </View>
    <Arrival key={index}><Text accessibilityRole="header" style={{...theme.typography.questionTitle,color:c.textPrimary}}>{question.prompt}</Text>
      {options.map(o=><DeckButton key={o} title={o} variant="choice" align="left" selected={o===choice} theme={theme} onPress={()=>select(o)}/>)}
    </Arrival>
    {!!choice&&<View style={{alignItems:'flex-start',flexDirection:'row',gap:8,padding:12,borderRadius:14,backgroundColor:correct?c.successSurface:c.warningSurface}}>
      <Ionicons accessible={false} name={correct?'checkmark-circle-outline':'information-circle-outline'} size={20} color={correct?c.success:c.textPrimary}/>
      <Text accessibilityLiveRegion="polite" style={{flex:1,color:c.textPrimary,lineHeight:22}}><Text style={{fontWeight:'700'}}>{correct?'Chính xác. ':'Hãy thử lại. '}</Text>{(correct||showWhy||!known)&&question.why}</Text>
    </View>}
    {known&&!!choice&&choice!==question.answer&&<>
      <GrammarHint key={known.id} id={known.id} choice={choice} previousId={reviewItems?.[index]?.previousId} theme={theme}/>
      {!showWhy&&<DeckButton theme={theme} variant="quiet" icon="bulb-outline" title="Xem lời giải" onPress={()=>revealWhy(true)}/>}
    </>}
    {!!storageNote&&<Text style={{color:theme.colors.error}}>{storageNote}</Text>}
    {choice===question.answer&&<DeckButton theme={theme} variant="primary" icon={index+1===questions.length?'checkmark':'arrow-forward'} title={index+1===questions.length?'Hoàn thành':'Câu tiếp theo'} onPress={()=>go(index+1)}/>}
  </View>;
}

export function TopicPractice({item,theme}:{item:VocabularyTopic;theme:AppTheme}){
  return <PracticeSet questions={vocabularyExercises(item.words)} theme={theme}/>;
}

export function CafeReference({prompt,theme}:{prompt:string;theme:AppTheme}){
  const [open,show]=useState(false);
  const [index,setIndex]=useState(0);
  const words=topics.find(topic=>topic.id==='cafe')!.words;
  const price=/bao nhiêu|hỏi giá|how much|how many/i.test(prompt);
  const quantity=grammar.find(item=>item.id==='quantity')!;
  return <View style={{gap:8}}>
    <DeckButton theme={theme} variant="quiet" icon="book-outline" title={open?'Đóng tài liệu':price?'Tra ngữ pháp · Hỏi giá và số lượng':'Tra từ vựng · Quán cà phê'} onPress={()=>show(!open)}/>
    {open&&(price?<GrammarCard item={quantity} theme={theme}/>:<View style={{gap:8,padding:14,backgroundColor:theme.colors.surface,borderRadius:14}}>
      <Text style={{color:theme.colors.textSecondary}}>Từ {index+1}/{words.length}</Text>
      <Text style={{...theme.typography.buttonLabel,color:theme.colors.textPrimary}}>{words[index].term} · {words[index].meaning}</Text>
      <WordNavigation index={index} count={words.length} onChange={setIndex} theme={theme}/>
    </View>)}
  </View>;
}

export function GrammarCard({item,theme,onNavigate}:{item:Grammar;theme:AppTheme;onNavigate?:(active:boolean)=>void}){
  const c=theme.colors;
  const lesson=workshops[item.id];
  return <View style={{gap:12,padding:16,borderRadius:18,backgroundColor:c.surface}}>
    <Text style={{...theme.typography.headingMd,color:c.textPrimary}}>{item.title}</Text>
    <StudyThenPractice theme={theme} onNavigate={onNavigate} practice={<PracticeSet questions={[item,...(extraExercises[item.id]??[])]} theme={theme}
      transfer={<GrammarWriting lesson={item.id} task={lesson.task} model={lesson.model} check={lesson.check} theme={theme}/>}/>}>
      <TheorySection theme={theme} title="Sau bài này, bạn có thể" body={lesson.goal}/>
      <TheorySection theme={theme} title="Khi nào dùng?" body={item.rule}/>
      <TheorySection theme={theme} title="Cách lập câu" body={item.structure}/>
      <Text style={{padding:12,borderRadius:12,backgroundColor:theme.accents.grape.surface,color:theme.accents.grape.ink}}>{item.example}</Text>
      <TheorySection theme={theme} title="Phân tích ví dụ" body={item.analysis}/>
      <TheorySection theme={theme} title="So sánh trong ngữ cảnh" body={[lesson.a,lesson.b].join('\n\n')}/>
      <TheorySection theme={theme} title="Vì sao cách nói thay đổi?" body={lesson.reason}/>
      <TheorySection theme={theme} title="Điểm cần nhớ" body={item.pitfall}/>
    </StudyThenPractice>
  </View>;
}

export function SoundPractice({item,theme}:{item:typeof sounds[number];theme:AppTheme}){
  const [clip,setClip]=useState(''),[recording,record]=useState(false),[busy,wait]=useState(false),[note,report]=useState('');
  const [target,pick]=useState(-1),[guess,answer]=useState('');
  const recorder=useAudioRecorder(RecordingPresets.HIGH_QUALITY),player=useAudioPlayer(clip||null);
  const c=theme.colors;
  useEffect(()=>()=>{void Speech.stop();void setAudioModeAsync({allowsRecording:false}).catch(()=>{});},[]);
  async function hear(word:string){
    player.pause();await Speech.stop();
    Speech.speak(word,{language:'en-US',rate:0.82,onError:()=>report('Thiết bị chưa phát được âm mẫu.')});
  }
  async function capture(){
    if(busy)return;
    wait(true);report('');
    try{
      if(recording){
        await recorder.stop();record(false);setClip(recorder.uri??'');await setAudioModeAsync({allowsRecording:false});
      }else{
        if(!(await AudioModule.requestRecordingPermissionsAsync()).granted){report('Hãy cấp quyền micro để thu âm.');return;}
        player.pause();await Speech.stop();await setAudioModeAsync({allowsRecording:true,playsInSilentMode:true});
        await recorder.prepareToRecordAsync();recorder.record({forDuration:15});record(true);
      }
    }catch{record(false);await setAudioModeAsync({allowsRecording:false}).catch(()=>{});report('Chưa thu được âm thanh. Hãy thử lại.');}
    finally{wait(false);}
  }
  useEffect(()=>{
    if(!recording)return;
    const timer=setTimeout(()=>{setClip(recorder.uri??'');record(false);void setAudioModeAsync({allowsRecording:false});},15500);
    return ()=>clearTimeout(timer);
  },[recording,recorder]);
  return <View style={{gap:10}}>
    <Text style={{color:c.textSecondary}}>Nghe từng từ mẫu</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{item.samples.map(w=><DeckButton key={w} theme={theme} icon="volume-medium-outline" title={w} disabled={busy||recording} onPress={()=>void hear(w)}/>)}</View>
    <DeckButton theme={theme} variant="primary" icon="headset-outline" title="Thử phân biệt bằng tai" disabled={busy||recording} onPress={()=>{
      const i=Math.floor(Math.random()*item.samples.length);pick(i);answer('');void hear(item.samples[i]);
    }}/>
    {target>=0&&<><Text style={{color:c.textPrimary}}>Bạn vừa nghe từ nào?</Text>
      {item.samples.map(w=><DeckButton key={w} theme={theme} title={w} variant="choice" align="left" selected={guess===w} onPress={()=>answer(w)}/>)}
      {!!guess&&<Text accessibilityLiveRegion="polite" style={{color:c.textPrimary}}>{guess===item.samples[target]?'Chính xác.':'Đáp án là '+item.samples[target]+'.'}</Text>}</>}
    <DeckButton theme={theme} icon={recording?'stop':'mic-outline'} variant={recording?'danger':'secondary'} title={recording?'Dừng thu':'Thu âm để tự so sánh'} disabled={busy} onPress={()=>void capture()}/>
    {!!clip&&<DeckButton theme={theme} variant="quiet" icon="play-outline" title="Nghe lại bản thu" disabled={busy||recording} onPress={()=>{void Speech.stop().then(()=>player.seekTo(0)).then(()=>player.play()).catch(()=>report('Chưa phát được bản thu.'));}}/>}
    {!!note&&<Text style={{color:c.textSecondary}}>{note}</Text>}
  </View>;
}
