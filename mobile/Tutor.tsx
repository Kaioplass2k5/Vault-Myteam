import {tutorRequest} from './tutorClient';
import {Arrival,DeckButton,Wave} from './StudioUI';
import Ionicons from '@expo/vector-icons/Ionicons';
import {Platform, Text,View} from 'react-native';
import {useEffect,useEffectEvent,useState} from 'react';
import * as Speech from 'expo-speech';
import {AudioModule,RecordingPresets,setAudioModeAsync,useAudioRecorder} from 'expo-audio';
import type {AppTheme} from './theme';
import {db} from './supabase';
import {Roleplay} from './Roleplay';
export {tutorRequest};

export function Action({title,run,theme,disabled=false}:{title:string;run:()=>void;theme:AppTheme;disabled?:boolean}) {
  return <DeckButton theme={theme} title={title} onPress={run} disabled={disabled}/>;
}
export function useExplanation(qid:string) {
  const [text,setText]=useState(''),[busy,setBusy]=useState(false);
  async function explain(){
    if(busy)return;
    setBusy(true);
    try {
      const cached=await db!.rpc('explain_my_answer',{qid});
      const saved=typeof cached.data==='string' ? cached.data.trim() : '';
      if(saved){setText(saved);return;}
      const response=await tutorRequest('/explain',JSON.stringify({question_id:qid}),'application/json');
      const message=typeof response?.text==='string' ? response.text.trim() : '';
      setText(message || 'Không đọc được lời giải. Hãy thử lại hoặc bấm Tiếp tục.');
    } catch {
      setText('Chưa tải được giải thích. Hãy thử lại hoặc bấm Tiếp tục.');
    } finally {
      setBusy(false);
    }
  }
  return {text,busy,explain};
}
export function ExplanationPanel({theme,text,busy,explain}:{theme:AppTheme}&ReturnType<typeof useExplanation>) {
  return <View style={{gap:8}}><Action theme={theme} title={busy?'Đang giải thích…':'Giải thích lỗi sai bằng AI'} run={explain} disabled={busy}/>
    {!!text&&<Text numberOfLines={4} accessibilityLiveRegion="polite" style={{...theme.typography.aiBody,color:theme.colors.textPrimary}}>{text}</Text>}</View>;
}
export function Explain({qid,theme}:{qid:string;theme:AppTheme}) {
  const explanation=useExplanation(qid);
  return <ExplanationPanel theme={theme} {...explanation}/>;
}
const phrases:Record<string,[string,string]>={'a1-daily':['daily','Good morning. Nice to meet you.'],office:['office','Thanks for your help.'],'toeic-b1':['exam','Please confirm your attendance.']};
type Score={xp?:number;method?:string;score:number;words:{word:string;ok:boolean}[];transcript:string};
export function Speaking({theme,track,onRefresh,quiet,onQuiet}:{quiet:boolean;onQuiet:(enabled:boolean)=>void;onRefresh:()=>Promise<void>;theme:AppTheme;track:string;uid:string}) {
  const [roleplay,setRoleplay]=useState(false);
  const [open,show]=useState(false),[recording,record]=useState(false),[busy,wait]=useState(false);
  const [score,setScore]=useState<Score|null>(null),[error,fail]=useState('');
  const recorder=useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const stopRecording=useEffectEvent(()=>{void toggle();});
  useEffect(()=>{
    if(!recording)return;
    const stop=setTimeout(stopRecording,15000);
    return ()=>clearTimeout(stop);
  },[recording]);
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
  async function skip(){await Speech.stop();show(false);onQuiet(true);}
  const c=theme.colors;
  const {melon,sky}=theme.accents;
  if(quiet)return <Action theme={theme} title="Bật lại luyện nói" run={()=>onQuiet(false)}/>;
  if(roleplay)return <Roleplay theme={theme} track={track} request={tutorRequest} exit={()=>setRoleplay(false)}/>;
  if(!open)return <Arrival><View style={{padding:20,gap:16,backgroundColor:melon.surface,borderRadius:22}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
      <View style={{backgroundColor:melon.ink,borderRadius:15,padding:11}}><Ionicons name="chatbubbles-outline" size={24} color={melon.surface} accessible={false}/></View>
      <Text style={{...theme.typography.headingMd,flex:1,color:melon.ink}}>Hội thoại theo vai</Text></View>
    <Text style={{...theme.typography.body,color:melon.ink}}>Luyện đối đáp với trợ giảng bằng giọng nói hoặc bàn phím.</Text>
    <DeckButton theme={theme} primary icon="chatbubble-ellipses-outline" title="Bắt đầu hội thoại" onPress={()=>setRoleplay(true)}/></View>
    <View style={{padding:18,gap:12,backgroundColor:sky.surface,borderRadius:20,borderColor:sky.surface,borderWidth:1}}>
      <View style={{flexDirection:'row',gap:10,alignItems:'center'}}><Wave size={24} color={sky.ink}/>
        <Text style={{...theme.typography.headingMd,color:sky.ink}}>Đọc theo mẫu</Text></View>
      <Text style={{...theme.typography.body,color:sky.ink}}>{phrase}</Text>
      <DeckButton theme={theme} icon="headset-outline" title="Mở bài luyện đọc" onPress={()=>show(true)}/></View></Arrival>;
  return <View style={{gap:12,padding:18,borderRadius:20,borderWidth:1,borderColor:c.border,backgroundColor:c.surface}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:12}}><Wave size={28} color={recording?c.error:sky.ink}/><Text style={{...theme.typography.caption,color:recording?c.error:sky.ink}}>{recording?'Đang thu âm':'Câu nói mẫu'}</Text></View>
    <Text style={{...theme.typography.questionTitle,color:theme.colors.textPrimary}}>{phrase}</Text>
    <DeckButton theme={theme} variant="secondary" icon="volume-high-outline" title="Nghe mẫu" disabled={recording||busy} onPress={()=>Speech.speak(phrase,{language:'en-US',rate:0.85})}/>
    {!process.env.EXPO_PUBLIC_TUTOR_URL && <Text style={{color:c.textSecondary}}>Khi bạn dừng thu, Gemini sẽ nhận bản ghi để chuyển lời nói thành văn bản.</Text>}
    <DeckButton theme={theme} variant={recording?'danger':'primary'} icon={recording?'stop-circle-outline':'mic-outline'} disabled={busy} title={busy?'Đang xử lý…':recording?'Dừng và kiểm tra':'Thu âm câu trên'} onPress={toggle}/>
    {score&&<><Text style={{color:theme.colors.textPrimary}}>{score.method==='pronunciation'?'Điểm phát âm':'Khớp lời đọc'}: {score.score}%{score.xp ? " · +"+score.xp+" XP" : ""}</Text>
      <Text>{score.words.map((w,i)=><Text key={i} style={{color:w.ok?theme.colors.success:theme.colors.error}}>{w.word}{w.ok?' ✓  ':' ×  '}</Text>)}</Text>
      <Text style={{color:theme.colors.textSecondary}}>{score.score<70?'Nghe lại câu mẫu và đọc chậm các từ có dấu ×.':'Bạn đã đọc được phần lớn câu mẫu.'}</Text></>}
    {!!error&&<Text style={{color:theme.colors.error}}>{error}</Text>}
    <DeckButton theme={theme} variant="quiet" icon="volume-mute-outline" title="Tạm ẩn Nghe/Nói 15 phút" disabled={recording||busy} onPress={skip}/>
    <DeckButton theme={theme} variant="quiet" icon="arrow-back-outline" title="Về phòng luyện nói" disabled={recording||busy} onPress={()=>{void Speech.stop();show(false);}}/>
  </View>;
}
