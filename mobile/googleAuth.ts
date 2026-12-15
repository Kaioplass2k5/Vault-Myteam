import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { db } from './supabase';

export const nativeCallback = 'lingocraft://auth/callback';
export const inExpoGo = isRunningInExpoGo();
const failure = 'Chưa đăng nhập được bằng Google. Hãy thử lại hoặc tiếp tục bằng email.';
function phoneCallback(): string {
  if(!inExpoGo)return nativeCallback;
  // iOS hands the matching exp: callback to the active authentication session.
  // The callback identifies this flow; Metro's LAN address is only for loading JS.
  if(Platform.OS==='ios')return 'exp://lingocraft/auth/callback';
  const branchUrl = Constants.expoConfig?.extra?.expoGoBranchUrl;
  if (!__DEV__ && typeof branchUrl === 'string') return branchUrl + '/--/auth/callback';
  const host=Constants.expoConfig?.hostUri;
  if(!host)throw new Error('Hãy mở lại LingoCraft bằng mã QR Expo của dự án.');
  return 'exp://'+host+'/--/auth/callback';
}
let lastCallback = '';
let pending: Promise<void> = Promise.resolve();

export async function finishGoogle(url:string): Promise<void> {
  const parsed = new URL(url);
  const code = parsed.searchParams.get('code');
  const error = parsed.searchParams.get('error') || new URLSearchParams(parsed.hash.slice(1)).get('error');
  if (!code && !error) return Promise.resolve();
  const target = Platform.OS === 'web' ? window.location.origin + '/' : phoneCallback();
  if (url.split(/[?#]/)[0] !== target) return;
  if (url === lastCallback) return pending;
  lastCallback = url;
  pending = (async () => {
    if (Platform.OS === 'web') window.history.replaceState(null, '', '/');
    if (error === 'access_denied') return;
    if (error || !code || !db) throw new Error(failure);
    const flowId = parsed.searchParams.get('sb_flow_id');
    const result = await db.auth.exchangeCodeForSession(code, flowId ? {flowId} : undefined);
    if (result.error) throw new Error(failure);
  })();
  return pending;
}

export type PairingInfo={pin:string;desktop:string};

async function pairExpo(signal:AbortSignal,show:(info:PairingInfo)=>void) {
  const host=Constants.expoConfig?.hostUri;
  if(!host||!__DEV__)throw new Error('Hãy mở dự án từ Expo Go bằng mã QR LAN của máy tính.');
  const metro=new URL('http://'+host);
  const desktop='http://localhost:'+(metro.port||'80')+'/expo-login';
  const auth=await db!.auth.signInWithOAuth({provider:'google',options:{redirectTo:desktop+'/callback',skipBrowserRedirect:true}});
  if(auth.error)throw new Error(failure);
  const params=new URL(auth.data.url).searchParams;
  if(params.get('code_challenge_method')?.toLowerCase()!=='s256')throw new Error('Thiết bị chưa khởi tạo được phiên đăng nhập an toàn.');
  const base=metro.origin+'/expo-login';
  const created=await fetch(base+'/device',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({challenge:params.get('code_challenge')})});
  if(!created.ok)throw new Error('Chưa ghép nối được máy tính. Hãy kiểm tra hai thiết bị cùng Wi-Fi và thử lại.');
  const {pin,token}=await created.json();
  const headers={Authorization:'Bearer '+token};
  try{
    show({pin,desktop});
    const deadline=Date.now()+300000;
    while(!signal.aborted&&Date.now()<deadline){
      const poll=await fetch(base+'/result',{method:'POST',headers,signal});
      if(poll.status===202){await new Promise(resolve=>setTimeout(resolve,1500));continue;}
      if(!poll.ok)break;
      const result=await poll.json();
      if(result.cancelled)throw new Error('Đăng nhập Google đã bị hủy. Bạn có thể thử lại.');
      const session=await db!.auth.exchangeCodeForSession(result.code,auth.data.flowId?{flowId:auth.data.flowId}:undefined);
      if(session.error)throw new Error(failure);
      return;
    }
    if(!signal.aborted)throw new Error('Mã ghép nối đã hết hạn. Hãy nhấn Google để lấy mã mới.');
  }finally{void fetch(base+'/result',{method:'POST',headers:{...headers,'X-Pair-Close':'1'}}).catch(()=>{});}
}

export async function startGoogle(signal:AbortSignal,show:(info:PairingInfo)=>void,viaComputer=false) {
  if (!db) throw new Error('Chưa cấu hình Supabase.');
  if (Platform.OS === 'web' && !globalThis.crypto?.subtle) throw new Error('Mở bản web qua HTTPS hoặc localhost để đăng nhập Google.');
  const settings = await fetch(process.env.EXPO_PUBLIC_SUPABASE_URL + '/auth/v1/settings', {
    headers:{apikey:process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!},
  });
  if (settings.ok && (await settings.json()).external?.google === false) {
    throw new Error('Dự án chưa bật đăng nhập Google. Bạn có thể tiếp tục bằng email.');
  }
  if(inExpoGo&&viaComputer)return pairExpo(signal,show);
  const redirectTo = Platform.OS === 'web' ? window.location.origin + '/' : phoneCallback();
  const {data,error} = await db.auth.signInWithOAuth({provider:'google', options:{
    redirectTo, skipBrowserRedirect:true, queryParams:{prompt:'select_account'},
  }});
  if (error || !data.url) throw new Error(failure);
  if (Platform.OS === 'web') {window.location.assign(data.url);return;}
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type === 'success') {
    if(result.url.split(/[?#]/)[0]!==redirectTo)throw new Error('Địa chỉ quay lại ứng dụng chưa đúng. Kiểm tra Redirect URLs trong Supabase.');
    await finishGoogle(result.url);
  }
}
