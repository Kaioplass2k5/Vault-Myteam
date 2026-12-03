import {StudyTools} from '../../StudyTools';
import {LearningPage,useAccount} from '../../LearningShell';

export default function FriendsScreen(){
  const a=useAccount();
  return <LearningPage title="Bạn học"><StudyTools theme={a.theme} uid={a.uid} saved={a.reminder} setSaved={a.setReminder}/></LearningPage>;
}
