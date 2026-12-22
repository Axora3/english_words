// Optional server-side adapter for a chat-completions compatible service.
// The host supplies a verified account and an atomic per-account quota check.
const prompts = {
  conversation: 'Reply with a short English conversation turn and one useful correction, if needed.',
  feedback: 'Explain one grammar improvement and offer a corrected English example.',
  vocabulary: 'Suggest three useful English words with examples.',
  plan: 'Suggest a short practical study plan.'
};
export function createLearningAssistant({ provider, endpoint, model, credential, reserve, timeoutMs=10000, request=fetch }) {
  if (!provider || !endpoint || !model || !credential || typeof reserve!=='function') throw Error('assistant-unconfigured');
  const url=new URL(endpoint);
  if (url.protocol!=='https:' || url.username || url.password || url.search || url.hash) throw Error('invalid-provider-url');
  if (!Number.isInteger(timeoutMs) || timeoutMs<50 || timeoutMs>30000) throw Error('invalid-timeout');
  return async function suggest(account,{consent, text, task, level, language}) {
    if (!account || consent!==true) throw Error('consent-required');
    if (!Object.hasOwn(prompts,task) || typeof text!=='string' || !text.trim() || text.length>3000 ||
        !['A1','A2','B1','B2','C1','C2'].includes(level) || !['mn','en'].includes(language)) throw Error('invalid-input');
    if (!await reserve(account,{perMinute:5,perDay:30})) throw Error('usage-limit');
    const body={
      model, max_tokens:400,
      messages:[
        {role:'system',content:prompts[task]+' Learning level '+level+'. Give explanations in '+(language==='mn'?'Mongolian':'English')+'.'},
        {role:'user',content:text.trim()}
      ]
    };
    try {
      const response=await request(url,{
        method:'POST', redirect:'error', signal:AbortSignal.timeout(timeoutMs),
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},
        body:JSON.stringify(body)
      });
      if(!response.ok) throw Error();
      const payload=await response.json();
      const message=payload?.choices?.[0]?.message?.content;
      if(typeof message!=='string'||!message.trim()||message.length>8000)throw Error();
      return {provider,suggestion:message.trim()};
    } catch (error) {
      throw Error(error.name==='TimeoutError'?'assistant-timeout':'assistant-unavailable');
    }
  };
}
