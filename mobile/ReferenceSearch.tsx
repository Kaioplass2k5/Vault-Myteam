import {useCallback,useEffect,useRef,useState} from 'react';
import Constants from 'expo-constants';
import * as Speech from 'expo-speech';
import {Linking,Pressable,Text,TextInput,View} from 'react-native';
import {DeckButton} from './StudioUI';
import type {AppTheme} from './theme';
import {ContextDictionary} from './ContextDictionary';

type Kind = 'word'|'sentence'|'context';
type Hit = {id:number; title:string; word?:string; pos?:string; ipa?:string[]; text:string; author:string; source:string; license:string; licenseUrl:string};
type Page = {results:Hit[]; next:number|null};
const wordClasses:Record<string,string>={
  noun:'Danh từ',verb:'Động từ',adj:'Tính từ',adv:'Trạng từ',article:'Mạo từ',
  pron:'Đại từ',prep:'Giới từ',conj:'Liên từ',det:'Từ hạn định',num:'Số từ',
  intj:'Thán từ',name:'Tên riêng',particle:'Tiểu từ',phrase:'Cụm từ',
  prep_phrase:'Cụm giới từ',proverb:'Tục ngữ',contraction:'Dạng rút gọn',
  prefix:'Tiền tố',suffix:'Hậu tố',infix:'Trung tố',interfix:'Yếu tố nối',
  circumfix:'Phụ tố bao quanh',postp:'Hậu giới từ',character:'Ký tự',
  symbol:'Ký hiệu',punct:'Dấu câu',
};

function referenceBase(){
  if(process.env.EXPO_PUBLIC_REFERENCE_URL) return process.env.EXPO_PUBLIC_REFERENCE_URL.replace(/\/$/,'');
  const host=Constants.expoConfig?.hostUri;
  if(__DEV__ && host) return 'http://'+new URL('http://'+host).hostname+':'+(process.env.EXPO_PUBLIC_REFERENCE_PORT||'8094');
  return undefined;
}

