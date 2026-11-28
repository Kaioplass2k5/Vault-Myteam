import {StudyTools} from './StudyTools';
import {LessonPractice} from './LessonPractice';
import React, {useEffect, useState} from 'react';
import {AppState, Platform, Pressable, ScrollView, Text, TextInput, View, useColorScheme} from 'react-native';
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
  const theme = createTheme(useColorScheme() === 'dark' ? 'dark' : 'light');
  const c = theme.colors;
  const [session,setSession] = useState<Session|null>(null);
  const [ready,setReady] = useState(false);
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
  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordError = signup ? password.length < 6 : !password;
  useEffect(() => {
    if (!db) {setReady(true); return;}
    const {data} = db.auth.onAuthStateChange((_event,next) => {
      setSession(next); setReady(true);
    });
    const listener = Platform.OS === 'web' ? null : AppState.addEventListener('change', state => {
      if (state === 'active') db?.auth.startAutoRefresh(); else db?.auth.stopAutoRefresh();
    });
    return () => { data.subscription.unsubscribe(); listener?.remove(); };
  }, []);
  useEffect(() => {
    let current = true;
    setProfile(null); setLoadError(false);
    const client = db;
    if (userId && client) {
      async function load() {
        const [p,t] = await Promise.all([
          client!.from('profiles').select('target_track,hearts_current,xp_total,streak_current').eq('id',userId!).single(),
          client!.from('learning_tracks').select('code,title').order('code'),
        ]);
        if (p.error || t.error) throw Error();
        if (current) {setProfile(p.data); setTracks(t.data);}
      }
      load().catch(() => {if (current) setLoadError(true);});
    }
    return () => {current=false;};
  }, [userId,revision]);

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
  const initialGoal = session?.user.user_metadata.target_track;
  useEffect(() => {
    if (typeof initialGoal === 'string' && goals.some(g => g.code === initialGoal)) setGoal(initialGoal);
  },[initialGoal,userId]);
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
  const [autoAttempt,setAutoAttempt] = useState('');
  useEffect(() => {
    if (!userId) {setAutoAttempt('');return;}
    if (profile && !profile.target_track && tracks.some(t=>t.code===initialGoal) && autoAttempt!==userId) {
      setAutoAttempt(userId); void saveGoal(initialGoal);
    }
  },[userId,profile,tracks,initialGoal,autoAttempt]);

  const label = (value:string, strong=false) => <Text style={{color:c.textPrimary,...(strong?theme.typography.headingMd:theme.typography.body)}}>{value}</Text>;
  function button(title:string, action:()=>void, primary=false) {
    return <Pressable key={title} accessibilityRole="button" disabled={busy} onPress={action}
      style={({pressed})=>({minHeight:48,padding:12,justifyContent:'center',alignItems:'center',borderRadius:14,
        backgroundColor:primary?(pressed?c.primaryPressed:c.primary):c.primarySurface,opacity:busy?0.65:1})}>
      <Text style={{...theme.typography.buttonLabel,color:primary?c.textOnPrimary:c.textPrimary}}>{title}</Text></Pressable>;
  }
  function field(title:string,value:string,change:(v:string)=>void,error:string,secret=false) {
    return <View style={{gap:4}}>{label(title)}
      <TextInput accessibilityLabel={title} autoCapitalize="none" autoCorrect={false} secureTextEntry={secret}
        keyboardType={secret?'default':'email-address'} value={value} onChangeText={change}
        style={{minHeight:48,borderWidth:1,borderColor:attempt&&error?c.error:c.border,borderRadius:14,paddingHorizontal:16,color:c.textPrimary,fontSize:16}}/>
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
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{flexGrow:1,justifyContent:'center',padding:24,paddingVertical:56,backgroundColor:c.background}}>
    <StatusBar style={theme.mode==='dark'?'light':'dark'}/>
    <View style={{alignSelf:'center',width:'100%',maxWidth:460,gap:24}}>
      <Text style={{...theme.typography.headingMd,color:c.primary}}>LingoCraft AI</Text>
      <View style={{padding:24,gap:16,borderWidth:1,borderColor:c.border,borderRadius:20,backgroundColor:c.surface}}>
        {!ready ? label('Đang mở ứng dụng…') : !session ? <>
          <Text style={{...theme.typography.headingLg,color:c.textPrimary}}>{signup?'Bắt đầu học tiếng Anh':'Đăng nhập'}</Text>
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
          {label('Tiến độ của bạn',true)}
          {label(profile.xp_total+' XP   ·   '+profile.streak_current+' ngày liên tiếp   ·   '+profile.hearts_current+' tim')}
          <LessonPractice uid={userId!} hearts={profile.hearts_current} track={profile.target_track} theme={theme} onRefresh={async()=>{
            const {data,error}=await db!.from('profiles').select('target_track,hearts_current,xp_total,streak_current').eq('id',userId!).single();
            if(error) throw error;
            setProfile(data);
          }}/>
          <StudyTools key={userId} theme={theme} uid={userId!}/>
        </>}
        {message!==''&&<Text accessibilityLiveRegion="polite" style={{color:c.textSecondary}}>{message}</Text>}
        {session&&button('Đăng xuất',logout)}
      </View>
    </View>
  </ScrollView>;
}
