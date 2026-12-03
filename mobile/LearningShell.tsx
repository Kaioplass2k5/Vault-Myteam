import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {Animated,Easing,Platform,Pressable,ScrollView,Text,View,useWindowDimensions} from 'react-native';
import {Link,Slot,usePathname} from 'expo-router';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Brand,useReducedMotion} from './StudioUI';
import Ionicons from '@expo/vector-icons/Ionicons';
import type {AppTheme} from './theme';

const menu=[
  {href:'/',label:'Bài học',icon:'map-outline',active:'map',color:'sky'},
  {href:'/library',label:'Thư viện',icon:'library-outline',active:'library',color:'grape'},
  {href:'/speaking',label:'Luyện nói',icon:'mic-outline',active:'mic',color:'melon'},
  {href:'/friends',label:'Bạn học',icon:'people-outline',active:'people',color:'mint'},
  {href:'/profile',label:'Hồ sơ',icon:'person-circle-outline',active:'person-circle',color:'rose'},
] as const;

export type LearningAccount={
  theme:AppTheme;uid:string;name:string;email?:string;track:string;tracks:{code:string;title:string}[];
  xp:number;streak:number;hearts:number;quiet:boolean;toggleQuiet:(enabled:boolean)=>void;
  busy:boolean;message:string;reminder:string;setReminder:(value:string)=>void;
  refresh:()=>Promise<void>;save:(code:string,name?:string)=>Promise<void>;logout:()=>Promise<void>;
};
const Account=createContext<LearningAccount|null>(null);
export function useAccount(){
  const account=useContext(Account);
  if(!account)throw Error('Learning account is required');
  return account;
}
export function LearningShell({account,modeButton}:{account:LearningAccount;modeButton:React.ReactNode}){
  const {theme,uid,reminder}=account,c=theme.colors;
  const wide=useWindowDimensions().width>=860;
  const path=usePathname();
  const activePath=path==='/toeic'?'/':path;
  const activeIndex=menu.findIndex(item=>item.href===activePath);
  const [barWidth,setBarWidth]=useState(0);
  const marker=useRef(new Animated.Value(Math.max(0,activeIndex))).current;
  const reduced=useReducedMotion();
  useEffect(()=>{
    const target=Math.max(0,activeIndex);
    if(reduced){marker.setValue(target);return;}
    const transition=Animated.timing(marker,{toValue:target,duration:190,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'});
    transition.start();
    return ()=>transition.stop();
  },[activeIndex,reduced,marker]);
  useEffect(()=>{
    if(Platform.OS!=='web'||!reminder||typeof Notification==='undefined')return;
    const timer=setInterval(()=>{
      const now=new Date(),key='reminded:'+uid;
      if(now.toTimeString().slice(0,5)===reminder&&localStorage.getItem(key)!==now.toDateString()&&Notification.permission==='granted'){
        new Notification('LingoCraft AI',{body:'Đến giờ luyện tiếng Anh của bạn.'});
        localStorage.setItem(key,now.toDateString());
      }
    },15000);
    return ()=>clearInterval(timer);
  },[uid,reminder]);
  const nav=<View accessibilityRole="tablist" onLayout={event=>setBarWidth(event.nativeEvent.layout.width)}
    style={{flexDirection:wide?'column':'row',paddingVertical:wide?16:3,paddingHorizontal:wide?10:0,backgroundColor:c.surface,
    ...(wide?{width:208,borderRightWidth:1}:{alignSelf:'stretch',borderTopWidth:1}),borderColor:c.border}}>
    {!wide&&barWidth>0&&activeIndex>=0&&<Animated.View pointerEvents="none" style={{position:'absolute',top:0,
      left:(barWidth/menu.length-24)/2,width:24,height:3,borderRadius:3,backgroundColor:theme.accents[menu[activeIndex].color].ink,
      transform:[{translateX:Animated.multiply(marker,barWidth/menu.length)}]}}/>}
    {menu.map(({href,label,icon,active,color})=>{
      const selected=activePath===href;
      const accent=theme.accents[color];
      return <View key={href} style={wide?{marginVertical:2}:{flex:1,minWidth:0}}>
        <Link href={href} asChild><Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{selected}} disabled={account.busy}>
          {({pressed})=><View style={{minHeight:wide?52:56,alignSelf:'stretch',alignItems:'center',justifyContent:wide?'flex-start':'center',flexDirection:wide?'row':'column',
            paddingHorizontal:wide?12:0,gap:wide?10:1,borderRadius:14,backgroundColor:pressed||(wide&&selected)?accent.surface:'transparent'}}>
          <View style={{width:wide?32:40,minHeight:28,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:selected?accent.surface:'transparent'}}>
            <Ionicons accessible={false} name={selected?active:icon} size={22} color={selected?accent.ink:c.textSecondary}/>
          </View>
          <Text style={{textAlign:'center',fontSize:wide?16:12,fontWeight:selected?'800':'500',color:selected?accent.ink:c.textSecondary}}>{label}</Text>
          </View>}
        </Pressable></Link>
      </View>;
    })}
  </View>;
  return <Account.Provider value={account}><SafeAreaView style={{flex:1,backgroundColor:c.surface}}>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:wide?28:16,paddingVertical:6,borderBottomWidth:1,borderColor:c.border}}>
      <Brand theme={theme}/>{modeButton}
    </View>
    <View style={{flex:1,flexDirection:wide?'row':'column',backgroundColor:c.background}}>
      {wide&&nav}<View style={{flex:1,minWidth:0}}><Slot/></View>{!wide&&nav}
    </View>
  </SafeAreaView></Account.Provider>;
}
export function LearningPage({title,children,scrollResetKey}:{title:string;children:React.ReactNode;scrollResetKey?:string}){
  const {theme}=useAccount();
  const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null);
  const {width}=useWindowDimensions();
  useEffect(()=>{if(scrollResetKey!==undefined)scroll.current?.scrollTo({y:0,animated:false});},[scrollResetKey]);
  return <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingHorizontal:width>=760?32:16,paddingTop:width>=760?28:18,paddingBottom:36}}>
    <View style={{width:'100%',maxWidth:760,alignSelf:'center',gap:16}}>
      <Text accessibilityRole="header" style={{...theme.typography.headingLg,color:theme.colors.textPrimary}}>{title}</Text>
      {children}
    </View>
  </ScrollView>;
}
