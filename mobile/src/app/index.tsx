import {useState} from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import {Text,View} from 'react-native';
import {LearningPage,useAccount} from '../../LearningShell';
import {LessonPractice} from '../../LessonPractice';
import {useRouter} from 'expo-router';
import {DeckButton} from '../../StudioUI';

export default function LessonsScreen(){
  const a=useAccount();
  const router=useRouter();
  const {accents}=a.theme;
  const [page,setPage]=useState('path');
  const stats=[
    {label:'XP',value:a.xp,icon:'flash',tone:accents.sky},
    {label:'Chuỗi ngày',value:a.streak,icon:'flame',tone:accents.melon},
    {label:'Tim',value:a.hearts,icon:'heart',tone:accents.rose},
  ] as const;
  return <LearningPage title={page==='path'?(a.tracks.find(t=>t.code===a.track)?.title??'Bài học'):'Bài học'} scrollResetKey={a.track+page}>
    {page==='path'&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
      {stats.map(({label,value,icon,tone})=><View key={label} accessible accessibilityLabel={`${value} ${label}`}
        style={{flexGrow:1,flexBasis:88,flexDirection:'row',alignItems:'center',gap:7,paddingHorizontal:10,paddingVertical:10,
          backgroundColor:tone.surface,borderRadius:14}}>
        <Ionicons name={icon} size={19} color={tone.ink} accessible={false}/>
        <View style={{flexShrink:1}}><Text style={{fontWeight:'800',fontSize:18,color:tone.ink}}>{value}</Text>
          <Text style={{fontSize:12,color:tone.ink}}>{label}</Text></View>
      </View>)}
    </View>}
    {page==='path'&&a.track==='toeic-b1'&&<View style={{padding:16,gap:10,borderRadius:18,backgroundColor:accents.grape.surface}}>
      <Text accessibilityRole="header" style={{...a.theme.typography.headingMd,color:accents.grape.ink}}>Phòng thi Listening &amp; Reading</Text>
      <Text style={{...a.theme.typography.body,color:a.theme.colors.textPrimary}}>Chọn một trong 6 đề để luyện từng Part hoặc thi thử đủ 200 câu.</Text>
      <DeckButton theme={a.theme} title="Mở phòng luyện thi TOEIC" icon="headset-outline" onPress={()=>router.push('/toeic')}/>
    </View>}
    <LessonPractice key={a.track} theme={a.theme} track={a.track} uid={a.uid} hearts={a.hearts} quiet={a.quiet} onQuiet={()=>a.toggleQuiet(!a.quiet)} onRefresh={a.refresh} onNavigate={setPage}/>
  </LearningPage>;
}
