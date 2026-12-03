import {useEffect,useRef,useState} from 'react';
import {Text,TextInput,View} from 'react-native';
import {DeckButton} from './StudioUI';
import {tutorRequest} from './tutorClient';
import type {AppTheme} from './theme';
import {recordWritingGap} from './grammarReview';
import {useAccount} from './LearningShell';

export function GrammarHint({id,choice,previousId,theme}:{id:string;choice:string;previousId?:string;theme:AppTheme}){
  const [text,setText]=useState(''),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false);
  const active=useRef(false);
  useEffect(()=>{active.current=true;return ()=>{active.current=false;};},[]);
  async function explain(){
    if(busy)return;
    setBusy(true);setFailed(false);
    try{
      const result=await tutorRequest('/grammar/hint',JSON.stringify({question_id:id,choice,previous_id:previousId||undefined}),'application/json');
      if(active.current)setText(result.text);
    }catch{if(active.current)setFailed(true);}finally{if(active.current)setBusy(false);}
  }
  return <View style={{gap:6}}>
    {!text&&<DeckButton theme={theme} disabled={busy} title={busy?'Đang tìm gợi ý…':failed?'Thử hỏi lại trợ giảng':'Gợi ý cho mình'} onPress={()=>void explain()}/>}
    {failed&&<Text style={{color:theme.colors.textSecondary}}>Trợ giảng chưa kết nối. Bạn vẫn có thể chọn lại hoặc xem lời giải.</Text>}
    {!!text&&<Text accessibilityLiveRegion="polite" style={{color:theme.colors.textPrimary}}>{text}</Text>}
  </View>;
}

type WritingProps={lesson:string;task:string;model:string;check:string;theme:AppTheme};
const verdictLabels={correct:'Đúng và phù hợp với đề',revise:'Cần chỉnh ngữ pháp',off_task:'Hãy xem lại yêu cầu của đề'};
export function GrammarWriting({lesson,task,model,check,theme}:WritingProps){
  const {uid}=useAccount(),c=theme.colors;
  const [draft,write]=useState(''),[busy,wait]=useState(false),[sample,reveal]=useState(false);
  const [feedback,show]=useState(''),[error,report]=useState('');
  const generation=useRef(0);
  useEffect(()=>()=>{generation.current++;},[lesson,uid]);
  async function assess(){
    if(busy||!draft.trim())return;
    const serial=++generation.current;
    wait(true);report('');show('');
    try{
      const result=await tutorRequest('/grammar/writing',JSON.stringify({lesson,draft:draft.trim()}),'application/json') as {verdict:keyof typeof verdictLabels;feedback:string};
      if(serial!==generation.current)return;
      show(verdictLabels[result.verdict]+' · '+result.feedback);
      if(result.verdict==='revise'){
        try{await recordWritingGap(uid,lesson);}catch{if(serial===generation.current)report('Chưa lưu được lịch ôn trên máy.');}
      }
    }catch{if(serial===generation.current)report('Trợ giảng chưa nhận xét được. Bạn có thể xem bài mẫu hoặc thử lại.');}
    finally{if(serial===generation.current)wait(false);}
  }
  return <View style={{gap:8}}>
    <Text accessibilityRole="header" style={{...theme.typography.buttonLabel,color:c.textPrimary}}>Tự viết trong tình huống mới</Text>
    <Text style={{color:c.textPrimary}}>{task}</Text>
    <TextInput accessibilityLabel="Bài viết tiếng Anh" placeholder="Viết câu trả lời bằng tiếng Anh" placeholderTextColor={c.textSecondary}
      value={draft} multiline maxLength={1200} style={{color:c.textPrimary,borderColor:c.border,borderWidth:1,borderRadius:12,padding:12}}
      onChangeText={value=>{generation.current++;write(value);wait(false);show('');report('');reveal(false);}}/>
    <DeckButton theme={theme} disabled={busy||!draft.trim()} title={busy?'Đang nhận xét…':'Nhờ AI góp ý'} onPress={()=>void assess()}/>
    {!!feedback&&<Text accessibilityLiveRegion="polite" style={{color:c.textPrimary}}>{feedback}</Text>}
    {!!error&&<Text accessibilityLiveRegion="polite" style={{color:c.error}}>{error}</Text>}
    <DeckButton theme={theme} disabled={!draft.trim()} title={sample?'Ẩn bài mẫu':'Đối chiếu với bài mẫu'} onPress={()=>reveal(!sample)}/>
    {sample&&<><Text style={{color:c.textPrimary}}>{model}</Text><Text style={{color:c.textSecondary}}>{check}</Text></>}
  </View>;
}
