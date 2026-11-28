import {useQuietStudy} from './useQuietStudy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Brand, DeckButton, StudioHero} from './StudioUI';
import {Speaking} from './Tutor';
import {StudyTools} from './StudyTools';
import {LessonPractice} from './LessonPractice';
import React, {useEffect, useRef, useState} from 'react';
import {AppState, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions, useColorScheme} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import type {Session} from '@supabase/supabase-js';
import {createTheme} from './theme';
import {db} from './supabase';

const goals = [
  {code:'a1-daily', title:'Mất gốc A1–A2 (Đời sống)'},
  {code:'toeic-b1', title:'Ôn chuẩn đầu ra TOEIC / B1'},
  {code:'office', title:'Giao tiếp công sở 10 phút/ngày'},
];
type Profile = {target_track: string | null; hearts_current:number; xp_total:number; streak_current:number};
type Track = {code:string; title:string};

export default function App() {
  const systemDark=useColorScheme()==='dark';
  const [override,setOverride]=useState<boolean|null>(null);
  const theme=createTheme((override??systemDark)?'dark':'light');
  useEffect(()=>{AsyncStorage.getItem('studio-theme').then(saved=>{if(saved==='dark'||saved==='light')setOverride(saved==='dark');}).catch(()=>{});},[]);
  function changeMode(){
    const next=theme.mode!=='dark';setOverride(next);void AsyncStorage.setItem('studio-theme',next?'dark':'light').catch(()=>{});
  }
  const wide=useWindowDimensions().width>=860;
  const [tab,setTab]=useState<'Bài học'|'Luyện nói'|'Bạn học'>('Bài học');
  const c = theme.colors;
  const [session,setSession] = useState<Session|null>(null);
  const [ready,setReady] = useState(!db);
  const sessionOwner=useRef<string|undefined>(undefined);
  const [signup,setSignup] = useState(true);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [goal,setGoal] = useState(goals[0].code);
  const [expanded,setExpanded] = useState(false);
  const [busy,setBusy] = useState(false);
  const [attempt,setAttempt] = useState(false);
  const [message,setMessage] = useState('');
  const [profile,setProfile] = useState<Profile|null>(null);
  const [tracks,setTracks] = useState<Track[]>([]);
  const [loadError,setLoadError] = useState(false);
  const [revision,reload] = useState(0);
  const userId = session?.user.id;
  const quietStudy=useQuietStudy(userId);
  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordError = signup ? password.length < 6 : !password;
  useEffect(() => {
    if (!db) return;
    const {data} = db.auth.onAuthStateChange((_event,next) => {
      if(sessionOwner.current!==next?.user.id){
        sessionOwner.current=next?.user.id;setProfile(null);setLoadError(false);setTab('Bài học');
        const preferred=next?.user.user_metadata.target_track;
        if(goals.some(g=>g.code===preferred))setGoal(preferred);
      }
      setSession(next); setReady(true);
    });
    const listener = Platform.OS === 'web' ? null : AppState.addEventListener('change', state => {
      if (state === 'active') db?.auth.startAutoRefresh(); else db?.auth.stopAutoRefresh();
    });
    return () => { data.subscription.unsubscribe(); listener?.remove(); };
  }, []);
  const initialGoal=session?.user.user_metadata.target_track;
  useEffect(() => {
    let current = true;
    const client = db;
    if (userId && client) {
      async function load() {
        const [p,t] = await Promise.all([
          client!.from('profiles').select('target_track,hearts_current,xp_total,streak_current').eq('id',userId!).single(),
          client!.from('learning_tracks').select('code,title').order('code'),
        ]);
        if (p.error || t.error) throw Error();
        let loaded=p.data;
        if(current && !loaded.target_track && t.data.some(row=>row.code===initialGoal)){
          const stored=await client!.from('profiles').update({target_track:initialGoal}).eq('id',userId!).is('target_track',null)
            .select('target_track,hearts_current,xp_total,streak_current').maybeSingle();
          if(stored.error)throw stored.error;
          if(stored.data)loaded=stored.data;
          else {const latest=await client!.from('profiles').select('target_track,hearts_current,xp_total,streak_current').eq('id',userId!).single();
            if(latest.error)throw latest.error;loaded=latest.data;}
        }
        if (current) {setLoadError(false);setProfile(loaded); setTracks(t.data);}
      }
      load().catch(() => {if (current) setLoadError(true);});
    }
    return () => {current=false;};
  }, [userId,revision,initialGoal]);

  async function submit() {
    setAttempt(true); setMessage('');
    if (emailError || passwordError || busy) return;
    if (!db) {setMessage('Chưa cấu hình kết nối Supabase. Xem mobile/README.md để chạy ứng dụng.');return;}
    setBusy(true);
    try {
      const credentials = {email:email.trim(),password};
      const result = signup ? await db.auth.signUp({...credentials,options:{data:{target_track:goal}}})
                            : await db.auth.signInWithPassword(credentials);
      if (result.error) {
        setMessage(result.error.code === 'invalid_credentials' ? 'Email hoặc mật khẩu chưa đúng.' :
          result.error.code === 'email_not_confirmed' ? 'Hãy xác nhận email trước khi đăng nhập.' : 'Không thể xác thực. Kiểm tra kết nối và thử lại.');
      } else {
        setPassword(''); setAttempt(false);
        if (!result.data.session) {setSignup(false);setMessage('Kiểm tra hộp thư, xác nhận email rồi đăng nhập để tiếp tục.');}
      }
    } catch {setMessage('Không thể kết nối. Hãy thử lại.');} finally {setBusy(false);}
  }
  async function saveGoal(code:string) {
    if (!db || !userId) return;
    setBusy(true);setMessage('');
    try {
      const result = await db.from('profiles').update({target_track:code}).eq('id',userId)
        .select('target_track,hearts_current,xp_total,streak_current').single();
      if (result.error) throw result.error;
      setProfile(result.data);
    } catch {setMessage('Chưa lưu được lộ trình. Vui lòng thử lại.');} finally {setBusy(false);}
  }
  const label = (value:string, strong=false) => <Text style={{color:c.textPrimary,...(strong?theme.typography.headingMd:theme.typography.body)}}>{value}</Text>;
  function button(title:string, action:()=>void, primary=false) {
    return <DeckButton key={title} theme={theme} title={title} onPress={action} primary={primary} disabled={busy}/>;
  }
  function field(title:string,value:string,change:(v:string)=>void,error:string,secret=false) {
    return <View style={{gap:4}}>{label(title)}
      <TextInput accessibilityLabel={title} autoCapitalize="none" autoCorrect={false} secureTextEntry={secret}
        placeholder={secret?'Mật khẩu của bạn':'ban@example.com'} placeholderTextColor={c.textSecondary}
        keyboardType={secret?'default':'email-address'} value={value} onChangeText={change}
        style={{minHeight:48,borderWidth:1,borderColor:attempt&&error?c.error:c.border,borderRadius:14,paddingHorizontal:16,backgroundColor:c.background,color:c.textPrimary,fontSize:16}}/>
      {attempt&&!!error&&<Text accessibilityLiveRegion="polite" style={{color:c.error}}>{error}</Text>}</View>;
  }
  function picker(items:Track[]) {
    return <View style={{gap:8}}>{label('Lộ trình của bạn')}
      {button((items.find(g=>g.code===goal)?.title ?? 'Chọn lộ trình') + (expanded?'  ▴':'  ▾'),()=>setExpanded(!expanded))}
      {expanded && items.map(g=>button(g.title,()=>{setGoal(g.code);setExpanded(false);}))}</View>;
  }
  async function logout() {
    if (!db) return;
    try {const {error}=await db.auth.signOut({scope:'local'});if(error) throw error;
      setMessage('');setAttempt(false);setPassword('');setSignup(false);
    } catch {setMessage('Chưa đăng xuất được. Hãy thử lại.');}
  }
  const dark=theme.mode==='dark';
  async function refresh(){
    const {data,error}=await db!.from('profiles').select('target_track,hearts_current,xp_total,streak_current').eq('id',userId!).single();
    if(error)throw error;setProfile(data);
  }
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{flexGrow:1,paddingHorizontal:wide?40:16,paddingTop:wide?30:48,paddingBottom:48,backgroundColor:c.background}}>
    <StatusBar style={dark?'light':'dark'}/>
    <View style={{width:'100%',alignSelf:'center',maxWidth:1100,gap:wide?32:16}}>
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingBottom:14,borderBottomWidth:1,borderColor:c.border}}>
        <Brand theme={theme}/><Pressable accessibilityRole="button" accessibilityLabel={dark?'Bật giao diện sáng':'Bật giao diện tối'} onPress={changeMode}
          style={{minWidth:48,minHeight:48,alignItems:'center',justifyContent:'center',borderRadius:24,backgroundColor:c.surface,borderWidth:1,borderColor:c.border}}>
          <Text style={{color:c.textPrimary,fontSize:22}}>{dark?'☀':'☾'}</Text></Pressable></View>
      <View style={{flexDirection:wide?'row':'column',gap:wide?28:16,alignItems:'stretch'}}>
        {(!session||wide)&&<View style={wide?{flex:1}:{}}><StudioHero compact={!wide}/></View>}
        <View style={{flex:wide?1.05:undefined,padding:wide?32:20,gap:16,borderWidth:1,borderBottomWidth:4,borderColor:c.border,borderRadius:28,backgroundColor:c.surface}}>
        {!ready ? label('Đang mở ứng dụng…') : !session ? <>
          <Text style={{fontSize:30,fontWeight:'900',letterSpacing:-1,color:c.textPrimary}}>{signup?'Tạo tài khoản':'Đăng nhập'}</Text>
          {field('Email',email,setEmail,emailError?'Nhập địa chỉ email hợp lệ.':'')}
          {field('Mật khẩu',password,setPassword,passwordError?(signup?'Mật khẩu cần ít nhất 6 ký tự.':'Nhập mật khẩu.'):'',true)}
          {signup&&picker(goals)}
          {button(busy?'Đang xử lý…':signup?'Bắt đầu học ngay':'Đăng nhập',submit,true)}
          {button(signup?'Đã có tài khoản? Đăng nhập':'Tạo tài khoản mới',()=>{setSignup(!signup);setAttempt(false);setMessage('');})}
        </> : loadError ? <>{label('Chưa tải được hồ sơ.')}{button('Thử lại',()=>reload(revision+1))}</>
        : !profile ? label('Đang tải tiến độ…') : !profile.target_track ? <>
          {picker(tracks)}{button('Lưu lộ trình',()=>saveGoal(goal),true)}
        </> : <>
          <Text style={{...theme.typography.headingLg,color:c.textPrimary}}>{tracks.find(t=>t.code===profile.target_track)?.title ?? 'Lộ trình học'}</Text>
          <View style={{flexDirection:'row',gap:8}}>
            {[[profile.xp_total,'XP','#ECDFC2'],[profile.streak_current,'Ngày liên tiếp','#E6DBFF'],[profile.hearts_current,'Tim','#FADAD9']].map(([v,name,color])=><View key={name} style={{flex:1,padding:10,gap:4,borderRadius:15,backgroundColor:String(color)}}>
              <Text style={{fontWeight:'900',fontSize:22,color:'#352D40'}}>{v}</Text><Text style={{color:'#51465D',fontWeight:'600',fontSize:12}}>{name}</Text></View>)}
          </View>
          <View style={{flexDirection:'row',gap:4,padding:4,borderRadius:16,backgroundColor:c.background}}>
            {(['Bài học','Luyện nói','Bạn học'] as const).map(t=><Pressable accessibilityRole="tab" accessibilityState={{selected:tab===t}} key={t} onPress={()=>setTab(t)} style={{flex:1,minHeight:48,alignItems:'center',justifyContent:'center',backgroundColor:tab===t?c.primary:'transparent',borderRadius:12}}>
              <Text style={{fontWeight:'700',color:tab===t?c.textOnPrimary:c.textSecondary}}>{t}</Text></Pressable>)}
          </View>
          {tab==='Bài học'&&<LessonPractice quiet={quietStudy.quiet} onQuiet={()=>quietStudy.toggle(!quietStudy.quiet)} uid={userId!} hearts={profile.hearts_current} track={profile.target_track} theme={theme} onRefresh={refresh}/>}
          {tab==='Luyện nói'&&<Speaking quiet={quietStudy.quiet} onQuiet={enabled=>{quietStudy.toggle(enabled);if(enabled)setTab('Bài học');}} onRefresh={refresh} track={profile.target_track} theme={theme} uid={userId!}/>}
          <StudyTools key={userId} visible={tab==='Bạn học'} theme={theme} uid={userId!}/>

        </>}
        {message!==''&&<Text accessibilityLiveRegion="polite" style={{color:c.textSecondary}}>{message}</Text>}
        {session&&button('Đăng xuất',logout)}
      </View>
      </View>
    </View>
  </ScrollView>;
}
