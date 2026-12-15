import React,{useEffect,useEffectEvent,useRef,useState} from 'react';
import {Platform,Text,TextInput,View} from 'react-native';
import * as Speech from 'expo-speech';
import {AudioModule,RecordingPresets,setAudioModeAsync,useAudioPlayer,useAudioRecorder} from 'expo-audio';
import {Arrival,DeckButton} from './StudioUI';
import type {AppTheme} from './theme';
import missions from './roleplayMissions.json';

type Turn={ask:string;example:string;match:RegExp};
type Scene={title:string;turns:Turn[];end:string};
const scenes:Record<string,Scene>={
  'a1-daily':{title:'Bạn là khách ở quán cà phê',turns:[
    {ask:'Welcome! What would you like to drink?',example:'I’d like a cup of tea, please.',match:/\b(tea|coffee|water|juice|milk|latte)\b/i},
    {ask:'Is that for here or to go?',example:'To go, please.',match:/\b(here|go|away|takeaway)\b/i},
    {ask:'How would you like to pay?',example:'By card, please.',match:/\b(card|cash|phone|contactless)\b/i}],end:'Thank you! Your order will be ready in a moment.'},
  office:{title:'Bạn muốn đổi lịch họp',turns:[
    {ask:'You wanted to talk about our meeting?',example:'Could we move the meeting, please?',match:/\b(move|change|reschedule|postpone|later|earlier)\b/i},
    {ask:'What day works better for you?',example:'Thursday would be better for me.',match:/\b(monday|tuesday|wednesday|thursday|friday|tomorrow|today)\b/i},
    {ask:'That works. What time shall we meet?',example:'Could we meet at three in the afternoon?',match:/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon)\b/i}],end:'Great. I’ll update the calendar invitation.'},
  'toeic-b1':{title:'Bạn nhận phòng khách sạn',turns:[
    {ask:'Welcome to our hotel. How can I help you?',example:'I have a reservation and I’d like to check in.',match:/\b(reservation|booking|check in|booked)\b/i},
    {ask:'How many nights will you be staying?',example:'I’m staying for two nights.',match:/\b(\d+|one|two|three|four|five|six|seven|week)\b/i},
    {ask:'Would you like breakfast included?',example:'Yes, breakfast would be lovely.',match:/\b(yes|no|sure|please|nope)\b/i}],end:'Here is your room key. Enjoy your stay!'}
};

