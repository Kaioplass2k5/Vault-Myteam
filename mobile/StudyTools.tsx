import {useEffect,useState} from 'react';
import {Platform,Text,TextInput,View} from 'react-native';
import {Action} from './Tutor';
import type {AppTheme} from './theme';
import {db} from './supabase';

type Friend={member:string;label:string;state:'active'|'self'|'sent'|'incoming';invite:string|null;weekly_xp:number|null};
export function StudyTools({uid,theme,visible}:{uid:string;theme:AppTheme;visible:boolean}){
 const open=visible;
 const [code,setCode]=useState(''),[board,setBoard]=useState<Friend[]>([]);
 const [time,setTime]=useState('20:00'),[saved,setSaved]=useState(''),[note,setNote]=useState(''),[busy,setBusy]=useState(false);
 const c=theme.colors;
 async function fetchBoard(){const {data,error}=await db!.rpc('friend_board');if(error)throw error;setBoard(data);}
 useEffect(()=>{let live=true;
   db!.from('profiles').select('reminder_time').eq('id',uid).single().then(({data})=>{
     if(live&&data?.reminder_time){setSaved(data.reminder_time.slice(0,5));setTime(data.reminder_time.slice(0,5));}
   });return ()=>{live=false;};
 },[uid]);
 useEffect(()=>{if(!open)return; let live=true;
   Promise.all([db!.rpc('friend_board'),db!.from('profiles').select('reminder_time').eq('id',uid).single()]).then(([b,p])=>{
     if(!live)return;
     if(b.error||p.error){setNote('Chưa tải được thông tin.');return;}
     setBoard(b.data);setTime(p.data.reminder_time?.slice(0,5)||'20:00');setSaved(p.data.reminder_time?.slice(0,5)||'');
   });return ()=>{live=false;};
 },[open,uid]);
 useEffect(()=>{
   if(Platform.OS!=='web'||!saved||typeof Notification==='undefined')return;
   const timer=setInterval(()=>{const n=new Date(), hhmm=n.toTimeString().slice(0,5), key='reminded:'+uid;
     if(hhmm===saved && localStorage.getItem(key)!==n.toDateString() && Notification.permission==='granted'){
       new Notification('LingoCraft AI',{body:'Đến giờ luyện tiếng Anh của bạn.'});localStorage.setItem(key,n.toDateString());
     }
   },15000);return ()=>clearInterval(timer);
 },[uid,saved]);
 async function change(fn:()=>Promise<void>){setBusy(true);setNote('');try{await fn();}catch{setNote('Chưa lưu được. Kiểm tra quyền, mã bạn học hoặc kết nối rồi thử lại.');}finally{setBusy(false);}}
 async function reminder(value:string){
   if(value&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)){setNote('Nhập giờ theo dạng HH:MM.');return;}
   if(Platform.OS==='web'){
     if(value&&(typeof Notification==='undefined'||await Notification.requestPermission()!=='granted')){setNote('Trình duyệt chưa cho phép thông báo.');return;}
   }else{
     const N=await import('expo-notifications');
     const identifier='lingocraft-daily-'+uid;
     if(value){
       if(Platform.OS==='android')await N.setNotificationChannelAsync('daily',{name:'Nhắc học',importance:N.AndroidImportance.DEFAULT});
       if(!(await N.requestPermissionsAsync()).granted){setNote('Thiết bị chưa cho phép thông báo.');return;}
       const [hour,minute]=value.split(':').map(Number);
       await N.scheduleNotificationAsync({identifier,content:{title:'LingoCraft AI',body:'Đến giờ luyện tiếng Anh của bạn.'},trigger:{type:N.SchedulableTriggerInputTypes.DAILY,hour,minute,channelId:'daily'}});
     }else{await N.cancelScheduledNotificationAsync(identifier);}
   }
   const {error}=await db!.from('profiles').update({reminder_time:value||null}).eq('id',uid);if(error)throw error;
   setSaved(value);setNote(value?'Đã lưu giờ nhắc học.':'Đã tắt nhắc học.');
 }
 const action=(title:string,fn:()=>void)=><Action key={title} title={title} theme={theme} run={fn} disabled={busy}/>;
 const label=(s:string)=><Text style={{color:c.textPrimary,...theme.typography.body}}>{s}</Text>;
 const input=(name:string,value:string,set:(v:string)=>void)=><TextInput accessibilityLabel={name} placeholder={name} placeholderTextColor={c.textSecondary} autoCapitalize="none" value={value} onChangeText={set}
   style={{color:c.textPrimary,borderColor:c.border,borderWidth:1,padding:12,minHeight:48,borderRadius:14}}/>;
 if (!visible)return null;
 return <View style={{gap:12}}>
   {open&&<>
     <Text style={{...theme.typography.headingMd,color:c.textPrimary}}>Bảng XP tuần của nhóm</Text>
     {board.filter(b=>b.state==='active'||b.state==='self').map((b,i)=><View key={b.member} style={{flexDirection:'row',gap:12,alignItems:'center',backgroundColor:c.primarySurface,padding:14,borderRadius:16}}>
       <Text style={{fontWeight:'900',color:c.primary,fontSize:20}}>{i+1}</Text><Text style={{flex:1,fontWeight:'700',color:c.textPrimary}}>{b.state==='self'?'Bạn':b.label}</Text><Text style={{color:c.textSecondary}}>{b.weekly_xp} XP</Text></View>)}
     <Text selectable style={{color:c.textSecondary}}>Mã của bạn: {uid}</Text>
     {input('Mã bạn học',code,setCode)}
     {action('Gửi lời mời',()=>change(async()=>{const {error}=await db!.rpc('invite_friend',{friend:code.trim()});if(error)throw error;setCode('');await fetchBoard();setNote('Đã xử lý lời mời.');}))}
     {board.filter(b=>b.state==='incoming'||b.state==='sent').map(b=><View key={b.member}>{label((b.state==='sent'?'Đã gửi đến ':'Lời mời từ ')+b.label)}
       {b.state==='incoming'&&[true,false].map(accept=>action(accept?'Chấp nhận':'Từ chối',()=>change(async()=>{
         const {error}=await db!.rpc('answer_invite',{invite:b.invite,accept});if(error)throw error;await fetchBoard();})))}</View>)}
     <View style={{height:1,marginVertical:6,backgroundColor:c.border}}/><Text style={{...theme.typography.headingMd,color:c.textPrimary}}>Giờ nhắc học trên thiết bị</Text>{input('HH:MM',time,setTime)}
     {Platform.OS==='web'&&label('Trên web, giữ trang học mở để nhận thông báo.')}
     {action('Lưu giờ nhắc',()=>change(()=>reminder(time)))}
     {!!saved&&action('Tắt nhắc học',()=>change(()=>reminder('')))}
     {!!note&&label(note)}
   </>}
 </View>;
}