export function ReferenceSearch({theme,quiet,uid}:{theme:AppTheme;quiet:boolean;uid:string}){
  const [kind,setKind]=useState<Kind>('word'),[query,setQuery]=useState('');
  const [page,setPage]=useState<Page|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const pending=useRef<AbortController|null>(null);
  const speechRequest=useRef(0);
  const [speaking,setSpeaking]=useState<number|null>(null);
  const colors=theme.colors;
  useEffect(()=>()=>pending.current?.abort(),[]);
  const stopSpeech=useCallback(()=>{
    speechRequest.current++;
    return Speech.stop().catch(()=>{});
  },[]);
  useEffect(()=>()=>{void stopSpeech();},[stopSpeech]);
  useEffect(()=>{
    if(!quiet)return;
    const stopped=stopSpeech();
    const request=speechRequest.current;
    void stopped.then(()=>{if(speechRequest.current===request)setSpeaking(null);});
  },[quiet,stopSpeech]);
  function stop(){
    setSpeaking(null);
    void stopSpeech();
  }
  async function pronounce(word:string,id:number){
    if(quiet)return;
    const request=++speechRequest.current;
    const current=()=>request===speechRequest.current;
    const finish=()=>{if(current())setSpeaking(null);};
    const fail=()=>{if(current()){finish();setError('Thiết bị chưa phát được giọng tiếng Anh. Hãy thử lại.');}};
    try{
      await Speech.stop();
      if(!current())return;
      setError('');setSpeaking(id);
      Speech.speak(word,{language:'en-US',rate:0.85,onDone:finish,onStopped:finish,onError:fail});
    }catch{fail();}
  }
  function reset(){
    stop();
    pending.current?.abort();setPage(null);setBusy(false);setError('');
  }
  async function search(after=0){
    stop();
    const base=referenceBase();
    if(!base){setError('Ứng dụng chưa được cấu hình địa chỉ kho tra cứu.');return;}
    pending.current?.abort();
    const request=new AbortController();
    pending.current=request;setBusy(true);setError('');
    try{
      const params=new URLSearchParams({kind,q:query.trim(),after:String(after)});
      const response=await fetch(base+'/reference?'+params,{signal:request.signal});
      if(!response.ok)throw Error();
      const result:Page=await response.json();
      if(!request.signal.aborted)setPage(result);
    }catch{
      if(!request.signal.aborted)setError('Chưa tra được dữ liệu. Kiểm tra kết nối với máy chủ rồi thử lại.');
    }finally{if(!request.signal.aborted)setBusy(false);}
  }
  function link(url:string){void Linking.openURL(url).catch(()=>setError('Thiết bị chưa mở được liên kết.'));}
  return <View style={{gap:12}}>
    <View accessibilityRole="tablist" style={{flexDirection:'row',flexWrap:'wrap',borderBottomWidth:1,borderColor:colors.border}}>
      {(['word','sentence','context'] as const).map(k=><Pressable key={k} accessibilityRole="tab" accessibilityState={{selected:kind===k}}
        onPress={()=>{reset();setKind(k);}} style={({pressed})=>({paddingHorizontal:10,paddingVertical:8,minHeight:48,justifyContent:'center',
          borderBottomWidth:3,borderColor:kind===k?theme.accents.sky.ink:'transparent',backgroundColor:pressed?theme.accents.sky.surface:'transparent'})}>
        <Text style={{color:kind===k?theme.accents.sky.ink:colors.textSecondary,fontWeight:kind===k?'800':'500'}}>{k==='word'?'Từ điển':k==='context'?'Tra theo câu':'Câu ví dụ'}</Text>
      </Pressable>)}
    </View>
    {kind==='context'?<ContextDictionary key={uid} uid={uid} theme={theme}/>:<>
    <Text style={{color:colors.textSecondary}}>{kind==='word'?'Nhập mục từ tiếng Anh để đọc định nghĩa tiếng Anh từ Wiktionary qua Kaikki.':'Nhập từ hoặc cụm tiếng Anh để tìm câu có cụm đó trong Tatoeba.'}</Text>
    <TextInput accessibilityLabel="Từ hoặc cụm tiếng Anh" value={query} maxLength={80} autoCapitalize="none" placeholder={kind==='word'?'Nhập từ tiếng Anh':'Nhập từ hoặc cụm từ'}
      placeholderTextColor={colors.textSecondary} style={{color:colors.textPrimary,fontSize:16,minHeight:48,padding:12,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:12}}
      onChangeText={value=>{reset();setQuery(value);}} returnKeyType="search" onSubmitEditing={()=>{if(query.trim())void search();}}/>
    <DeckButton theme={theme} variant="primary" icon="search" title={busy?'Đang tra…':'Tra cứu'} disabled={!query.trim()||busy} onPress={()=>void search()}/>
    {!!error&&<Text accessibilityLiveRegion="polite" style={{color:colors.error}}>{error}</Text>}
    {page?.results.length===0&&<Text style={{color:colors.textSecondary}}>Không tìm thấy kết quả cho mục này.</Text>}
    {page?.results.map(row=><View key={row.id} style={{gap:8,padding:16,backgroundColor:colors.surface,borderRadius:16,borderColor:colors.border,borderWidth:1}}>
      {kind==='word'&&<View style={{gap:6,alignItems:'flex-start'}}>
        <Text accessibilityRole="header" selectable style={{...theme.typography.headingMd,color:colors.textPrimary}}>{row.word??row.title.split(' · ')[0]}</Text>
        <View style={{backgroundColor:theme.accents.sky.surface,borderRadius:7,paddingVertical:3,paddingHorizontal:8}}>
          <Text style={{fontWeight:'700',color:theme.accents.sky.ink}}>{wordClasses[row.pos??row.title.split(' · ')[1]]??row.pos??'Chưa xác định từ loại'}</Text>
        </View>
        <Text selectable style={{color:colors.textSecondary}}>{row.ipa?.length?'IPA  '+row.ipa.join('  ·  '):'Chưa có phiên âm IPA trong nguồn.'}</Text>
        {!quiet&&<DeckButton theme={theme} variant="quiet" icon={speaking===row.id?'stop':'volume-medium-outline'} title={speaking===row.id?'Dừng đọc':'Nghe phát âm'} onPress={()=>speaking===row.id?stop():void pronounce(row.word??row.title.split(' · ')[0],row.id)}/>}
      </View>}
      <Text selectable style={{color:colors.textPrimary}}>{row.text}</Text>
      <Text accessibilityRole="link" style={{color:colors.textSecondary,textDecorationLine:'underline'}} onPress={()=>link(row.source)}>{row.author} · Xem bản gốc</Text>
      <Text accessibilityRole="link" style={{color:colors.textSecondary,textDecorationLine:'underline'}} onPress={()=>link(row.licenseUrl)}>{row.license}</Text>
    </View>)}
    {page?.next!=null&&<DeckButton theme={theme} title="Kết quả tiếp theo" disabled={busy} onPress={()=>void search(page.next!)}/>}
    </>}
  </View>;
}
