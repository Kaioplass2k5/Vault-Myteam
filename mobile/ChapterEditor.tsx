import {useEffect, useState} from 'react';
import {Text, TextInput, View} from 'react-native';
import {DeckButton} from './StudioUI';
import {PracticeSet} from './LibraryPractice';
import {tutorRequest} from './tutorClient';
import type {Exercise} from './grammarExercises';
import type {AppTheme} from './theme';

type Draft = {id:string; revision:number; focus:string; level:string; question:Exercise};
type Published = {editor:boolean; questions:(Exercise & {id:string})[]};
type Decision = 'save'|'approve'|'reject';

function post<T>(action:string, body:unknown):Promise<T>{
  return tutorRequest('/editor/'+action,JSON.stringify(body),'application/json');
}

function message(error:unknown){
  return error instanceof Error?error.message:'Chưa kết nối được với thư viện câu hỏi.';
}

function ReviewForm({draft,theme,busy,submit}:{draft:Draft;theme:AppTheme;busy:boolean;
  submit:(draft:Draft,action:Decision,question:Exercise)=>void}){
  const [q,edit]=useState(draft.question);
  const c=theme.colors;
  const fields:[keyof Exercise,string,number][]=[
    ['prompt','Đề bài',400],['answer','Đáp án đúng',200],['distractor','Phương án nhiễu',200],['why','Lời giải thích',420],
  ];
  const invalid=fields.some(([key])=>!q[key].trim())||q.answer.trim().toLowerCase()===q.distractor.trim().toLowerCase();
  return <View style={{gap:8,padding:12,backgroundColor:c.surface,borderRadius:12}}>
    <Text accessibilityRole="header" style={{...theme.typography.buttonLabel,color:c.textPrimary}}>{draft.level} · {draft.focus}</Text>
    {fields.map(([key,label,max])=><View key={key} style={{gap:4}}>
      <Text style={{color:c.textSecondary}}>{label}</Text>
      <TextInput accessibilityLabel={label} multiline editable={!busy} maxLength={max} value={q[key]}
        onChangeText={v=>edit(prev=>({...prev,[key]:v}))}
        style={{color:c.textPrimary,minHeight:48,borderColor:c.border,borderWidth:1,borderRadius:8,padding:8}}/>
    </View>)}
    <DeckButton theme={theme} title="Lưu bản nháp" disabled={busy||invalid} onPress={()=>submit(draft,'save',q)}/>
    <DeckButton theme={theme} primary title="Duyệt và thêm vào bài luyện" disabled={busy||invalid} onPress={()=>submit(draft,'approve',q)}/>
    <DeckButton theme={theme} title="Loại bản nháp" disabled={busy} onPress={()=>submit(draft,'reject',q)}/>
  </View>;
}

