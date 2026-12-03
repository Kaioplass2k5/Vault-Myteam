import {useEffect,useState} from 'react';
import {Text,View} from 'react-native';
import * as Speech from 'expo-speech';
import chapters from './grammarChapters.json';
import {grammar,sounds} from './libraryContent';
import {GrammarCard,PracticeSet,ReadingRow,SoundPractice,StudyThenPractice,TheorySection} from './LibraryPractice';
import {Arrival,DeckButton} from './StudioUI';
import type {AppTheme} from './theme';
import {GrammarWriting} from './GrammarTutor';
import writingTasks from './chapterWriting.json';

export function GrammarChapter({chapter,theme,quiet,onNavigate}:{chapter:typeof chapters[number];theme:AppTheme;quiet:boolean;onNavigate:(step:string)=>void}){
  const [detail,setDetail]=useState('');
  function open(step:string){setDetail(step);onNavigate(step);}
  function changeMode(active:boolean){onNavigate(detail+'/'+(active?'practice':'theory'));}
  const [writing,showWriting]=useState(false);
  const task=writingTasks[chapter.id as keyof typeof writingTasks];
  const lessons=grammar.filter(lesson=>chapter.lessons.includes(lesson.id));
  const lesson=lessons.find(item=>item.id===detail);
  const soundLessons=chapter.number===1?sounds:[];
  const sound=soundLessons.find(item=>item.id===detail);
  const c=theme.colors;
  useEffect(()=>()=>{void Speech.stop();},[detail,quiet]);
  const tense=chapter.tenses?.find(item=>item.english===detail);
  if(tense)return <View style={{gap:12}}>
    <DeckButton theme={theme} variant="quiet" icon="arrow-back" align="left" title="Thì động từ" onPress={()=>open('')}/>
    <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>{tense.title}</Text>
    <Text style={{color:c.textSecondary}}>{tense.english}</Text>
    <StudyThenPractice theme={theme} onNavigate={changeMode} practice={<PracticeSet questions={tense.exercises} theme={theme}
      transfer={<GrammarWriting theme={theme} lesson={tense.english} task={'Viết một câu tiếng Anh về trải nghiệm hoặc tình huống tự chọn dùng '+tense.title+'.'} model={tense.example} check={tense.usage}/>}/>}>
      <TheorySection title="Khi nào dùng?" body={tense.usage} theme={theme}/>
      <TheorySection title="Công thức" body={['Khẳng định  ·  '+tense.positive,'Phủ định  ·  '+tense.negative,'Nghi vấn  ·  '+tense.question].join('\n')} theme={theme}/>
      <TheorySection title="Ví dụ" body={tense.example} theme={theme}/>
      <TheorySection title="Phân biệt khi dùng" body={tense.note} theme={theme}/>
    </StudyThenPractice>
  </View>;
  if(lesson||sound)return <View style={{gap:12}}>
    <DeckButton theme={theme} variant="quiet" icon="arrow-back" align="left" title={'Chuyên đề '+chapter.number+' · '+chapter.title} onPress={()=>open('')}/>
    {lesson&&<GrammarCard item={lesson} theme={theme} onNavigate={changeMode}/>}
    {sound&&<>
      <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>{sound.title}</Text>
      <StudyThenPractice theme={theme} onNavigate={changeMode} practice={quiet?<Text style={{color:c.textSecondary}}>Chế độ học im lặng đang bật.</Text>:<SoundPractice item={sound} theme={theme}/>}>
        <TheorySection title="Đặc điểm âm" body={sound.guide} theme={theme}/>
        <TheorySection title="Cách tạo âm" body={sound.technique} theme={theme}/>
        <TheorySection title="Phân tích từ mẫu" body={sound.analysis} theme={theme}/>
        {!quiet&&<View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{sound.samples.map(word=><DeckButton key={word} title={word} icon="volume-medium-outline" theme={theme} onPress={()=>void Speech.stop().then(()=>Speech.speak(word,{language:'en-US',rate:0.82}))}/>)}</View>}
        <TheorySection title="Điểm cần nhớ" body={sound.pitfall} theme={theme}/>
      </StudyThenPractice>
    </>}
  </View>;
  return <Arrival>
    <View style={{backgroundColor:theme.accents.grape.surface,padding:20,gap:6,borderRadius:18}}>
      <Text style={{color:theme.accents.grape.ink,fontSize:13,fontWeight:'800'}}>Chuyên đề {String(chapter.number).padStart(2,'0')}</Text>
      <Text accessibilityRole="header" style={{...theme.typography.headingLg,color:c.textPrimary}}>{chapter.title}</Text>
      <Text style={{color:theme.accents.grape.ink}}>{chapter.english}</Text>
    </View>
    <DeckButton theme={theme} icon="pencil-outline" title={writing?'Đóng bài viết':'Tập viết với trợ giảng AI'} onPress={()=>showWriting(!writing)}/>
    {writing&&<GrammarWriting theme={theme} lesson={chapter.id} {...task}/>}
    <StudyThenPractice theme={theme} onNavigate={changeMode} practice={<PracticeSet theme={theme} questions={[...chapter.exercises,...(chapter.tenses??[]).flatMap(item=>item.exercises)]}/>}>
      {chapter.tenses&&<>
        <Text style={{color:c.textSecondary}}>S = chủ ngữ · V = nguyên mẫu · V2 = quá khứ đơn · V3 = quá khứ phân từ · V-ing = động từ thêm -ing.</Text>
        {['Hiện tại','Quá khứ','Tương lai'].map(group=><View key={group} style={{gap:8}}>
          <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>{group}</Text>
          <View style={{borderRadius:14,borderWidth:1,borderColor:c.border,overflow:'hidden'}}>
            {chapter.tenses.filter(item=>item.group===group).map(item=><ReadingRow key={item.english} icon="time-outline" theme={theme} title={item.title} detail={item.english} onPress={()=>open(item.english)}/>)}
          </View>
        </View>)}
      </>}
      {chapter.sections.map(section=><TheorySection key={section.heading} title={section.heading} body={section.body} theme={theme}/>)}
      {chapter.tenses&&<Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>Luyện sâu và mở rộng</Text>}
      {(soundLessons.length>0||lessons.length>0)&&<View style={{borderRadius:14,borderWidth:1,borderColor:c.border,overflow:'hidden'}}>
        {[...soundLessons,...lessons].map(item=><ReadingRow key={item.id} icon={soundLessons.some(s=>s.id===item.id)?'headset-outline':'reader-outline'} theme={theme} title={item.title} onPress={()=>open(item.id)}/>)}
      </View>}
    </StudyThenPractice>
  </Arrival>;
}
