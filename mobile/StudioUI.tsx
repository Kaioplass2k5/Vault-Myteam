import {Image,Pressable,Text,View} from 'react-native';
import type {AppTheme} from './theme';

export function DeckButton({title,onPress,theme,primary=false,disabled=false,selected=false,align='center'}:{
  title:string;onPress:()=>void;theme:AppTheme;primary?:boolean;disabled?:boolean;selected?:boolean;align?:'center'|'left'
}){
  const c=theme.colors;
  return <Pressable accessibilityRole="button" accessibilityState={{disabled,selected}} disabled={disabled} onPress={onPress}
    style={({pressed})=>({minHeight:50,paddingHorizontal:16,paddingVertical:11,alignItems:align==='left'?'flex-start':'center',justifyContent:'center',
      borderRadius:15,borderWidth:1,borderBottomWidth:pressed?1:3,borderColor:primary?c.primaryPressed:selected?c.primary:c.border,
      transform:[{translateY:pressed?2:0}],backgroundColor:primary?c.primary:selected?c.primarySurface:c.surface,opacity:disabled&&!selected?0.63:1})}>
      <Text style={{...theme.typography.buttonLabel,textAlign:align,color:primary?c.textOnPrimary:c.textPrimary}}>{title}</Text>
  </Pressable>;
}
export function Wave({color,size=24}:{color:string;size?:number}){
  return <View accessible={false} style={{height:size,width:size,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:2}}>
    {[.36,.72,1,.56].map((h,i)=><View key={i} style={{height:size*h,width:size*.14,backgroundColor:color,borderRadius:4}}/>)}</View>;
}
export function Brand({theme}:{theme:AppTheme}){
  return <View style={{flexDirection:'row',gap:10,alignItems:'center'}}>
    <View style={{width:39,height:39,alignItems:'center',justifyContent:'center',backgroundColor:'#271F38',borderRadius:13,borderBottomWidth:3,borderColor:'#55466A'}}><Wave color="#CCF878" size={21}/></View>
    <Text style={{fontSize:23,fontWeight:'900',letterSpacing:-1.3,color:theme.colors.textPrimary}}>LingoCraft <Text style={{color:theme.colors.primary}}>AI</Text></Text>
  </View>;
}
export function StudioHero({compact=false}:{compact?:boolean}){
  return <View style={{backgroundColor:'#D9CCFF',borderRadius:28,padding:compact?18:28,minHeight:compact?150:456,overflow:'hidden',
    borderWidth:1,borderBottomWidth:5,borderColor:'#BCABE7',justifyContent:'space-between'}}>
    <View style={{position:'absolute',width:compact?185:350,height:compact?185:350,borderRadius:220,right:compact?-32:-46,top:compact?-14:104,borderWidth:1,borderColor:'#C0ACEF'}}/>
    <View style={{position:'absolute',width:compact?150:290,height:compact?150:290,borderRadius:180,right:compact?-16:-16,top:compact?3:134,borderWidth:1,borderColor:'#C0ACEF'}}/>
    <View style={{maxWidth:compact?'53%':'100%',gap:8}}>
      <Text accessibilityRole="header" style={{fontSize:compact?26:42,lineHeight:compact?32:49,fontWeight:'900',letterSpacing:-1.7,color:'#302348'}}>Phòng học{compact?' ':'\n'}tiếng Anh</Text>
      <Text style={{color:'#55456D',fontSize:compact?13:16,fontWeight:'600'}}>5 chủ đề · 25 câu hỏi</Text>
    </View>
    <Image accessible={false} resizeMode="contain" source={require('./assets/studio.webp')} style={compact?
      {position:'absolute',right:-20,top:5,width:'60%',height:138}:{height:280,width:'111%',alignSelf:'center'}}/>
    {!compact&&<View style={{flexDirection:'row',alignItems:'center',gap:8}}><Wave size={18} color="#4E3A6A"/>
      <Text style={{color:'#453457',fontSize:14,fontWeight:'600'}}>Nghe, nói và luyện tập theo lộ trình</Text></View>}
  </View>;
}
export function Meter({value,theme}:{value:number;theme:AppTheme}){
  return <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:100,now:Math.round(value*100)}} style={{height:10,borderRadius:6,backgroundColor:theme.colors.border,overflow:'hidden'}}>
    <View style={{width:`${Math.min(100,Math.max(0,value*100))}%`,height:'100%',backgroundColor:theme.colors.primary,borderRadius:6}}/></View>;
}