function EditorialDesk({chapter,theme,onPublish}:{chapter:number;theme:AppTheme;onPublish:()=>void}){
  const [focus,setFocus]=useState(''),[level,setLevel]=useState('A2');
  const [drafts,setDrafts]=useState<Draft[]>([]),[busy,wait]=useState(false);
  const [notice,report]=useState(''),[ready,setReady]=useState(false),[loadKey,reload]=useState(0);
  const c=theme.colors;
  useEffect(()=>{
    let active=true;
    setReady(false);
    post<{drafts:Draft[]}>('drafts',{chapter}).then(r=>{
      if(active){setDrafts(r.drafts);setReady(true);}
    }).catch(e=>{if(active)report(message(e));});
    return ()=>{active=false;};
  },[chapter,loadKey]);
  async function generate(){
    wait(true);report('');
    try{
      const d=await post<Draft>('generate',{chapter,focus:focus.trim(),level});
      setDrafts(prev=>[d,...prev]);report('Đã thêm bản nháp để duyệt.');
    }catch(e){report(message(e));}finally{wait(false);}
  }
  async function submit(draft:Draft,action:Decision,question:Exercise){
    wait(true);report('');
    try{
      await post('review',{id:draft.id,revision:draft.revision,action,question:action==='reject'?undefined:question});
      if(action==='save'){
        setDrafts(prev=>prev.map(d=>d.id===draft.id?{...d,question,revision:d.revision+1}:d));
        report('Đã lưu chỉnh sửa.');
      }else{
        setDrafts(prev=>prev.filter(d=>d.id!==draft.id));
        if(action==='approve')onPublish();
        report(action==='approve'?'Câu hỏi đã xuất hiện trong bài luyện bổ sung.':'Đã loại bản nháp.');
      }
    }catch(e){report(message(e));}finally{wait(false);}
  }
  return <View style={{gap:10}}>
    <Text style={{color:c.textPrimary}}>Kiến thức hoặc lỗi cần luyện</Text>
    <TextInput value={focus} accessibilityLabel="Trọng tâm của câu hỏi" maxLength={160}
      placeholder="Ví dụ: phân biệt since và for" placeholderTextColor={c.textSecondary} onChangeText={setFocus}
      style={{color:c.textPrimary,minHeight:48,borderColor:c.border,borderWidth:1,borderRadius:8,padding:8}}/>
    <Text style={{color:c.textPrimary}}>Trình độ mục tiêu</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
      {['A1','A2','B1','B2'].map(l=><DeckButton key={l} theme={theme} title={l} selected={l===level} onPress={()=>setLevel(l)}/>)}
    </View>
    <DeckButton theme={theme} primary title={busy?'Đang xử lý…':'Tạo một bản nháp bằng AI'} disabled={busy||!ready||focus.trim().length<2} onPress={()=>void generate()}/>
    <DeckButton theme={theme} title="Tải lại bản nháp" disabled={busy} onPress={()=>{report('');reload(n=>n+1);}}/>
    {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.textPrimary}}>{notice}</Text>}
    {ready&&drafts.length===0&&<Text style={{color:c.textSecondary}}>Chuyên đề này chưa có câu đang chờ duyệt.</Text>}
    {ready&&drafts.map(d=><ReviewForm key={d.id+'-'+d.revision} draft={d} theme={theme} busy={busy} submit={submit}/>)}
  </View>;
}

export function ChapterEditorialBank({chapter,uid,theme}:{chapter:number;uid:string|null;theme:AppTheme}){
  const [bank,setBank]=useState<Published|null>(null),[notice,report]=useState('');
  const [loadKey,reload]=useState(0),[editing,setEditing]=useState(false),[practising,practise]=useState(false);
  useEffect(()=>{
    let active=true;
    if(uid)post<Published>('published',{chapter}).then(result=>{
      if(active){setBank(result);report('');}
    }).catch(()=>{if(active)report('Chưa tải được câu luyện bổ sung.');});
    return ()=>{active=false;};
  },[chapter,uid,loadKey]);
  if(!uid||(!notice&&!bank?.editor&&!bank?.questions.length))return null;
  return <View style={{gap:10}}>
    {!!notice&&<DeckButton theme={theme} title={notice+' Thử lại'} onPress={()=>reload(n=>n+1)}/>}
    {!!bank?.questions.length&&<>
      <DeckButton theme={theme} title={practising?'Đóng bài luyện bổ sung':'Luyện câu đã duyệt ('+bank.questions.length+')'} onPress={()=>practise(!practising)}/>
      {practising&&<PracticeSet key={bank.questions.map(q=>q.id).join('-')} theme={theme} questions={bank.questions}/>}
    </>}
    {bank?.editor&&<>
      <DeckButton theme={theme} title={editing?'Đóng bàn biên tập':'Biên tập câu hỏi bằng AI'} onPress={()=>setEditing(!editing)}/>
      {editing&&<EditorialDesk chapter={chapter} theme={theme} onPublish={()=>reload(n=>n+1)}/>}
    </>}
  </View>;
}
