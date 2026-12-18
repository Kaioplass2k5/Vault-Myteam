import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serveTutor} from '../functions/lingocraft-ai/handler.js';
import {audioPart, recognition} from '../functions/lingocraft-ai/ai.js';
import catalog from '../functions/lingocraft-ai/catalog.json' with {type:'json'};

test('Hosted tutor uses the learner identity, server key, curriculum and bounded audio', async t => {
  const vars={SUPABASE_URL:'https://project.invalid',SUPABASE_ANON_KEY:'public-test',SUPABASE_SERVICE_ROLE_KEY:'private-test',GEMINI_API_KEY:'provider-test'};
  globalThis.Deno={env:{get:k=>vars[k]}};
  t.after(()=>delete globalThis.Deno);
  let answer, reserved=true, editor=false;
  const seen=[];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const path=new URL(url).pathname;
    seen.push(path);
    if(path==='/auth/v1/user')return Response.json({id:'learner',app_metadata:{role:editor?'content_editor':'student'}});
    if(path.endsWith('reserve_tutor_call'))return Response.json(reserved);
    if(path.endsWith('credit_gemini_speech'))return Response.json(10);
    if(path.endsWith('my_mistake_context')){
      assert.equal(options.headers.Authorization,'Bearer learner-test');
      return Response.json([{prompt:'Good ___!',choice:'sleep',answer:'morning'}]);
    }
    if(path.endsWith('tutor_editor_exercises'))return Response.json(options.body?[JSON.parse(options.body)]:[]);
    assert.equal(new URL(url).hostname,'generativelanguage.googleapis.com');
    assert.equal(options.headers['x-goog-api-key'],'provider-test');
    assert.equal(options.headers.Authorization,undefined);
    const input=JSON.parse(options.body);
    assert.ok(input.generationConfig.responseSchema.required.length);
    return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(answer)}]}}]});
  });
  async function call(path,body,token=true){
    const req=new Request('https://project.invalid/functions/v1/lingocraft-ai/'+path,{method:'POST',
      headers:token?{Authorization:'Bearer learner-test'}:{},body:body instanceof Uint8Array?body:JSON.stringify(body)});
    return serveTutor(req);
  }
  assert.equal((await call('dialogue/turn',{},false)).status,401);
  const [id,q]=Object.entries(catalog.questions)[0];
  answer={text:'Một gợi ý'};
  assert.deepEqual(await (await call('grammar/hint',{question_id:id,choice:q.distractor})).json(),answer);
  assert.deepEqual(await (await call('explain',{question_id:'00000000-0000-4000-8000-000000000001'})).json(),answer);
  answer={text:'   '};
  assert.equal((await call('explain',{question_id:'00000000-0000-4000-8000-000000000001'})).status,502);
  assert.equal((await call('grammar/hint',{question_id:id,choice:q.distractor})).status,502);
  answer={feedback:' \t ',verdict:'correct'};
  assert.equal((await call('grammar/writing',{draft:'I have finished my homework.',lesson:'Present perfect'})).status,502);
  answer={phrase:'bank',meaning:'  ',reason:'Gần một con sông.',pos:'noun'};
  assert.equal((await call('dictionary/context',{sentence:'We sat on the river bank.',index:5})).status,502);
  answer={reply:' \n ',achieved:false,feedback:'Thử lại.',example:'One latte.'};
  assert.equal((await call('dialogue/turn',{scene:'a1-daily',turns:[{partner:'Hello!',learner:'One latte.'}]})).status,502);
  answer={feedback:'Đúng thì',verdict:'correct'};
  assert.deepEqual(await (await call('grammar/writing',{draft:'I have finished my homework.',lesson:'Present perfect'})).json(),answer);
  answer={phrase:'bank',meaning:'bờ',reason:'Gần một con sông.',pos:'noun'};
  assert.deepEqual(await (await call('dictionary/context',{sentence:'We sat on the river bank.',index:5})).json(),answer);
  answer={reply:'Anything else?',achieved:true,feedback:'Hãy xác nhận.',example:'That is all.'};
  const turn=await (await call('dialogue/turn',{scene:'a1-daily',turns:[{partner:'Hello!',learner:'One latte.'}]})).json();
  assert.equal(turn.achieved,false); assert.equal(turn.finished,false);
  const audio=new TextEncoder().encode('0000ftypM4A testing');
  assert.equal(audioPart(audio).inlineData.mimeType,'audio/m4a');
  answer={text:'  '};
  assert.deepEqual(await (await call('dialogue/transcribe',audio)).json(),{text:''});
  answer={text:'Good morning. Nice to meet you.'};
  assert.deepEqual(await (await call('dialogue/transcribe',audio)).json(),answer);
  const assessment=await (await call('speech/daily',audio)).json();
  assert.equal(assessment.score,100);assert.equal(assessment.xp,10);
  assert.equal(recognition('do do','do').words.filter(w=>w.ok).length,1);
  assert.equal((await call('speech/daily',new Uint8Array(3000001))).status,413);
  assert.ok((await (await call('track/practice',{track:'office',lesson:1})).json()).questions.length);
  assert.equal((await call('editor/generate',{chapter:1})).status,403);
  editor=true;
  answer={prompt:'A new sample prompt?',answer:'Yes',distractor:'No',why:'A test explanation.'};
  assert.deepEqual((await (await call('editor/generate',{chapter:1,focus:'sounds',level:'A2'})).json()).question,answer);
  reserved=false;
  const before=seen.filter(p=>p.endsWith(':generateContent')).length;
  assert.equal((await call('grammar/hint',{question_id:id,choice:q.distractor})).status,429);
  assert.equal(seen.filter(p=>p.endsWith(':generateContent')).length,before);
});
