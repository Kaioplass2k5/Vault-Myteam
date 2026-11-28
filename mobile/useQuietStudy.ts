import {useEffect,useState} from 'react';
import {AppState} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useQuietStudy(uid?:string){
  const [state,setState]=useState<{uid?:string;until:number}>({until:0});
  const until=state.uid===uid?state.until:0;
  useEffect(()=>{
    let active=true;
    if(!uid)return;
    AsyncStorage.getItem('mute-speaking:'+uid).then(value=>{
      const deadline=Number(value);
      if(active)setState({uid,until:deadline>Date.now()?deadline:0});
    }).catch(()=>{});
    return ()=>{active=false;};
  },[uid]);
  useEffect(()=>{
    if(!until)return;
    function expire(){if(Date.now()>=until)setState({uid,until:0});}
    const timer=setTimeout(expire,Math.max(0,until-Date.now())+10);
    const subscription=AppState.addEventListener('change',state=>{if(state==='active')expire();});
    return ()=>{clearTimeout(timer);subscription.remove();};
  },[until,uid]);
  function toggle(enabled:boolean){
    if(!uid)return;
    const deadline=enabled?Date.now()+15*60_000:0;
    setState({uid,until:deadline});
    const key='mute-speaking:'+uid;
    void (enabled?AsyncStorage.setItem(key,String(deadline)):AsyncStorage.removeItem(key)).catch(()=>{});
  }
  return {quiet:until>0,toggle};
}
