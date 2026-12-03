import {useState} from 'react';
import {Text,TextInput,View} from 'react-native';
import {DeckButton} from './StudioUI';
import type {AppTheme} from './theme';

export function LearnerProfile({name,email,currentTrack,tracks,theme,busy,save}:{
  name:string; email?:string; currentTrack:string; tracks:{code:string;title:string}[];
  theme:AppTheme; busy:boolean; save:(code:string,name?:string)=>Promise<void>;
}){
  const [draft,setDraft]=useState(name);
  const [selected,select]=useState(currentTrack);
  const c=theme.colors;
  const {grape}=theme.accents;
  const trimmed=draft.trim();
  const changed=trimmed!==name||selected!==currentTrack;
  return <View style={{gap:14}}>
    <View style={{padding:18,borderRadius:20,flexDirection:'row',alignItems:'center',gap:14,backgroundColor:grape.surface}}>
      <View style={{width:54,height:54,borderRadius:18,backgroundColor:grape.ink,alignItems:'center',justifyContent:'center'}}>
        <Text style={{color:grape.surface,fontWeight:'800',fontSize:24}}>{Array.from(name)[0]?.toUpperCase()}</Text></View>
      <View style={{flex:1}}><Text accessibilityRole="header" style={{...theme.typography.headingMd,color:grape.ink}}>{name}</Text>
        {email&&<Text selectable style={{color:grape.ink}}>{email}</Text>}</View>
    </View>
    <View style={{gap:12,padding:16,borderWidth:1,borderColor:c.border,borderRadius:20,backgroundColor:c.surface}}><Text style={{color:c.textPrimary,fontWeight:'700'}}>Tên hiển thị</Text>
      <TextInput accessibilityLabel="Tên hiển thị" value={draft} onChangeText={setDraft} editable={!busy}
        style={{minHeight:48,paddingHorizontal:14,borderRadius:12,borderColor:c.controlBorder,borderWidth:1,color:c.textPrimary,backgroundColor:c.surface}}/>
      {!trimmed&&<Text style={{color:c.error}}>Nhập tên hiển thị để lưu hồ sơ.</Text>}
    <Text style={{color:c.textPrimary,fontWeight:'700'}}>Lộ trình học</Text>
    {tracks.map(t=><DeckButton key={t.code} title={t.title} theme={theme} variant="choice" selected={selected===t.code}
      align="left" disabled={busy} onPress={()=>select(t.code)}/>)}
    <Text style={{color:c.textSecondary}}>Bạn có thể quay lại lộ trình cũ để học tiếp từ câu đã lưu.</Text>
    <DeckButton theme={theme} icon="checkmark" primary title={busy?'Đang lưu…':'Lưu thay đổi'} disabled={busy||!changed||!trimmed}
      onPress={()=>void save(selected,trimmed===name?undefined:trimmed)}/>
    </View>
  </View>;
}
