import {LearningShell} from './LearningShell';
import {useQuietStudy} from './useQuietStudy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Arrival,Brand, DeckButton, StudioHero} from './StudioUI';
import Ionicons from '@expo/vector-icons/Ionicons';
import {SafeAreaView} from 'react-native-safe-area-context';
import React, {useEffect, useRef, useState} from 'react';
import {AppState, Linking, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions, useColorScheme} from 'react-native';
import {finishGoogle, inExpoGo, startGoogle, type PairingInfo} from './googleAuth';
import {StatusBar} from 'expo-status-bar';
import type {Session} from '@supabase/supabase-js';
import {createTheme} from './theme';
import {db} from './supabase';

const goals = [
  {code:'a1-daily', title:'Mất gốc A1–A2 (Đời sống)'},
  {code:'toeic-b1', title:'Ôn chuẩn đầu ra TOEIC / B1'},
  {code:'office', title:'Giao tiếp công sở 10 phút/ngày'},
];
const profileFields='display_name,target_track,hearts_current,xp_total,streak_current,reminder_time';
type Profile = {reminder_time:string|null; display_name:string|null; target_track: string | null; hearts_current:number; xp_total:number; streak_current:number};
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
  const c = theme.colors;
  const [session,setSession] = useState<Session|null>(null);
  const [ready,setReady] = useState(!db);
  const sessionOwner=useRef<string|undefined>(undefined);
  const [signup,setSignup] = useState(true);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [showPassword,setShowPassword] = useState(false);
  const [focusedField,setFocusedField]=useState('');
  const [googleBusy,setGoogleBusy] = useState(false);
  const [pairing,setPairing]=useState<PairingInfo|null>(null);
  const googleAttempt=useRef<AbortController|null>(null);
  useEffect(()=>()=>googleAttempt.current?.abort(),[]);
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
  const emailError = email.trim().includes('.@') ? 'Xóa dấu chấm ngay trước @ trong địa chỉ email.'
    : /^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.trim()) ? '' : 'Nhập địa chỉ email hợp lệ.';
  const passwordError = signup ? password.length < 6 : !password;
  useEffect(() => {
    const finish = (url:string) => finishGoogle(url).catch(() => setMessage('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.'));
    if (Platform.OS === 'web') {void finish(window.location.href);return;}
    void Linking.getInitialURL().then(url => {if (url) return finish(url);}).catch(() => {});
    const listener = Linking.addEventListener('url', ({url}) => {void finish(url);});
    return () => listener.remove();
  }, []);

  async function googleLogin(viaComputer=false) {
    if (busy || googleBusy) return;
    setGoogleBusy(true);setMessage('');setAttempt(false);
    const controller=new AbortController();googleAttempt.current=controller;
    try {await startGoogle(controller.signal,setPairing,viaComputer);}
    catch (error) {if(!controller.signal.aborted)setMessage(error instanceof Error ? error.message : 'Chưa thể kết nối với Google.');}
    finally {setGoogleBusy(false);setPairing(null);googleAttempt.current=null;}
  }
  useEffect(() => {
    if (!db) return;
    const {data} = db.auth.onAuthStateChange((_event,next) => {
      if(sessionOwner.current!==next?.user.id){
        sessionOwner.current=next?.user.id;setProfile(null);setLoadError(false);
        const preferred=next?.user.user_metadata.target_track;
        setGoal(goals.some(g=>g.code===preferred)?preferred:goals[0].code);
        setExpanded(false);setMessage('');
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
          client!.from('profiles').select(profileFields).eq('id',userId!).single(),
          client!.from('learning_tracks').select('code,title').order('code'),
        ]);
        if (p.error || t.error) throw Error();
        let loaded=p.data;
        if(current && !loaded.target_track && t.data.some(row=>row.code===initialGoal)){
          const stored=await client!.from('profiles').update({target_track:initialGoal}).eq('id',userId!).is('target_track',null)
            .select(profileFields).maybeSingle();
          if(stored.error)throw stored.error;
          if(stored.data)loaded=stored.data;
          else {const latest=await client!.from('profiles').select(profileFields).eq('id',userId!).single();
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
    if (emailError || passwordError || busy || googleBusy) return;
    if (!db) {setMessage('Chưa cấu hình kết nối Supabase. Xem mobile/README.md để chạy ứng dụng.');return;}
    setBusy(true);
    try {
      const credentials = {email:email.trim(),password};
      const result = signup ? await db.auth.signUp({...credentials,options:{data:{target_track:goal}}})
                            : await db.auth.signInWithPassword(credentials);
      if (result.error) {
        const messages: Record<string,string> = {
          invalid_credentials: 'Email hoặc mật khẩu chưa đúng.',
          email_not_confirmed: 'Hãy mở thư xác nhận rồi đăng nhập lại.',
          email_address_invalid: 'Địa chỉ email chưa hợp lệ. Hãy kiểm tra lại.',
          weak_password: 'Mật khẩu quá yếu. Hãy chọn mật khẩu dài và khó đoán hơn.',
          over_email_send_rate_limit: 'Đã gửi quá nhiều yêu cầu email. Hãy kiểm tra hộp thư và thử lại sau.',
          user_already_exists: 'Email này đã có tài khoản. Hãy chọn Đăng nhập.',
        };
        setMessage(messages[result.error.code ?? ''] ?? (result.error.status === 429
          ? 'Bạn đã thử quá nhiều lần. Hãy đợi một lát rồi thử lại.'
          : `Chưa thể xác thực (${result.error.code || result.error.status || 'lỗi kết nối'}). Hãy thử lại.`));
      } else {
        setPassword(''); setAttempt(false);
        if (!result.data.session) {setSignup(false);setMessage('Kiểm tra hộp thư, xác nhận email rồi đăng nhập để tiếp tục.');}
      }
    } catch {setMessage('Không thể kết nối. Hãy thử lại.');} finally {setBusy(false);}
  }
  async function saveGoal(code:string,name?:string) {
    if (!db || !userId) return;
    setBusy(true);setMessage('');
    try {
      const result = await db.from('profiles').update({target_track:code,...(name===undefined?{}:{display_name:name})}).eq('id',userId)
        .select(profileFields).single();
      if (result.error) throw result.error;
      if(sessionOwner.current!==userId)return;
      setProfile(result.data);
      if(profile?.target_track)setMessage('Đã lưu hồ sơ.');
    } catch {if(sessionOwner.current===userId)setMessage('Chưa lưu được thay đổi. Vui lòng thử lại.');} finally {setBusy(false);}
  }
  const label = (value:string, strong=false) => <Text style={{color:c.textPrimary,...(strong?theme.typography.headingMd:theme.typography.body)}}>{value}</Text>;
  function button(title:string, action:()=>void, primary=false) {
    return <DeckButton key={title} theme={theme} title={title} onPress={action} primary={primary} disabled={busy||googleBusy}/>;
  }
  function field(title:string,value:string,change:(v:string)=>void,error:string,secret=false) {
    return <View style={{gap:6}}><Text style={{...theme.typography.caption,color:c.textPrimary,fontWeight:'700'}}>{title}</Text>
      <View style={{flexDirection:'row',alignItems:'center',paddingLeft:14,borderWidth:1,borderColor:attempt&&error?c.error:focusedField===title?c.primary:c.controlBorder,borderRadius:12,backgroundColor:c.surface}}>
      <Ionicons name={secret?'lock-closed-outline':'mail-outline'} size={18} color={focusedField===title?c.primary:c.textSecondary} accessible={false}/>
      <TextInput accessibilityLabel={title} editable={!busy&&!googleBusy} autoCapitalize="none" autoCorrect={false} secureTextEntry={secret&&!showPassword}
        onFocus={()=>setFocusedField(title)} onBlur={()=>setFocusedField('')}
        autoComplete={secret?(signup?'new-password':'current-password'):'email'}
        placeholder={secret?'Mật khẩu của bạn':'ban@example.com'} placeholderTextColor={c.textSecondary}
        keyboardType={secret?'default':'email-address'} value={value} onChangeText={text=>{change(text);setMessage('');}}
        style={{minHeight:50,flex:1,minWidth:0,paddingHorizontal:14,color:c.textPrimary,fontSize:16}}/>
      {secret&&<Pressable accessibilityRole="button" accessibilityLabel={showPassword?'Ẩn mật khẩu':'Hiện mật khẩu'} onPress={()=>setShowPassword(!showPassword)}
        style={({pressed})=>({minHeight:48,minWidth:48,alignItems:'center',justifyContent:'center',opacity:pressed?0.65:1})}><Ionicons name={showPassword?'eye-off-outline':'eye-outline'} size={20} color={c.textSecondary}/></Pressable>}
      </View>
      {secret&&signup&&!(attempt&&error)&&<Text style={{color:c.textSecondary}}>Ít nhất 6 ký tự</Text>}
      {attempt&&!!error&&<Text accessibilityLiveRegion="polite" style={{color:c.error}}>{error}</Text>}</View>;
  }
  function picker(items:Track[]) {
    return <View style={{gap:6}}><Text style={{...theme.typography.caption,color:c.textPrimary,fontWeight:'700'}}>Lộ trình của bạn</Text>
      <Pressable accessibilityRole="button" accessibilityState={{expanded,disabled:busy||googleBusy}} disabled={busy||googleBusy} onPress={()=>setExpanded(!expanded)}
        style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:14,paddingVertical:12,minHeight:50,borderWidth:1,borderColor:expanded?c.primary:c.controlBorder,borderRadius:12,backgroundColor:pressed?c.primarySurface:c.surface})}>
        <Ionicons accessible={false} name="map-outline" size={18} color={c.textSecondary}/><Text style={{...theme.typography.body,flex:1,color:c.textPrimary}}>{items.find(g=>g.code===goal)?.title??'Chọn lộ trình'}</Text>
        <Ionicons accessible={false} name={expanded?'chevron-up':'chevron-down'} size={18} color={c.textSecondary}/></Pressable>
      {expanded&&<Arrival>{items.map(g=><DeckButton key={g.code} theme={theme} title={g.title} variant="choice" selected={goal===g.code} align="left" disabled={busy||googleBusy} onPress={()=>{setGoal(g.code);setExpanded(false);}}/>)}</Arrival>}</View>;
  }
  async function logout() {
    if (!db) return;
    try {const {error}=await db.auth.signOut({scope:'local'});if(error) throw error;
      setMessage('');setAttempt(false);setPassword('');setSignup(false);
    } catch {setMessage('Chưa đăng xuất được. Hãy thử lại.');}
  }
  const dark=theme.mode==='dark';
  async function refresh(){
    const {data,error}=await db!.from('profiles').select('hearts_current,xp_total,streak_current').eq('id',userId!).single();
    if(error)throw error;
    if(sessionOwner.current===userId)setProfile(p=>p?{...p,...data}:p);
  }
  const modeButton=<Pressable accessibilityRole="button" accessibilityLabel={dark?'Bật giao diện sáng':'Bật giao diện tối'} onPress={changeMode}
          style={({pressed})=>({minWidth:48,minHeight:48,alignItems:'center',justifyContent:'center',borderRadius:24,backgroundColor:pressed?c.primarySurface:c.surfaceMuted})}>
          <Ionicons name={dark?'sunny-outline':'moon-outline'} color={c.textPrimary} size={20}/></Pressable>;
  if(session&&profile?.target_track&&userId&&!loadError){
    const name=profile.display_name?.trim()||(typeof session.user.user_metadata.full_name==='string'&&session.user.user_metadata.full_name.trim())||session.user.email?.split('@')[0]||'Người học';
    return <><StatusBar style={dark?'light':'dark'}/><LearningShell key={userId} modeButton={modeButton} account={{
      theme,uid:userId,name,email:session.user.email,track:profile.target_track,tracks,xp:profile.xp_total,streak:profile.streak_current,
      hearts:profile.hearts_current,quiet:quietStudy.quiet,toggleQuiet:quietStudy.toggle,busy,message,refresh,save:saveGoal,logout,
      reminder:profile.reminder_time?.slice(0,5)??'',setReminder:value=>{if(sessionOwner.current===userId)setProfile(p=>p?{...p,reminder_time:value}:p);},
    }}/></>;
  }
  return <SafeAreaView style={{flex:1,backgroundColor:c.background}}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{flexGrow:1,paddingHorizontal:wide?40:16,paddingTop:wide?24:8,paddingBottom:40,backgroundColor:c.background}}>
    <StatusBar style={dark?'light':'dark'}/>
    <View style={{width:'100%',alignSelf:'center',maxWidth:1100,gap:wide?32:16}}>
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingBottom:14,borderBottomWidth:1,borderColor:c.border}}>
        <Brand theme={theme}/>{modeButton}</View>
      <View style={{flexDirection:wide?'row':'column',gap:wide?28:16,alignItems:'stretch'}}>
        {(!session||wide)&&<View style={wide?{flex:1}:{}}><StudioHero theme={theme} compact={!wide}/></View>}
        <View style={{flex:wide?1.05:undefined,padding:wide?32:18,gap:16,borderWidth:1,borderColor:c.border,borderRadius:24,backgroundColor:c.surface}}>
        {!ready ? label('Đang mở ứng dụng…') : !session ? <>
          <View accessibilityRole="tablist" style={{flexDirection:'row',padding:4,borderRadius:15,backgroundColor:c.surfaceMuted}}>
            {[true,false].map(register=><Pressable key={String(register)} accessibilityRole="tab" accessibilityState={{selected:signup===register}} disabled={busy||googleBusy}
              onPress={()=>{if(register!==signup){setSignup(register);setPassword('');setShowPassword(false);setAttempt(false);setMessage('');}}}
              style={({pressed})=>({flex:1,minHeight:48,alignItems:'center',justifyContent:'center',borderRadius:11,borderWidth:1,borderColor:signup===register?c.border:'transparent',backgroundColor:signup===register?c.surface:pressed?c.primarySurface:'transparent'})}>
              <Text style={{fontWeight:'700',color:signup===register?c.textPrimary:c.textSecondary}}>{register?'Đăng ký':'Đăng nhập'}</Text></Pressable>)}
          </View>
          <Text accessibilityRole="header" style={{fontSize:28,fontWeight:'800',letterSpacing:-0.8,color:c.textPrimary}}>{signup?'Tạo tài khoản học':'Chào bạn trở lại'}</Text>
          <DeckButton theme={theme} icon="logo-google" title={pairing?'Đang chờ máy tính…':googleBusy?'Đang mở Google…':'Tiếp tục với Google'} onPress={()=>googleLogin()} disabled={busy||googleBusy}/>
          {inExpoGo&&__DEV__&&!googleBusy&&<Pressable accessibilityRole="button" disabled={busy} onPress={()=>googleLogin(true)} style={{minHeight:44,alignItems:'center',justifyContent:'center'}}>
            <Text style={{color:c.textSecondary}}>Dùng mã ghép nối với máy tính</Text>
          </Pressable>}
          {pairing&&<View style={{gap:8,padding:14,backgroundColor:c.primarySurface,borderRadius:14}}>
            <Text selectable style={{color:c.textPrimary}}>Trên máy tính đang chạy Expo, mở {pairing.desktop} rồi nhập mã dưới đây.</Text>
            <Text selectable accessibilityLiveRegion="polite" style={{color:c.textPrimary,fontSize:28,fontWeight:'800',letterSpacing:3}}>{pairing.pin}</Text>
            <Text style={{color:c.textSecondary}}>Mã có hiệu lực 5 phút. Chọn tài khoản Google trên máy tính rồi quay lại ứng dụng.</Text>
            <DeckButton theme={theme} title="Hủy ghép nối" onPress={()=>googleAttempt.current?.abort()}/>
          </View>}
          <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
            <View style={{height:1,flex:1,backgroundColor:c.border}}/><Text style={{color:c.textSecondary}}>hoặc dùng email</Text><View style={{height:1,flex:1,backgroundColor:c.border}}/>
          </View>
          {field('Email',email,setEmail,emailError)}
          {field('Mật khẩu',password,setPassword,passwordError?(signup?'Mật khẩu cần ít nhất 6 ký tự.':'Nhập mật khẩu.'):'',true)}
          {signup&&picker(goals)}
          {button(busy?'Đang xử lý…':signup?'Tạo tài khoản':'Đăng nhập bằng email',submit,true)}
        </> : loadError ? <>{label('Chưa tải được hồ sơ.')}{button('Thử lại',()=>reload(revision+1))}</>
        : !profile ? label('Đang tải tiến độ…') : <>
          {picker(tracks)}{button('Lưu lộ trình',()=>saveGoal(goal),true)}
        </>}
        {message!==''&&<Text accessibilityLiveRegion="polite" style={{color:c.textSecondary}}>{message}</Text>}
        {session&&button('Đăng xuất',logout)}
      </View>
      </View>
    </View>
  </ScrollView></SafeAreaView>;
}
