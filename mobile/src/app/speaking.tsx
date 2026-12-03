import {useRouter} from 'expo-router';
import {Speaking} from '../../Tutor';
import {LearningPage,useAccount} from '../../LearningShell';

export default function SpeakingScreen(){
  const a=useAccount(),router=useRouter();
  return <LearningPage title="Luyện nói"><Speaking quiet={a.quiet} onQuiet={enabled=>{a.toggleQuiet(enabled);if(enabled)router.navigate('/');}}
    onRefresh={a.refresh} track={a.track} uid={a.uid} theme={a.theme}/></LearningPage>;
}
