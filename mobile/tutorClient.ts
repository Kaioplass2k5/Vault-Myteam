import {db} from './supabase';

const override = process.env.EXPO_PUBLIC_TUTOR_URL?.trim().replace(/\/+$/,'');
const project = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/,'');
const tutor = override || (project && project+'/functions/v1/lingocraft-ai');

export async function tutorRequest(path:string,body:BodyInit,type:string,signal?:AbortSignal){
  if(!tutor)throw Error('Ứng dụng chưa được cấu hình địa chỉ trợ giảng.');
  const token=(await db?.auth.getSession())?.data.session?.access_token;
  if(!token)throw Error('Bạn cần đăng nhập.');
  const headers:Record<string,string>={Authorization:'Bearer '+token,'Content-Type':type};
  if(!override && process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY)headers.apikey=process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const response=await fetch(tutor+path,{method:'POST',headers,body,signal});
  if(!response.ok){
    if(response.status===401)throw Error('Phiên đăng nhập đã hết hạn.');
    const detail=await response.json().catch(()=>null);
    if(typeof detail?.detail==='string' && detail.detail.length<=240)throw Error(detail.detail);
    throw Error('Trợ giảng chưa phản hồi. Bạn có thể thử lại hoặc tiếp tục học.');
  }
  return response.json();
}
