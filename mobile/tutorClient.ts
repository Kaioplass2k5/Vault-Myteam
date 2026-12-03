import Constants from 'expo-constants';
import {db} from './supabase';

const metroHost=Constants.expoConfig?.hostUri;
const devTutor=__DEV__ && metroHost ? 'http://'+metroHost+'/lingocraft-api' : undefined;
const tutor=process.env.EXPO_PUBLIC_TUTOR_URL || devTutor || 'http://127.0.0.1:8091';

export async function tutorRequest(path:string,body:BodyInit,type:string,signal?:AbortSignal){
  const token=(await db?.auth.getSession())?.data.session?.access_token;
  if(!token)throw Error('Bạn cần đăng nhập.');
  const response=await fetch(tutor+path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':type},body,signal});
  if(!response.ok){
    if(response.status===401)throw Error('Phiên đăng nhập đã hết hạn.');
    const detail=await response.json().catch(()=>null);
    if(typeof detail?.detail==='string' && detail.detail.length<=240)throw Error(detail.detail);
    throw Error('Trợ giảng chưa phản hồi. Bạn có thể thử lại hoặc tiếp tục học.');
  }
  return response.json();
}
