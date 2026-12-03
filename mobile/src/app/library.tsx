import {useEffect,useMemo,useRef,useState} from 'react';
import {Pressable,Text,TextInput,View} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Arrival,DeckButton,Meter} from '../../StudioUI';
import {LearningPage,useAccount} from '../../LearningShell';
import {grammar,sounds} from '../../libraryContent';
import {PracticeSet,ReadingRow,StudyThenPractice,TopicPractice} from '../../LibraryPractice';
import {findWords,topics,wordsByTerm} from '../../vocabulary/catalog';
import {fold,restoreBookmarks} from '../../vocabulary/study';
import {WordCard,WordNavigation} from '../../vocabulary/WordCard';

import {ReferenceSearch} from '../../ReferenceSearch';
import {PersonalGrammarReview} from '../../PersonalGrammarReview';
import {ChapterEditorialBank} from '../../ChapterEditor';
import {GrammarChapter} from '../../GrammarChapter';
import chapters from '../../grammarChapters.json';
import workshops from '../../grammarWorkshop.json';
const reviews=[
  {start:1,end:5},{start:6,end:10},{start:1,end:12},{start:13,end:17},
  {start:18,end:22},{start:23,end:25},{start:1,end:25},
];
const categories=['Ngữ pháp','Từ vựng','Tra cứu'] as const;
const categoryStyle={
  'Ngữ pháp':{icon:'book-outline',active:'book',accent:'grape'},
  'Từ vựng':{icon:'albums-outline',active:'albums',accent:'mint'},
  'Tra cứu':{icon:'search-outline',active:'search',accent:'sky'},
} as const;
const topicIcons:Record<string,keyof typeof Ionicons.glyphMap>={
  cafe:'cafe-outline',hotel:'bed-outline',airport:'airplane-outline',shopping:'bag-handle-outline',
  classroom:'school-outline',work:'briefcase-outline',city:'train-outline',clothing:'shirt-outline',
  nature:'leaf-outline',sports:'football-outline',technology:'laptop-outline',health:'medkit-outline',
};
export default function Library(){
  const {uid}=useAccount();
  return <AccountLibrary key={uid}/>;
}
function AccountLibrary(){
  const {theme,uid,quiet}=useAccount(),c=theme.colors;
  const [category,setCategory]=useState<typeof categories[number]>('Ngữ pháp'),[query,search]=useState(''),[id,open]=useState('');
  const [saved,setSaved]=useState<string[]>([]),[loaded,ready]=useState(false),[saving,wait]=useState(false),[note,report]=useState('');
  const [card,turn]=useState(0),[revealed,reveal]=useState(false);
  const [wordIndex,setWordIndex]=useState(0),[wordLimit,setWordLimit]=useState(20);
  const writeLocked=useRef(false);
  const [readingStep,setReadingStep]=useState('');
  const key='library-words:'+uid;
  useEffect(()=>{
    let live=true;
    AsyncStorage.getItem(key).then(raw=>{
      if(!live)return;
      const list:unknown=JSON.parse(raw??'[]');
      setSaved(restoreBookmarks(list,wordsByTerm));ready(true);
    }).catch(()=>{if(live)report('Chưa đọc được danh sách đã lưu. Hãy mở lại Thư viện.');});
    return ()=>{live=false;};
  },[key]);
  async function bookmark(term:string){
    if(!loaded||writeLocked.current)return;
    writeLocked.current=true;
    const list=saved.includes(term)?saved.filter(w=>w!==term):[...saved,term];
    wait(true);
    try{await AsyncStorage.setItem(key,JSON.stringify(list));setSaved(list);report('');}
    catch{report('Chưa lưu được từ trên thiết bị. Hãy thử lại.');}finally{writeLocked.current=false;wait(false);}
  }
  function openWord(topicId:string,index=0){setWordIndex(index);setReadingStep('theory');open(topicId);}
  function changeSearch(value:string){setWordLimit(20);search(value);}
  const grammarMode=category==='Ngữ pháp';
  const terms=fold(query).split(/\s+/).filter(w=>w&&(!grammarMode||w!=='hay'));
  const matches=(data:unknown)=>terms.every(term=>fold(JSON.stringify(data)).includes(term));
  const chapterHits=grammarMode&&!id?chapters.filter(chapter=>matches([
    'Chuyên đề '+chapter.number,chapter,chapter.number===1?sounds:[],
    grammar.filter(item=>chapter.lessons.includes(item.id)).map(item=>[item,workshops[item.id]]),
  ])):[];
  const wordHits=useMemo(()=>category==='Từ vựng'&&!id?findWords(query):[],[category,id,query]);
  const topicHits=topics.filter(t=>terms.every(term=>fold(t.title+' '+t.id).includes(term)));
  const chapter=chapters.find(entry=>entry.id===id),topic=topics.find(entry=>entry.id===id);
  const review=reviews.find((_,i)=>id==='review-'+(i+1));
  const word=wordsByTerm.get(saved[card]);
  const studyWord=topic?.words[wordIndex];
  const count=grammarMode?chapterHits.length:topicHits.length;
  return <LearningPage scrollResetKey={[category,id,readingStep,wordIndex,card].join('/')} title="Thư viện">
    <View accessibilityRole="tablist" style={{flexDirection:'row',flexWrap:'wrap',gap:4,padding:4,backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:18}}>
      {categories.map(k=>{
        const selected=k===category;
        const {icon,active,accent}=categoryStyle[k];
        const tone=theme.accents[accent];
        return <Pressable key={k} accessibilityRole="tab" accessibilityState={{selected}}
          onPress={()=>{setCategory(k);open('');changeSearch('');}} style={({pressed})=>({minWidth:76,flex:1,minHeight:54,
            alignItems:'center',justifyContent:'center',gap:3,padding:3,borderRadius:13,borderWidth:1,
            borderColor:pressed?tone.ink:'transparent',backgroundColor:selected?tone.ink:tone.surface})}>
          <Ionicons accessible={false} name={selected?active:icon} size={18} color={selected?tone.surface:tone.ink}/>
          <Text style={{textAlign:'center',fontWeight:selected?'800':'600',fontSize:13,color:selected?tone.surface:tone.ink}}>{k}</Text>
        </Pressable>;
      })}
    </View>
    {category==='Tra cứu'?<ReferenceSearch theme={theme} quiet={quiet} uid={uid}/>:!id?<Arrival key={category}>
      <View style={{minHeight:48,flexDirection:'row',alignItems:'center',paddingHorizontal:13,gap:9,backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:14}}>
        <Ionicons accessible={false} name="search-outline" size={20} color={c.textSecondary}/>
        <TextInput accessibilityLabel="Tìm tài liệu" placeholder={grammarMode?'Tìm chuyên đề ngữ pháp':'Tìm chủ đề, từ hoặc nghĩa'} value={query} onChangeText={changeSearch}
          returnKeyType="search" placeholderTextColor={c.textSecondary} style={{flex:1,minWidth:0,minHeight:46,color:c.textPrimary,fontSize:16}}/>
        {!!query&&<Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm" hitSlop={4} onPress={()=>changeSearch('')}
          style={({pressed})=>({minWidth:42,minHeight:46,alignItems:'center',justifyContent:'center',opacity:pressed?0.6:1})}>
          <Ionicons accessible={false} name="close-circle" size={19} color={c.textSecondary}/>
        </Pressable>}
      </View>
      {category==='Từ vựng'&&<DeckButton theme={theme} icon="bookmarks-outline" title={'Ôn từ đã lưu ('+saved.length+')'} onPress={()=>{open('saved');turn(0);reveal(false);}} disabled={!saved.length}/>}
      {grammarMode&&!terms.length&&<PersonalGrammarReview key={uid} uid={uid} theme={theme}/>}
      <View style={{flexDirection:'row',alignItems:'baseline',justifyContent:'space-between',paddingTop:6,gap:8,flexWrap:'wrap'}}>
        <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>{terms.length?'Kết quả tìm kiếm':grammarMode?'Mục lục ngữ pháp':'Từ vựng theo chủ đề'}</Text>
        <Text style={{fontSize:13,fontWeight:'600',color:c.textSecondary}}>{grammarMode?count+' chuyên đề':count+' chủ đề · '+(query.trim()?wordHits.length:wordsByTerm.size)+' từ'}</Text>
      </View>
      {count>0?<View style={{borderRadius:18,overflow:'hidden',borderWidth:1,borderColor:c.border}}>
        {grammarMode?chapterHits.map(entry=><View key={entry.id}>
          <ReadingRow theme={theme} number={entry.number} title={entry.title} detail={entry.english} onPress={()=>open(entry.id)}/>
          {!terms.length&&reviews.map((r,i)=>r.end===entry.number&&<ReadingRow key={i} theme={theme} icon="refresh-outline" accent="mango"
            title={'Ôn tập '+(i+1)} detail={'Chuyên đề '+r.start+'–'+r.end} onPress={()=>open('review-'+(i+1))}/>)}
        </View>):topicHits.map(e=><ReadingRow key={e.id} theme={theme} accent="mint" icon={topicIcons[e.id]??'albums-outline'} title={e.title} detail={e.words.length+' từ'} onPress={()=>openWord(e.id)}/>)}
      </View>:!wordHits.length&&<Text accessibilityLiveRegion="polite" style={{color:c.textSecondary}}>Chưa tìm thấy tài liệu phù hợp.</Text>}
      {!!wordHits.length&&<View style={{borderRadius:18,overflow:'hidden',borderWidth:1,borderColor:c.border}}>
        {wordHits.slice(0,wordLimit).map(({topic:t,word:w,index})=><ReadingRow key={t.id+'/'+w.term} theme={theme} accent="mint" title={w.term}
          detail={w.meaning+' · '+t.title} onPress={()=>openWord(t.id,index)}/>)}
        {wordLimit<wordHits.length&&<DeckButton theme={theme} variant="quiet" title="Xem thêm kết quả" onPress={()=>setWordLimit(limit=>limit+20)}/>}
      </View>}
    </Arrival>:<>
      <DeckButton theme={theme} variant="quiet" align="left" icon="arrow-back" title={'Danh mục '+category.toLowerCase()} onPress={()=>open('')}/>
      {chapter&&<GrammarChapter key={id} chapter={chapter} quiet={quiet} theme={theme} onNavigate={setReadingStep}/>}
      {chapter&&<ChapterEditorialBank key={uid+chapter.id} chapter={chapter.number} uid={uid} theme={theme}/>}
      {review&&<><Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>Ôn tập chuyên đề {review.start}–{review.end}</Text>
        <PracticeSet key={id} theme={theme} questions={chapters.filter(ch=>ch.number>=review.start&&ch.number<=review.end).flatMap(ch=>[...ch.exercises,...(ch.tenses??[]).flatMap(t=>t.exercises)])}/></>}
      {topic&&studyWord&&<><Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>{topic.title}</Text>
        <StudyThenPractice key={id} theme={theme} onNavigate={active=>setReadingStep(active?'practice':'theory')} practice={<TopicPractice item={topic} theme={theme}/>}>
          <Text accessibilityLiveRegion="polite" style={{color:c.textSecondary}}>Từ {wordIndex+1}/{topic.words.length}</Text>
          <Meter theme={theme} value={(wordIndex+1)/topic.words.length}/>
          <WordCard key={studyWord.term} word={studyWord} theme={theme} quiet={quiet} saved={saved.includes(studyWord.term)}
            onBookmark={()=>void bookmark(studyWord.term)} bookmarkDisabled={!loaded||saving}/>
          <WordNavigation index={wordIndex} count={topic.words.length} theme={theme} onChange={setWordIndex}/>
        </StudyThenPractice></>}
      {id==='saved'&&<>{word?<Arrival key={card}>
        <Text style={{color:c.textSecondary}}>Thẻ {card+1}/{saved.length}</Text><Meter theme={theme} value={card/saved.length}/>
        <WordCard key={word.term} word={word} theme={theme} quiet={quiet} showMeaning={revealed}/>
        <DeckButton theme={theme} variant="primary" icon={revealed?'arrow-forward':'eye-outline'} title={revealed?'Tiếp tục ôn':'Xem nghĩa'}
          onPress={()=>{if(revealed){turn(card+1);reveal(false);}else{reveal(true);}}}/>
      </Arrival>:<Text style={{color:c.textPrimary}}>Đã ôn hết từ đã lưu.</Text>}</>}
    </>}
    {!!note&&<Text accessibilityLiveRegion="polite" style={{color:c.error}}>{note}</Text>}
  </LearningPage>;
}
