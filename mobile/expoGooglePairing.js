// Development middleware. The phone keeps the PKCE verifier and exchanges the code directly.
const {randomBytes, randomInt} = require('node:crypto');
const entries = new Map();
const base = '/expo-login';
const lifetime = 5 * 60_000;
const opaque = () => randomBytes(32).toString('hex');

function localRequest(req, origin) {
  return ['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress) &&
    req.headers.host === new URL(origin).host;
}
function page(res, body, status=200) {
  res.writeHead(status,{'Content-Type':'text/html; charset=utf-8'});
  res.end('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LingoCraft · Google</title><style>body{font:18px system-ui;color:#261e32;background:#f6f2fc;max-width:30rem;margin:12vh auto;padding:1.5rem}input,button{font:inherit;padding:.7rem;border-radius:.65rem;border:1px solid #998baa}button{background:#543199;color:white;margin-top:.7rem}</style><h1>LingoCraft</h1>'+body+'</html>');
}
function json(res,status,data) {
  res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));
}
async function body(req) {
  let text='';
  for await(const chunk of req){text+=chunk;if(text.length>1024)throw Error('size');}
  return text;
}
async function pair(req,res,origin,project) {
  const url=new URL(req.url,origin), path=url.pathname;
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy',path===base?'same-origin':'no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https://*.supabase.co https://accounts.google.com; frame-ancestors 'none'; base-uri 'none'");
  for(const [id,e] of entries)if(e.expires<=Date.now())entries.delete(id);
  if(path===base+'/device' && req.method==='POST'){
    if(req.headers.origin||!req.headers['content-type']?.startsWith('application/json'))return json(res,403,{});
    const {challenge}=JSON.parse(await body(req));
    if(typeof challenge!=='string'||!/^[-_a-zA-Z0-9]{43}$/.test(challenge))return json(res,400,{});
    if(entries.size>=64)return json(res,429,{});
    let pin;do{pin=String(randomInt(10000000,100000000));}while(entries.has(pin));
    const token=opaque();
    entries.set(pin,{challenge,token,expires:Date.now()+lifetime});
    return json(res,201,{pin,token,desktop:origin+base});
  }
  if(path===base+'/result'&&req.method==='POST'){
    const entry=[...entries].find(([,e])=>req.headers.authorization==='Bearer '+e.token);
    const e=entry?.[1];
    if(!e)return json(res,410,{});
    if(req.headers['x-pair-close']==='1'){entries.delete(entry[0]);return json(res,200,{});}
    if(!e.result)return json(res,202,{});
    return json(res,200,e.result);
  }
  if(!localRequest(req,origin))return json(res,403,{});
  if(path===base&&req.method==='GET')return page(res,'<p>Đăng nhập Google cho điện thoại của bạn. Nhập mã đang hiển thị trong Expo Go trên điện thoại bạn đang cầm.</p><form method="post" action="/expo-login/approve"><label>Mã 8 chữ số<br><input name="pin" required autocomplete="off" pattern="[0-9]{8}" inputmode="numeric" maxlength="8"></label><br><button>Tiếp tục đến Google</button></form>');
  if(path===base+'/approve'&&req.method==='POST'){
    if(req.headers.origin!==origin)return json(res,403,{});
    const pin=new URLSearchParams(await body(req)).get('pin'),e=entries.get(pin);
    if(!e||e.browser)return page(res,'<p>Mã không hợp lệ hoặc đã dùng. Hãy tạo một lượt đăng nhập mới trên điện thoại.</p>',400);
    e.browser=opaque();
    const auth=new URL('/auth/v1/authorize',project);
    auth.search=new URLSearchParams({provider:'google',redirect_to:origin+base+'/callback',code_challenge:e.challenge,code_challenge_method:'s256',prompt:'select_account'}).toString();
    res.setHeader('Set-Cookie','lc_pair='+e.browser+'; Path=/expo-login/callback; HttpOnly; SameSite=Lax; Max-Age=300');
    res.writeHead(303,{Location:auth.href});return res.end();
  }
  if(path===base+'/callback'&&req.method==='GET'){
    const cookie=(req.headers.cookie||'').match(/(?:^|;\s*)lc_pair=([a-f0-9]{64})(?:;|$)/)?.[1];
    const e=cookie&&[...entries.values()].find(e=>e.browser===cookie);
    const code=url.searchParams.get('code');
    if(!e||e.result)return page(res,'<p>Phiên ghép nối đã kết thúc. Hãy trở lại điện thoại.</p>',400);
    e.result=code&&code.length<=512?{code}:{cancelled:true};
    res.setHeader('Set-Cookie','lc_pair=; Path=/expo-login/callback; HttpOnly; SameSite=Lax; Max-Age=0');
    res.writeHead(303,{Location:base+'/finished'});return res.end();
  }
  if(path===base+'/finished'&&req.method==='GET')return page(res,'<p>Quay lại LingoCraft trên điện thoại để xem kết quả đăng nhập.</p>');
  return json(res,404,{});
}
module.exports=function expoGooglePairing(req,res,next){
  if(!/^\/expo-login(?:[/?]|$)/.test(req.url||''))return next();
  const port=req.socket.localPort;
  pair(req,res,'http://localhost:'+port,process.env.EXPO_PUBLIC_SUPABASE_URL).catch(()=>{if(!res.headersSent)json(res,400,{});else res.end();});
};
