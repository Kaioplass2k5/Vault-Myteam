import {useEffect,useState} from 'react';
import {Platform,Text,TextInput,View} from 'react-native';
import {DeckButton} from './StudioUI';
import Ionicons from '@expo/vector-icons/Ionicons';
import type {AppTheme} from './theme';
import {db} from './supabase';

type Friend={member:string;label:string;state:'active'|'self'|'sent'|'incoming';invite:string|null;weekly_xp:number|null};
export function StudyTools({uid,theme,saved,setSaved}:{uid:string;theme:AppTheme;saved:string;setSaved:(v:string)=>void}){

 const [code,setCode]=useState(''),[board,setBoard]=useState<Friend[]>([]);
 const [time,setTime]=useState(saved||'20:00'),[note,setNote]=useState(''),[busy,setBusy]=useState(false);
 const c=theme.colors;
 const {mango,mint,rose}=theme.accents;
 async function fetchBoard(){const {data,error}=await db!.rpc('friend_board');if(error)throw error;setBoard(data);}
 useEffect(()=>{
   let live=true;
   db!.rpc('friend_board').then(({data,error})=>{
     if(!live)return;
     if(error)setNote('Chưa tải được thông tin.');else setBoard(data);
   });
   return ()=>{live=false;};
 },[uid]);
 async function change(fn:()=>Promise<void>){setBusy(true);setNote('');try{await fn();}catch(error){if(__DEV__)console.warn('StudyTools:',error instanceof Error?error.message:(error as {code?:string})?.code);setNote('Chưa lưu được. Kiểm tra quyền, mã bạn học hoặc kết nối rồi thử lại.');}finally{setBusy(false);}}
 async function reminder(value:string){
   if(value&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)){setNote('Nhập giờ theo dạng HH:MM.');return;}
   if(Platform.OS==='web'){
     if(value&&(typeof Notification==='undefined'||await Notification.requestPermission()!=='granted')){setNote('Trình duyệt chưa cho phép thông báo.');return;}
   }else{
     const N=await import('expo-notifications');
     const identifier='lingocraft-daily-'+uid;
     if(value){
       if(!(await N.requestPermissionsAsync()).granted){setNote('Thiết bị chưa cho phép thông báo.');return;}
       const [hour,minute]=value.split(':').map(Number);
       await N.scheduleNotificationAsync({identifier,content:{title:'LingoCraft AI',body:'Đến giờ luyện tiếng Anh của bạn.'},trigger:{type:N.SchedulableTriggerInputTypes.DAILY,hour,minute}});
     }else{await N.cancelScheduledNotificationAsync(identifier);}
   }
   const {error}=await db!.from('profiles').update({reminder_time:value||null}).eq('id',uid);if(error)throw error;
   setSaved(value);setNote(value?'Đã lưu giờ nhắc học.':'Đã tắt nhắc học.');
 }
 const card={gap:10,padding:16,borderRadius:20,borderWidth:1,borderColor:c.border,backgroundColor:c.surface};
 const heading=(title:string,icon:React.ComponentProps<typeof Ionicons>['name'],tone:string)=><View style={{flexDirection:'row',alignItems:'center',gap:10}}>
   <Ionicons name={icon} size={21} color={tone} accessible={false}/><Text accessibilityRole="header" style={{...theme.typography.headingMd,flex:1,color:tone}}>{title}</Text></View>;
 const label=(s:string)=><Text style={{color:c.textPrimary,...theme.typography.body}}>{s}</Text>;
 const input=(name:string,value:string,set:(v:string)=>void)=><TextInput accessibilityLabel={name} placeholder={name} placeholderTextColor={c.textSecondary} autoCapitalize="none" value={value} onChangeText={set}
   style={{color:c.textPrimary,backgroundColor:c.surface,borderColor:c.controlBorder,borderWidth:1,padding:12,minHeight:48,borderRadius:12}}/>;
 return <View style={{gap:16}}>
     <View style={[card,{backgroundColor:mango.surface,borderColor:mango.surface}]}>{heading('Bảng XP tuần của nhóm','trophy-outline',mango.ink)}
     {board.filter(b=>b.state==='active'||b.state==='self').map((b,i)=><View key={b.member} style={{flexDirection:'row',gap:12,alignItems:'center',backgroundColor:b.state==='self'?c.surface:c.surfaceMuted,padding:14,borderRadius:12}}>
       <Text style={{fontWeight:'900',color:mango.ink,fontSize:20}}>{i+1}</Text><Text style={{flex:1,fontWeight:'700',color:c.textPrimary}}>{b.state==='self'?'Bạn':b.label}</Text><Text style={{color:c.textSecondary}}>{b.weekly_xp} XP</Text></View>)}
     </View>
     <View style={[card,{backgroundColor:mint.surface,borderColor:mint.surface}]}>{heading('Mời bạn học','person-add-outline',mint.ink)}
     <Text selectable style={{color:mint.ink}}>Mã của bạn: {uid}</Text>
     {input('Mã bạn học',code,setCode)}
     <DeckButton theme={theme} variant="primary" icon="paper-plane-outline" title="Gửi lời mời" disabled={busy||!code.trim()} onPress={()=>change(async()=>{const {error}=await db!.rpc('invite_friend',{friend:code.trim()});if(error)throw error;setCode('');await fetchBoard();setNote('Đã xử lý lời mời.');})}/>
     {board.filter(b=>b.state==='incoming'||b.state==='sent').map(b=><View key={b.member}>{label((b.state==='sent'?'Đã gửi đến ':'Lời mời từ ')+b.label)}
       {b.state==='incoming'&&[true,false].map(accept=><DeckButton key={String(accept)} theme={theme} variant={accept?'primary':'quiet'} title={accept?'Chấp nhận':'Từ chối'} disabled={busy} onPress={()=>change(async()=>{
         const {error}=await db!.rpc('answer_invite',{invite:b.invite,accept});if(error)throw error;await fetchBoard();})}/>)}</View>)}
     </View>
     <View style={card}>{heading('Giờ nhắc học','alarm-outline',rose.ink)}{input('HH:MM',time,setTime)}
     {Platform.OS==='web'&&label('Trên web, giữ trang học mở để nhận thông báo.')}
     <DeckButton theme={theme} title="Lưu giờ nhắc" icon="alarm-outline" disabled={busy} onPress={()=>change(()=>reminder(time))}/>
     {!!saved&&<DeckButton theme={theme} variant="quiet" title="Tắt nhắc học" disabled={busy} onPress={()=>change(()=>reminder(''))}/>}
     </View>
     {!!note&&<Text accessibilityLiveRegion="polite" style={{color:c.textPrimary}}>{note}</Text>}
 </View>;
}
