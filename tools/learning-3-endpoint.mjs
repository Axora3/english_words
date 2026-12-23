import {createLearningAssistant} from './learning-3-ai.mjs';

// Local development only. One quota per server, shared by all local tabs.
export function createDevAssistant(env,port) {
 const origins=new Set(['127.0.0.1:'+port,'localhost:'+port].map(host=>'http://'+host));
 let calls=[];
 function reserve(account,{perMinute,perDay}){
  const now=Date.now();
  calls=calls.filter(at=>at>now-86400000);
  if(calls.length>=perDay||calls.filter(at=>at>now-60000).length>=perMinute)return false;
  calls.push(now);
  return true;
 }
 const provider=env.EW_AI_PROVIDER;
 let suggest=null;
 if(env.EW_AI_ENABLED==='1'&&/^[\w .-]{1,48}$/.test(provider||'')){
  try{
   suggest=createLearningAssistant({provider,endpoint:env.EW_AI_ENDPOINT,credential:env.EW_AI_KEY,model:env.EW_AI_MODEL,reserve});
  }catch{console.warn('Learning assistant disabled. Check the server environment.');}
 }
 return async function handle(req,res){
  const reply=(code,body)=>res.writeHead(code,{'Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'}).end(JSON.stringify(body));
  const origin='http://'+req.headers.host;
  if(!origins.has(origin)||req.headers['x-ew-assistant']!=='1')return reply(403,{});
  if(!suggest)return reply(404,{});

  if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return reply(403,{});
  let size=0;
  const chunks=[];
  for await(const chunk of req){
   size+=chunk.length;
   if(size>16000)return reply(413,{});
   chunks.push(chunk);
  }
  try{
   const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   if(input.task==='status')return reply(200,{provider});
   if(input.provider!==provider)return reply(409,{});
   return reply(200,await suggest('local-device',input));
  }catch(error){
   return reply(error.message==='usage-limit'?429:400,{});
  }
 };
}