type Mode='ai'|'guided';
type Exchange={partner:string;learner:string};
type AiResult={reply:string;achieved:boolean;finished:boolean;feedback:string;example:string};
type Props={theme:AppTheme;track:string;request:(path:string,body:BodyInit,type:string,signal?:AbortSignal)=>Promise<unknown>;exit:()=>void};
export function Roleplay(props:Props){
  return <DialogueSession key={props.track} {...props}/>;
}
function DialogueSession({theme,track,request,exit}:Props) {
  const sceneKey=Object.hasOwn(missions,track)?track as keyof typeof missions:'a1-daily';
  const mission=missions[sceneKey],scene=scenes[sceneKey],c=theme.colors;
  const [mode,setMode]=useState<Mode>('ai'),[exchanges,saveExchanges]=useState<Exchange[]>([]);
  const [ai,setAi]=useState<AiResult|null>(null),[ended,end]=useState(false);
  const submitting=useRef(false);
  const aiRequest=useRef<AbortController|null>(null);
  const [history,save]=useState<string[]>([]),[draft,write]=useState(''),[note,setNote]=useState('');
  const [hint,showHint]=useState(false),[recording,record]=useState(false),[busy,wait]=useState(false);
  const [clip,setClip]=useState(''),recorder=useAudioRecorder(RecordingPresets.HIGH_QUALITY),player=useAudioPlayer(clip||null);
  const turn=scene.turns[history.length];
  const inAI=mode==='ai',finished=inAI?(ended||ai?.finished===true):!turn;
  const previous=history.at(-1)??'';
  let response=turn?.ask??scene.end;
  if(history.length===1&&track==='a1-daily'){
    const drink=previous.match(scene.turns[0].match)?.[0].toLowerCase();
    if(drink)response='One '+drink+', coming up! '+response;
  }else if(history.length===2&&track==='a1-daily'){
    response=(/\bhere\b/i.test(previous)?'I’ll bring it to your table. ':'I’ll get a takeaway cup. ')+response;
  }else if(history.length===2&&track==='office'){
    const day=previous.match(scene.turns[1].match)?.[0];
    if(day)response='Let’s meet '+day+'. What time works for you?';
  }else if(history.length===3&&track==='toeic-b1'){
    response=(/\b(no|nope|without)\b/i.test(previous)?'Room only, then. ':'I’ve added breakfast. ')+response;
  }
  if(inAI)response=ai?.reply??mission.opening;
  const stop=useEffectEvent(()=>{void toggle();});
  useEffect(()=>{if(recording){const timer=setTimeout(stop,15000);return ()=>clearTimeout(timer);}},[recording]);
  useEffect(()=>()=>{aiRequest.current?.abort();void Speech.stop();void setAudioModeAsync({allowsRecording:false}).catch(()=>{});},[]);
  async function toggle(){
    if(busy)return;
    wait(true);setNote('');
    try{
      if(!recording){
        if(!(await AudioModule.requestRecordingPermissionsAsync()).granted){setNote('Bạn có thể nhập câu trả lời hoặc cấp quyền micro.');return;}
        await Speech.stop();player.pause();await setAudioModeAsync({allowsRecording:true,playsInSilentMode:true});
        await recorder.prepareToRecordAsync();recorder.record();record(true);
      }else{
        await recorder.stop();record(false);await setAudioModeAsync({allowsRecording:false});
        const uri=recorder.uri;if(!uri)throw Error();setClip(uri);
        const body=Platform.OS==='web'?await(await fetch(uri)).blob():await new (await import('expo-file-system')).File(uri).arrayBuffer();
        const result=await request('/dialogue/transcribe',body,'application/octet-stream');
        if(!result||typeof result!=='object'||!('text' in result)||typeof result.text!=='string')throw Error();
        write(result.text.slice(0,240));setNote(result.text?'Kiểm tra lời nhận dạng rồi gửi.':'Chưa nghe rõ. Bạn có thể thu lại hoặc nhập câu.');
      }
    }catch{record(false);await setAudioModeAsync({allowsRecording:false}).catch(()=>{});setNote('Chưa nhận dạng được lời nói. Bạn có thể nhập câu trả lời.');}
    finally{wait(false);}
  }
  function clearInput(){write('');showHint(false);setNote('');setClip('');}
  function changeMode(next:Mode){
    if(mode===next)return;
    void Speech.stop();player.pause();clearInput();setMode(next);
  }
  async function send(){
    if(finished||!draft.trim()||busy||recording||submitting.current)return;
    if(inAI){
      const turns=[...exchanges,{partner:response,learner:draft.trim()}];
      const controller=new AbortController();aiRequest.current=controller;
      submitting.current=true;wait(true);setNote('');
      try{
        const result=await request('/dialogue/turn',JSON.stringify({scene:sceneKey,turns}),'application/json',controller.signal) as AiResult;
        if(controller.signal.aborted)return;
        if(!result||typeof result.reply!=='string'||typeof result.finished!=='boolean'||typeof result.achieved!=='boolean'||
          typeof result.feedback!=='string'||typeof result.example!=='string')throw Error();
        saveExchanges(turns);setAi(result);clearInput();
      }catch{if(!controller.signal.aborted)setNote('AI chưa phản hồi. Bạn có thể gửi lại câu vừa viết hoặc chọn Hội thoại mẫu.');}
      finally{aiRequest.current=null;submitting.current=false;if(!controller.signal.aborted)wait(false);}
      return;
    }
    if(!turn)return;
    if(!turn.match.test(draft)){setNote('Người đối thoại cần làm rõ. Hãy trả lời câu hỏi đang hiển thị.');showHint(true);return;}
    save([...history,draft.trim()]);write('');showHint(false);setNote('');setClip('');
  }
  const button=(title:string,fn:()=>void,primary=false,disabled=false)=><DeckButton theme={theme} title={title} onPress={fn} primary={primary} disabled={busy||disabled}/>;
  return <View style={{gap:12,padding:16,borderRadius:20,borderWidth:1,borderColor:c.border,backgroundColor:c.surface}}>
    <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>{scene.title}</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
      <DeckButton theme={theme} title="Hội thoại AI" selected={inAI} disabled={busy||recording} onPress={()=>changeMode('ai')}/>
      <DeckButton theme={theme} title="Hội thoại mẫu" selected={!inAI} disabled={busy||recording} onPress={()=>changeMode('guided')}/>
    </View>
    {inAI&&<Text style={{...theme.typography.body,color:c.textPrimary}}>{mission.goal}</Text>}
    {(inAI?exchanges:history.map((learner,i)=>({partner:scene.turns[i].ask,learner}))).map((line,i)=>
      <View key={i} style={{gap:6}}><Text style={{...theme.typography.body,alignSelf:'flex-start',padding:10,borderRadius:12,backgroundColor:c.surfaceMuted,color:c.textPrimary}}>{line.partner}</Text><Text style={{...theme.typography.body,alignSelf:'flex-end',padding:10,borderRadius:12,backgroundColor:c.primarySurface,color:c.textPrimary}}>Bạn · {line.learner}</Text></View>)}
    <Arrival key={inAI?exchanges.length:history.length}><Text style={{...theme.typography.questionTitle,color:c.textPrimary}}>{response}</Text></Arrival>
    {button('Nghe lời đối thoại',()=>{void Speech.stop().then(()=>Speech.speak(response,{language:'en-US',rate:0.88,onError:()=>setNote('Thiết bị chưa phát được lời thoại.')}));},false,recording)}
    {!finished&&<>
      <TextInput accessibilityLabel="Câu trả lời tiếng Anh" placeholder="Trả lời bằng tiếng Anh" placeholderTextColor={c.textSecondary} value={draft}
        editable={!busy&&!recording} onChangeText={write} maxLength={240} style={{padding:14,color:c.textPrimary,borderWidth:1,borderColor:c.border,borderRadius:14}}/>
    {!process.env.EXPO_PUBLIC_TUTOR_URL && <Text style={{color:c.textSecondary}}>Khi bạn dừng thu, Gemini sẽ nhận bản ghi để chuyển lời nói thành văn bản.</Text>}
      {button(recording?'Dừng thu':busy?'Đang xử lý…':'Thu câu trả lời',toggle)}
      {!!clip&&button('Nghe lại bản thu',()=>{void player.seekTo(0).then(()=>player.play());},false,recording)}
      {button('Gửi câu trả lời',send,true,!draft.trim()||recording)}
      {!inAI&&history.length>0&&<Text style={{fontStyle:'italic',color:c.textSecondary}}>Cách nói tham khảo cho lượt trước: {scene.turns[history.length-1].example}</Text>}
      {hint?<Text style={{color:c.textPrimary}}>{inAI?(ai?.example??mission.starter):turn?.example}</Text>:button('Gợi ý cách nói',()=>showHint(true))}
      {inAI&&exchanges.length>0&&button('Kết thúc và xem nhận xét',()=>end(true),false,recording)}
    </>}
    {finished&&(inAI&&ai?<View style={{gap:8}}>
      <Text accessibilityRole="header" style={{...theme.typography.buttonLabel,color:c.textPrimary}}>{ai.achieved?'Đã đạt mục tiêu giao tiếp':'Mục tiêu cần luyện thêm'}</Text>
      <Text style={{color:c.textPrimary}}>{ai.feedback}</Text>
      <Text style={{color:c.textSecondary}}>Luyện nói lại</Text>
      <Text selectable style={{...theme.typography.body,color:c.textPrimary}}>{ai.example}</Text>
      {button('Nghe câu gợi ý',()=>void Speech.stop().then(()=>Speech.speak(ai.example,{language:'en-US',rate:0.85})))}
      {button('Thử lại nhiệm vụ',()=>{void Speech.stop();setAi(null);end(false);saveExchanges([]);clearInput();})}
    </View>:<Text style={{color:c.success}}>Hoàn thành hội thoại · {history.length} lượt</Text>)}
    {!!note&&<Text accessibilityLiveRegion="polite" style={{color:c.textSecondary}}>{note}</Text>}
    <DeckButton theme={theme} variant="quiet" icon="arrow-back-outline" title="Về phòng luyện nói" onPress={exit} disabled={recording||(busy&&!submitting.current)}/>
  </View>;
}
