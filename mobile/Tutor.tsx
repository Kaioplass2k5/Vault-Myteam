import {DeckButton,Wave} from './StudioUI';
import {Platform, Pressable,Text,View} from 'react-native';
import {useEffect,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import {AudioModule,RecordingPresets,setAudioModeAsync,useAudioRecorder} from 'expo-audio';
import type {AppTheme} from './theme';
import {db} from './supabase';

const tutor=process.env.EXPO_PUBLIC_TUTOR_URL || 'http://127.0.0.1:8091';
export async function tutorRequest(path:string, body:BodyInit, type:string) {
  const token=(await db!.auth.getSession()).data.session?.access_token;
  if(!token)throw Error('Bạn cần đăng nhập.');
  const response=await fetch(tutor+path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':type},body});
  if(!response.ok)throw Error('Trợ giảng chưa phản hồi. Bạn có thể thử lại hoặc tiếp tục học.');
  return response.json();
}
export function Action({title,run,theme,disabled=false}:{title:string;run:()=>void;theme:AppTheme;disabled?:boolean}) {
  return <DeckButton theme={theme} title={title} onPress={run} disabled={disabled}/>;
}
export function Explain({qid,theme}:{qid:string;theme:AppTheme}) {
  const [text,setText]=useState(''),[busy,setBusy]=useState(false);
  async function explain(){setBusy(true);try{
    const cached=await db!.rpc('explain_my_answer',{qid});
    if (typeof cached.data==='string'){setText(cached.data);return;}
    const r=await tutorRequest('/explain',JSON.stringify({question_id:qid}),'application/json');setText(r.text);}
    catch{setText('Chưa tải được giải thích. Hãy thử lại hoặc bấm Tiếp tục.');}finally{setBusy(false);}}
  return <View style={{gap:8}}><Action theme={theme} title={busy?'Đang giải thích…':'Giải thích lỗi sai bằng AI'} run={explain} disabled={busy}/>
    {!!text&&<Text numberOfLines={4} accessibilityLiveRegion="polite" style={{...theme.typography.aiBody,color:theme.colors.textPrimary}}>{text}</Text>}</View>;
}
const phrases:Record<string,[string,string]>={'a1-daily':['daily','Good morning. Nice to meet you.'],office:['office','Thanks for your help.'],'toeic-b1':['exam','Please confirm your attendance.']};
type Score={xp?:number;method?:string;score:number;words:{word:string;ok:boolean}[];transcript:string};
export function Speaking({theme,track,uid,onRefresh}:{onRefresh:()=>Promise<void>;theme:AppTheme;track:string;uid:string}) {
  const [open,show]=useState(false),[recording,record]=useState(false),[busy,wait]=useState(false);
  const [score,setScore]=useState<Score|null>(null),[error,fail]=useState(''),[muted,mute]=useState(0);
  const recorder=useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  useEffect(()=>{
    if(!recording)return;
    const stop=setTimeout(()=>{void toggle();},15000);
    return ()=>clearTimeout(stop);
  },[recording]);
  const key='mute-speaking:'+uid;
  useEffect(()=>{AsyncStorage.getItem(key).then(x=>mute(Number(x)||0));},[key]);
  useEffect(()=>{if(muted>Date.now()){const timer=setTimeout(()=>mute(0),muted-Date.now());return()=>clearTimeout(timer);}},[muted]);
  const [id,phrase]=phrases[track]||phrases['a1-daily'];
  async function toggle(){
    wait(true);fail('');
    try {
      if(!recording){
        const permission=await AudioModule.requestRecordingPermissionsAsync();
        if(!permission.granted){fail('Micro chưa được cấp quyền. Bạn có thể tiếp tục bài trắc nghiệm.');return;}
        await Speech.stop(); await setAudioModeAsync({allowsRecording:true,playsInSilentMode:true});
        await recorder.prepareToRecordAsync();recorder.record();record(true);setScore(null);
      } else {
        await recorder.stop();record(false);await setAudioModeAsync({allowsRecording:false});
        if(!recorder.uri)throw Error();
        const uri=recorder.uri;
        if(Platform.OS==='web'){
          const blob=await(await fetch(uri)).blob();setScore(await tutorRequest('/speech/'+id,blob,blob.type));
        } else {
          const {File}=await import('expo-file-system');
          const bytes=await new File(uri).arrayBuffer();
          setScore(await tutorRequest('/speech/'+id,bytes,'application/octet-stream'));
        }
        await onRefresh();
      }
    }catch{fail('Chưa xử lý được bản thu. Kiểm tra micro và kết nối tới trợ giảng.');}
    finally{wait(false);}
  }
  async function skip(){await Speech.stop();const until=Date.now()+900000;await AsyncStorage.setItem(key,String(until));mute(until);show(false);}
  if(muted>Date.now())return <Action theme={theme} title="Bật lại luyện nói" run={()=>{void AsyncStorage.removeItem(key);mute(0);}}/>;
  if(!open)return <View style={{padding:18,gap:14,backgroundColor:theme.colors.aiSurface,borderRadius:20}}>
    <Wave size={34} color={theme.colors.aiPrimary}/><Text style={{...theme.typography.headingMd,color:theme.colors.textPrimary}}>Phòng luyện nói</Text>
    <Text style={{...theme.typography.body,color:theme.colors.textSecondary}}>{phrase}</Text>
    <DeckButton theme={theme} primary title="Luyện nói theo mẫu" onPress={()=>show(true)}/></View>;
  return <View style={{gap:12,padding:16,borderRadius:20,backgroundColor:theme.colors.aiSurface}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:12}}><Wave size={28} color={theme.colors.aiPrimary}/><Text style={{...theme.typography.caption,color:theme.colors.textSecondary}}>{recording?'Đang thu âm':'Câu nói mẫu'}</Text></View>
    <Text style={{...theme.typography.questionTitle,color:theme.colors.textPrimary}}>{phrase}</Text>
    <Action theme={theme} title="Nghe mẫu" disabled={recording||busy} run={()=>Speech.speak(phrase,{language:'en-US',rate:0.85})}/>
    <DeckButton theme={theme} primary disabled={busy} title={busy?'Đang xử lý…':recording?'Dừng và kiểm tra':'Thu âm câu trên'} onPress={toggle}/>
    {score&&<><Text style={{color:theme.colors.textPrimary}}>{score.method==='pronunciation'?'Điểm phát âm':'Khớp lời đọc'}: {score.score}%{score.xp ? " · +"+score.xp+" XP" : ""}</Text>
      <Text>{score.words.map((w,i)=><Text key={i} style={{color:w.ok?theme.colors.success:theme.colors.error}}>{w.word}{w.ok?' ✓  ':' ×  '}</Text>)}</Text>
      <Text style={{color:theme.colors.textSecondary}}>{score.score<70?'Nghe lại câu mẫu và đọc chậm các từ có dấu ×.':'Bạn đã đọc được phần lớn câu mẫu.'}</Text></>}
    {!!error&&<Text style={{color:theme.colors.error}}>{error}</Text>}
    <Action theme={theme} title="Tạm ẩn Nghe/Nói 15 phút" disabled={recording||busy} run={skip}/>
  </View>;
}
