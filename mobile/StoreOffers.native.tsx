import {useState} from 'react';
import {Platform,Text,View} from 'react-native';
import Constants from 'expo-constants';
import {Action,tutorRequest} from './Tutor';
import type {OfferProps} from './StoreOffers';

const unit=Platform.OS==='ios'?process.env.EXPO_PUBLIC_ADMOB_IOS_UNIT:process.env.EXPO_PUBLIC_ADMOB_ANDROID_UNIT;
const sdkKey=Platform.OS==='ios'?process.env.EXPO_PUBLIC_RC_IOS_KEY:process.env.EXPO_PUBLIC_RC_ANDROID_KEY;

export function StoreOffers({uid,theme,onRefresh}:OfferProps){
 const [busy,setBusy]=useState(false),[note,setNote]=useState('');
 if(Constants.appOwnership==='expo'||(!unit&&!sdkKey))return null;
 async function operation(fn:()=>Promise<void>){setBusy(true);setNote('');try{await fn();}catch{
   setNote('Giao dịch chưa được xác nhận. Bạn có thể thử lại hoặc ôn để hồi tim.');
 }finally{setBusy(false);}}
 async function watch(){
   const M=await import('react-native-google-mobile-ads');
   const consent=await M.AdsConsent.gatherConsent();
   if(!consent.canRequestAds){setNote('Quảng cáo chưa khả dụng. Bạn có thể ôn câu sai để hồi tim.');return;}
   await M.default().initialize();
   const ad=M.RewardedAd.createForAdRequest(unit!,{requestNonPersonalizedAdsOnly:true,serverSideVerificationOptions:{userId:uid}});
   await new Promise<void>((resolve,reject)=>{
     const subscriptions:(()=>void)[]=[];
     let timer:ReturnType<typeof setTimeout>|undefined;
     function clean(){if(timer)clearTimeout(timer);subscriptions.forEach(remove=>remove());}
     timer=setTimeout(()=>{clean();reject(Error());},45000);
     subscriptions.push(ad.addAdEventListener(M.RewardedAdEventType.LOADED,()=>{clearTimeout(timer);ad.show().catch(e=>{clean();reject(e);});}),
       ad.addAdEventListener(M.AdEventType.CLOSED,()=>{clean();resolve();}),ad.addAdEventListener(M.AdEventType.ERROR,e=>{clean();reject(e);}));
     ad.load();
   });
   await onRefresh();setNote('Tim được cập nhật khi nhà quảng cáo xác nhận.');
 }
 async function store(restore:boolean){
   const {default:P}=await import('react-native-purchases');
   if(!(await P.isConfigured()))P.configure({apiKey:sdkKey!,appUserID:uid});else if(await P.getAppUserID()!==uid)await P.logIn(uid);
   if(restore)await P.restorePurchases();
   else{
     const pkg=(await P.getOfferings()).current?.monthly;
     if(!pkg){setNote('Cửa hàng chưa có gói tháng.');return;}
     await P.purchasePackage(pkg);
   }
   const status=await tutorRequest('/billing/sync','{}','application/json');
   await onRefresh();setNote(status.pro?'Đã xác nhận LingoCraft Pro.':'Chưa có gói Pro đang hoạt động.');
 }
 return <View style={{gap:8}}>
   {unit&&<Action theme={theme} disabled={busy} title="Xem quảng cáo ngắn để hồi 1 tim" run={()=>operation(watch)}/>}
   {unit&&<Action theme={theme} disabled={busy} title="Kiểm tra tim đã nhận" run={()=>operation(onRefresh)}/>}
   {sdkKey&&<><Action theme={theme} disabled={busy} title="Xem gói LingoCraft Pro trong cửa hàng" run={()=>operation(()=>store(false))}/>
     <Action theme={theme} disabled={busy} title="Khôi phục giao dịch" run={()=>operation(()=>store(true))}/></>}
   {!!note&&<Text style={{color:theme.colors.textSecondary}}>{note}</Text>}
 </View>;
}
