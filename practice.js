import {shuffle} from './core.js';import {vocabulary,newId} from './vocabulary.js';import {phrases} from './collocations.js';
import {memoryScene} from './visual-memory.js';
export const practiceModes=['listening-choose','listening-type','listening-complete','listening-match','listening-missing','synonym','antonym','spelling','spelling-audio','spelling-missing','spelling-complete','builder','phrases','meaning-match','image-word'];
export const normalAnswer=value=>String(value).normalize('NFKC').trim().toLowerCase().replace(/[“”".,!?;:]/g,'').replace(/[’‘]/g,"'").replace(/\s+/g,' ');
export function makeExercise(state,mode,{level='',wordId=''}={}){const bank=vocabulary(state),pool=bank.filter(w=>(!level||w.level===level)&&(!wordId||w.id===wordId));let eligible=pool;
 if(mode==='synonym'||mode==='antonym')eligible=pool.filter(w=>w[mode==='synonym'?'synonyms':'antonyms'].length);
 if(mode.startsWith('listening')||mode==='builder'||mode==='spelling-audio')eligible=pool.filter(w=>w.example&&(!['listening-complete','listening-missing'].includes(mode)||w.example.toLowerCase().includes(w.word.toLowerCase()))&&['A1','A2','B1','B2','C1'].includes(w.level));
 if(mode==='image-word')eligible=pool.filter(memoryScene);
 if(!eligible.length)return null;const word=shuffle(eligible)[0],q={id:newId('exercise'),mode,wordId:word.id,level:word.level,audio:[],options:[],expected:'',prompt:'',tokens:[],heard:[],answer:'',result:null};
 if(mode==='phrases'){const p=shuffle(phrases.filter(p=>!level||p.level===level))[0];if(!p)return null;q.phraseId=p.id;q.prompt=p.text;q.expected=p.meaning;q.options=shuffle([p.meaning,...shuffle(phrases.filter(x=>x.id!==p.id)).slice(0,3).map(x=>x.meaning)]);q.wordId=p.related[0];q.explanation=p.example+' — '+p.exampleMn;return q;}
 if(mode==='synonym'||mode==='antonym'){const terms=word[mode==='synonym'?'synonyms':'antonyms'];q.prompt=word.word;q.expected=terms[0];const distractors=[...new Set(bank.flatMap(w=>[w.word,...w.synonyms,...w.antonyms]))].filter(x=>!terms.includes(x)&&x!==word.word);q.options=shuffle([q.expected,...shuffle(distractors).slice(0,3)]);}
 if(mode==='meaning-match'){
  const others=shuffle(bank.filter(w=>w.id!==word.id&&normalAnswer(w.word)!==normalAnswer(word.word)&&normalAnswer(w.translation)!==normalAnswer(word.translation)));
  const pair=[word,...others.slice(0,1)];if(pair.length<2)return null;
  q.matchPrompts=pair.map(w=>w.word);q.options=shuffle(pair).map(w=>({id:w.id,text:w.translation}));q.expected=JSON.stringify(pair.map(w=>w.id));return q;
 }
 if(mode==='image-word'){
  const scene=memoryScene(word);q.expected=word.word;q.scene=scene;
  q.options=shuffle([word.word,...shuffle([...new Set(bank.map(w=>w.word))].filter(x=>normalAnswer(x)!==normalAnswer(word.word))).slice(0,3)]);
 }
 if(mode==='spelling-complete'){q.prompt=word.word.slice(0,Math.max(1,Math.floor(word.word.length/2)))+'_____';q.expected=word.word;}
 if(mode==='spelling'||mode==='spelling-missing'){q.prompt=mode==='spelling'?word.translation:Array.from(word.word).map((c,i)=>i%2===0?c:'_').join('');q.expected=word.word;}
 if(mode==='spelling-audio'){q.audio=[word.word];q.prompt=word.translation;q.expected=word.word;}
 if(mode.startsWith('listening')){q.audio=[word.example];q.expected=word.word;q.prompt=word.translation;if(mode==='listening-choose'){q.expected=word.translation;q.options=shuffle([word.translation,...shuffle(bank.filter(w=>w.id!==word.id)).slice(0,3).map(w=>w.translation)]);}if(['listening-complete','listening-missing'].includes(mode))q.prompt=word.example.replace(new RegExp(word.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),'________');if(mode==='listening-match'){const other=shuffle(bank.filter(w=>w.id!==word.id&&w.example))[0];if(!other)return null;q.audio=[word.example,other.example];q.options=shuffle([word,other]).map(w=>({id:w.id,text:w.translation}));q.expected=JSON.stringify([word.id,other.id]);q.prompt='';}}
 if(mode==='builder'){q.expected=word.example;q.prompt=word.exampleMn;q.tokens=shuffle(word.example.split(/\s+/).map((text,id)=>({text,id})));q.order=[];}
 q.explanation=word.example+' — '+word.exampleMn;return q;}
export function checkExercise(question,answer){if(question.result!==null)return null;const requires=question.audio.length;if(requires&&question.heard.length<requires)return null;let correct;if(question.mode==='listening-match'||question.mode==='meaning-match'){try{correct=JSON.stringify(JSON.parse(answer))===question.expected;}catch{correct=false;}}else correct=normalAnswer(answer)===normalAnswer(question.expected);question.answer=String(answer);question.result=correct;return {id:newId('practice'),questionId:question.id,mode:question.mode,wordId:question.wordId,phraseId:question.phraseId||'',answer:String(answer).slice(0,2000),expected:question.expected,correct,at:Date.now()};}
export function chooseToken(question,index){if(question.mode!=='builder'||question.result!==null||!question.tokens.some(t=>t.id===index)||question.order.includes(index))return false;question.order.push(index);return true;}
export function orderedSentence(question){return question.order.map(id=>question.tokens.find(t=>t.id===id).text).join(' ');}
export function moveToken(question,from,to){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=question.order.length||to>=question.order.length)return false;const [token]=question.order.splice(from,1);question.order.splice(to,0,token);return true;}
