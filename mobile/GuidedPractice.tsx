import React, {useEffect, useState} from 'react';
import {Text, TextInput, View} from 'react-native';
import * as Speech from 'expo-speech';
import {Arrival,DeckButton} from './StudioUI';
import type {AppTheme} from './theme';
import {db} from './supabase';

export type Exercise={kind:'mcq'|'listen'|'tiles'|'blank';audio?:string;words?:string[]};

export function ListeningCue({text,quiet,theme}:{text:string;quiet:boolean;theme:AppTheme}) {
  const [transcript,show]=useState(false);
  useEffect(()=>()=>{void Speech.stop();},[text,quiet]);
  return <View style={{gap:6}}>
    {!quiet&&<DeckButton title="Nghe câu tiếng Anh" icon="volume-high-outline" theme={theme} onPress={()=>{void Speech.stop().then(()=>Speech.speak(text,{language:'en-US',rate:0.86,onError:()=>show(true)}));}}/>}
    {quiet||transcript?<Text style={{color:theme.colors.textPrimary,fontStyle:'italic'}}>{text}</Text>:
      <DeckButton variant="quiet" title="Xem lời thoại" theme={theme} onPress={()=>show(true)}/>}
  </View>;
}

export function ComposeAnswer({exercise,value,change,disabled,theme}:{exercise:Exercise;value:string;change:(s:string)=>void;disabled:boolean;theme:AppTheme}) {
  const [chosen,setChosen]=useState<number[]>([]);
  const c=theme.colors;
  if(exercise.kind==='blank')return <TextInput accessibilityLabel="Từ còn thiếu" placeholder="Nhập từ còn thiếu" placeholderTextColor={c.textSecondary}
    autoCapitalize="none" autoCorrect={false} maxLength={240} editable={!disabled} value={value} onChangeText={change}
    style={{color:c.textPrimary,borderWidth:1,borderColor:c.border,borderRadius:12,padding:14,fontSize:18}}/>;
  const words=exercise.words??[];
  function select(indices:number[]){setChosen(indices);change(indices.map(i=>words[i]).join(' '));}
  return <View style={{gap:10}}>
    <Text accessibilityLiveRegion="polite" style={{padding:14,minHeight:50,backgroundColor:c.primarySurface,color:c.textPrimary,borderRadius:14,fontSize:18}}>{value||'Chạm vào các từ theo thứ tự'}</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{words.map((word,i)=><DeckButton key={i} title={word} theme={theme} disabled={disabled||chosen.includes(i)} onPress={()=>select([...chosen,i])}/>)}</View>
    <DeckButton title="Bỏ từ cuối" icon="backspace-outline" variant="quiet" theme={theme} disabled={disabled||!chosen.length} onPress={()=>select(chosen.slice(0,-1))}/>
  </View>;
}

type ReviewItem={id:string;prompt:string;options:string[];exercise:Exercise};
export function QuickReview({theme,quiet}:{theme:AppTheme;quiet:boolean}) {
  const [items,setItems]=useState<ReviewItem[]|null>(null);
  const [index,go]=useState(0),[busy,wait]=useState(false),[error,fail]=useState('');
  const [result,grade]=useState<{correct:boolean;answer:string}|null>(null);
  const item=items?.[index],c=theme.colors;
  async function load(){
    wait(true);fail('');
    try{const r=await db!.rpc('review_due');if(r.error)throw r.error;setItems(r.data);go(0);grade(null);}
    catch{fail('Chưa tải được bài ôn. Hãy thử lại.');}finally{wait(false);}
  }
  async function answer(reply:string){
    if(!item||busy||result)return;
    wait(true);fail('');
    try{const r=await db!.rpc('review_reply',{qid:item.id,reply});if(r.error)throw r.error;grade(r.data);}
    catch{fail('Chưa lưu được lịch ôn. Hãy thử lại.');}finally{wait(false);}
  }
  return <View style={items===null?{gap:8}:{backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:20,padding:16,gap:10}}>
    {items===null?<DeckButton theme={theme} title="Ôn 5 phút · Câu từng sai" icon="refresh-circle-outline" onPress={load} disabled={busy}/>:
      <><Text style={{...theme.typography.headingMd,color:c.textPrimary}}>Ôn 5 phút{item?' · '+(index+1)+'/'+items.length:''}</Text>
        {item?<Arrival key={item.id}><Text style={{color:c.textPrimary}}>{item.prompt}</Text>
          {item.exercise.kind==='listen'&&item.exercise.audio&&<ListeningCue text={item.exercise.audio} theme={theme} quiet={quiet}/>}
          {item.options.map(o=><DeckButton key={o} variant="choice" align="left" title={o} theme={theme} disabled={busy||!!result} onPress={()=>answer(o)}/>)}
          {result&&<><Text accessibilityLiveRegion="polite" style={{color:c.textPrimary}}>{result.correct?'Đúng! Lần ôn sau sẽ cách xa hơn.':'Đáp án: '+result.answer+' · Ôn lại sau 10 phút.'}</Text>
            <DeckButton title="Tiếp tục ôn" variant="primary" theme={theme} onPress={()=>{go(index+1);grade(null);}}/></>}
        </Arrival>:<Text style={{color:c.textPrimary}}>{items.length?'Đã hoàn thành lượt ôn.':'Chưa có câu sai đến hạn ôn.'}</Text>}
        <DeckButton title="Đóng phần ôn" variant="quiet" theme={theme} disabled={busy} onPress={()=>{setItems(null);fail('');}}/></>}
    {!!error&&<Text style={{color:c.error}}>{error}</Text>}
  </View>;
}
