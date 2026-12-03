import {useEffect,useRef,useState} from 'react';
import {Text,TextInput,View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {DeckButton} from './StudioUI';
import type {AppTheme} from './theme';
import {tutorRequest} from './tutorClient';

const labels:Record<string,string>={noun:'Danh từ',verb:'Động từ',adjective:'Tính từ',adverb:'Trạng từ',article:'Mạo từ',
  pronoun:'Đại từ',preposition:'Giới từ',conjunction:'Liên từ',determiner:'Từ hạn định',interjection:'Thán từ',
  numeral:'Số từ',particle:'Tiểu từ',other:'Cách dùng khác'};
type Card={sentence:string;index:number;phrase:string;pos:string;meaning:string;reason:string};
const same=(a:Card,b:Card)=>a.index===b.index&&a.sentence===b.sentence;

export function ContextDictionary({uid,theme}:{uid:string;theme:AppTheme}){
  const c=theme.colors,key='context-cards:'+uid;
  const [sentence,write]=useState(''),[index,pick]=useState(-1),[busy,wait]=useState(false);
  const [result,show]=useState<Card|null>(null),[error,report]=useState('');
  const [cards,store]=useState<Card[]>([]),[loaded,ready]=useState(false),[saving,setSaving]=useState(false);
  const [review,reviewAt]=useState<number|null>(null),[revealed,reveal]=useState(false);
  const request=useRef<AbortController|null>(null);
  const words=sentence.match(/[A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’‑-][A-Za-zÀ-ÖØ-öø-ÿ]+)*/g)??[];
  useEffect(()=>{
    let live=true;
    AsyncStorage.getItem(key).then(raw=>{
      if(!live)return;
      const list=JSON.parse(raw??'[]');
      if(!Array.isArray(list))throw Error();
      store(list);ready(true);
    }).catch(()=>{if(live)report('Chưa đọc được các cụm từ đã lưu trên thiết bị.');});
    return ()=>{live=false;request.current?.abort();};
  },[key]);
  function cancel(){request.current?.abort();wait(false);report('');show(null);}
  async function lookup(){
    if(!words[index])return;
    request.current?.abort();
    const controller=new AbortController();request.current=controller;wait(true);report('');show(null);
    try{
      const data=await tutorRequest('/dictionary/context',JSON.stringify({sentence,index}),'application/json',controller.signal);
      if(!controller.signal.aborted)show({...data,sentence,index});
    }catch(e){if(!controller.signal.aborted)report(e instanceof Error?e.message:'Chưa tra được từ.');}
    finally{if(!controller.signal.aborted)wait(false);}
  }
  async function bookmark(card:Card){
    if(!loaded||saving)return;
    const next=cards.some(x=>same(x,card))?cards.filter(x=>!same(x,card)):[card,...cards];
    setSaving(true);
    try{await AsyncStorage.setItem(key,JSON.stringify(next));store(next);}
    catch{report('Chưa lưu được thay đổi. Hãy thử lại.');}
    finally{setSaving(false);}
  }
  const card=review===null?null:cards[review];
  if(review!==null&&card)return <View style={{gap:10}}>
    <DeckButton theme={theme} title="‹ Tra theo câu" onPress={()=>reviewAt(null)}/>
    <Text style={{color:c.textSecondary}}>Cụm {review+1}/{cards.length}</Text>
    <Text style={{...theme.typography.headingMd,color:c.textPrimary}}>{card.phrase}</Text>
    <Text style={{color:c.textSecondary}}>{card.sentence}</Text>
    {revealed&&<Text style={{color:c.textPrimary}}>{card.meaning} · {card.reason}</Text>}
    <DeckButton theme={theme} title={revealed?(review+1<cards.length?'Cụm tiếp theo':'Hoàn thành'):'Xem nghĩa trong câu'}
      onPress={()=>{if(!revealed){reveal(true);return;}reveal(false);reviewAt(review+1<cards.length?review+1:null);}}/>
  </View>;
  return <View style={{gap:10}}>
    <Text style={{color:c.textSecondary}}>Nhập một câu tiếng Anh rồi chọn từ bạn muốn hiểu.</Text>
    <TextInput multiline autoCapitalize="none" maxLength={500} value={sentence}
      accessibilityLabel="Câu tiếng Anh cần giải thích" placeholder="They run a small café." placeholderTextColor={c.textSecondary}
      style={{color:c.textPrimary,borderColor:c.border,borderWidth:1,borderRadius:12,padding:12}}
      onChangeText={s=>{cancel();write(s);pick(-1);}}/>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
      {words.map((word,i)=><DeckButton key={i} title={word} theme={theme} selected={index===i} onPress={()=>{cancel();pick(i);}}/>)}
    </View>
    <DeckButton primary theme={theme} disabled={busy||index<0} title={busy?'Đang giải thích…':'Giải thích từ trong câu'} onPress={()=>void lookup()}/>
    {!!error&&<Text accessibilityLiveRegion="polite" style={{color:c.error}}>{error}</Text>}
    {result&&<View style={{padding:14,gap:8,backgroundColor:c.surface,borderRadius:12}}>
      <Text style={{...theme.typography.headingMd,color:c.textPrimary}}>{result.phrase}</Text>
      <Text style={{color:c.textPrimary}}>{labels[result.pos]} · {result.meaning}</Text>
      <Text style={{color:c.textSecondary}}>{result.reason}</Text>
      <DeckButton theme={theme} disabled={!loaded||saving} title={cards.some(x=>same(x,result))?'Bỏ lưu cụm từ':'Lưu cụm từ'} onPress={()=>void bookmark(result)}/>
    </View>}
    {cards.length>0&&<DeckButton theme={theme} title={'Ôn cụm đã lưu ('+cards.length+')'} onPress={()=>{cancel();reveal(false);reviewAt(0);}}/>}
  </View>;
}
