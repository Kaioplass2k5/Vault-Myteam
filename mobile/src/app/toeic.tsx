import {Redirect} from 'expo-router';
import {useAccount} from '../../LearningShell';
import ToeicHub from '../../toeic/ToeicHub';

export default function ToeicScreen(){
  const {track,uid}=useAccount();
  return track==='toeic-b1'?<ToeicHub key={uid}/>:<Redirect href="/"/>;
}
