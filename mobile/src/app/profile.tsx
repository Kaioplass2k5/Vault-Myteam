import {Text} from 'react-native';
import {LearnerProfile} from '../../LearnerProfile';
import {LearningPage,useAccount} from '../../LearningShell';
import {DeckButton} from '../../StudioUI';

export default function ProfileScreen(){
  const a=useAccount();
  return <LearningPage title="Hồ sơ">
    <LearnerProfile name={a.name} email={a.email} currentTrack={a.track} tracks={a.tracks} theme={a.theme} busy={a.busy} save={a.save}/>
    {!!a.message&&<Text accessibilityLiveRegion="polite" style={{color:a.theme.colors.textSecondary}}>{a.message}</Text>}
    <DeckButton theme={a.theme} variant="danger" icon="log-out-outline" title="Đăng xuất" onPress={a.logout} disabled={a.busy}/>
  </LearningPage>;
}
