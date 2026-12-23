import {lessons} from './grammar-data.js';
import {assessment, extension, placementResult, dailyPlan, studyWeek, dailyChoice, smartQueue, gameQuestion, privateLearningStore} from './learning-3.js';
import {stories, dialogues} from './learning-3-content.js';
import {dayKey, reviewWord, shuffle} from './core.js';
import {normalAnswer} from './practice.js';
import {button, esc, linkRow, pageHeader} from './ui.js';
import {mascot} from './mascot.js';
import {createSpeechPractice} from './speech.js';
import {storyArt,memoryPrompt, vocabularyArt, memoryScene, sceneImage} from './visual-memory.js';
import {baseWords} from './words.js';

const pages = {
 plan:['Өдрийн төлөвлөгөө','Daily plan','calendar'], placement:['Түвшин тогтоох','Placement','target'],
 smart:['Ухаалаг давтлага','Smart review','refresh'], stories:['Өгүүллэг','Stories','book-2'],
 journal:['Өдрийн тэмдэглэл','Journal','pencil'], notebook:['Миний дэвтэр','Notebook','writing'],
 dialogue:['Харилцан яриа','Conversation','microphone'], games:['Үгийн тоглоом','Word games','puzzle'],
 focus:['Төвлөрөх','Focus','clock'], wotd:['Өдрийн үг','Word of the day','star']
};
const action=(name,label,kind='primary',ic)=>button(label,{kind,ic,type:'button',attrs:`data-study="${esc(name)}"`});
const root='#learning3';
const link=(id,label)=>button(label,{href:root+'/'+id,kind:'secondary'});
const audio=(text,label)=>button(label,{type:'button',kind:'secondary',ic:'volume',attrs:`data-study="play" data-text="${esc(text)}"`});
const section=(...parts)=>`<section class="study-paper">${parts.join('')}</section>`;
const row=(...parts)=>`<div class="study-actions">${parts.join('')}</div>`;

export function createLearning3({getLanguage,getWords,getState,getScope=()=> 'guest',speak,stopSpeaking,persist,render,react=()=>{}}) {
 const L=(mn,en)=>getLanguage()==='mn'?mn:en;
 const title=id=>L(...pages[id]);
 const save=change=>{
  const ok=store.save(change);
  if(!ok) window.alert(L('Хадгалж чадсангүй. Бичвэрээ хуулж аваад бусад цонх болон санах ойг шалгана уу.','Could not save. Copy your work and check other tabs and local storage.'));
  return ok;
 };
 const check=()=>button(L('Шалгах','Check'),{type:'submit'});
 const input=(id,label,extra='')=>`<label>${label}<input class="input" name="${id}" ${extra} required></label>`;
 let store,scope,page='',session={},timer;
 const speech=createSpeechPractice({onChange:result=>{
  if(page!=='dialogue')return;
  session.voice=result;
  react(result.status==='listening'?'MIC_STARTED':'MIC_STOPPED');
  if(result.status==='result') evaluateReply(result.transcript);
  render();
 }});
 function leave(){
  if(!page)return;
  clearInterval(timer);
  stopSpeaking();
  session.controller?.abort();
  speech.stop(true);
  session={};
  page='';
 }
 const assistantRequest=async (payload,signal)=>{
  const result=await fetch('./api/learning-assistant',{
   method:'POST',headers:{'Content-Type':'application/json','X-EW-Assistant':'1'},
   body:JSON.stringify(payload),redirect:'error',credentials:'omit',signal
  });
  if(!result.ok)throw Error();
  return result.json();
 };
 async function requestSuggestion(payload){
  const current=session;
  current.controller=new AbortController();
  const timeout=setTimeout(()=>current.controller.abort(),15000);
  current.pending=true;
  current.message='';
  render();
  try{
   const result=await assistantRequest(payload,current.controller.signal);
   if(payload.task==='status'){
    if(typeof result.provider!=='string')throw Error();
    current.provider=result.provider;
   }else{
    if(typeof result.suggestion!=='string')throw Error();
    current.message=result.suggestion;
   }
  }catch{
   current.provider='';
   current.message=page==='dialogue'?L('AI үйлчилгээнд холбогдсонгүй. Бэлтгэсэн яриаг бичгээр эсвэл дуугаар үргэлжлүүлээрэй.','AI unavailable. Continue the scripted dialogue by typing or speaking.'):L('AI үйлчилгээнд холбогдсонгүй. Тэмдэглэлээ төхөөрөмждөө хадгалж болно.','AI unavailable. You can still save your journal locally.');
  }finally{
   clearTimeout(timeout);
   current.pending=false;
   if(session===current)render();
  }
 }
 function assistant(){
  const task=page==='dialogue'?'conversation':'feedback';
  if(!session.assistant)return row(L('AI идэвхгүй','AI inactive'),action('assistant',L('AI үйлчилгээ шалгах','Check AI availability'),'secondary'));
  return section(session.pending?L('Хүлээнэ үү…','Please wait…'):'',
   session.message?`<p role="status">${esc(session.message)}</p>`:'',
   !session.pending&&!session.provider?action('assistant',L('Дахин шалгах','Retry connection'),'secondary'):'',
   session.provider&&!session.pending?`<form data-study-form="assistant">
   <h3>${esc(session.provider)} · ${task==='conversation'?L('AI яриа','AI conversation'):L('Бичгийн зөвлөмж','Writing suggestions')}</h3>
   <p>${L('Доорх бичвэр, хэл, түвшнийг үйлчилгээ үзүүлэгчид илгээнэ. Зөвлөмж алдаатай байж болно.','The provider receives the text below, language and level. Suggestions may contain errors.')}</p>
   <textarea class="input" name="prompt" rows="4" maxlength="3000" required aria-label="${L('Илгээх бичвэр','Text to send')}">${esc(session.prompt)}</textarea>
   <label><input type="checkbox" required name="consent"> ${L('Энэ удаа илгээхийг зөвшөөрч байна','I agree to send this request')}</label>
   ${button(L('Илгээх','Send'))}</form>`:'');
 }
 function hub(){
  return `<div class="study-hub">${Object.entries(pages).map(([id,[mn,en,ic]])=>linkRow(root+'/'+id,L(mn,en),{ic})).join('')}</div>`;
 }
 function plan(){
  const {minutes,placement,goal='balanced'}=store.read();
  const state=getState(), words=getWords(), today=new Date();
  const goals={balanced:L('Хосолсон','Balanced'),conversation:L('Яриа','Conversation'),reading:L('Уншлага','Reading'),exam:L('Шалгалт','Exam')};
  const labels={new:L('Шинэ үг','New words'),review:title('smart'),grammar:L('Дүрэм','Grammar'),listening:L('Сонсох','Listening'),story:title('stories'),practice:title('games'),speaking:title('dialogue')};
  return section(`<form data-study-form="minutes">${input('minutes',L('Өдөрт сурах минут','Minutes per day'),`type="number" min="5" max="120" value="${esc(minutes)}"`)}<label>${L('Чиглэл','Study focus')}<select name="goal" class="input">${Object.entries(goals).map(([id,label])=>`<option value="${id}" ${goal===id?'selected':''}>${label}</option>`).join('')}</select></label>${button(L('Хадгалах','Save'))}</form>`,
   row(link('placement',placement?esc(placement.level):title('placement')),button(L('Зорилго','Goals'),{href:'#goals',kind:'secondary'})),
   dailyPlan(state,words,minutes,today,goal).map(item=>linkRow((pages[item.route]?root+'/':'#')+item.route,labels[item.id]+(item.count>1?' × '+item.count:''),{meta:item.duration+L(' мин',' min'),ic:'circle-dot'})).join(''),
   `<h2>${L('Ирэх 7 өдөр','Next seven days')}</h2><p>${L('Үлдсэн үг, хугацаа, давталтын товд үндэслэсэн төсөөлөл.','Estimates use remaining words, available time and scheduled reviews.')}</p>
   <table class="study-week"><thead><tr><th>${L('Өдөр','Date')}</th><th>${labels.new}</th><th>${L('Давтах','Due')}</th><th>${L('Чиглэл','Focus')}</th></tr></thead><tbody>${studyWeek(state,words,minutes,goal,today).map(day=>`<tr><th>${day.key.slice(5)}</th><td>${day.count}</td><td>${day.due}</td><td>${labels[day.focus]}</td></tr>`).join('')}</tbody></table>`);
 }
 function placement(){
  const {placement:result,extra}=store.read();
  if(extra)session.extra=extra;
  session.answers??=store.read().answers||[];
  if(session.answers.length)session.started=true;
  if(result&&!session.started&&!session.extra){
   return section(`<h2>${L('Түвшний баримжаа','Estimated level')} · ${esc(result.level)}</h2><p>${esc(result.correct)} / ${esc(result.total)}</p>`,
    Object.entries(result.scores).map(([area,score])=>`<p>${esc(area)} · ${esc(score.correct)} / ${esc(score.total)} ${score.correct===score.total?'✓':L('Давтах','Review')}</p>`).join(''),
    result.upper!=null?`<p>B2 · ${result.upper}/3 · C1 · ${result.advanced}/3</p>`:result.level==='B1'&&store.read().base?action('advanced',L('B2–C1 түвшнээ шалгах','Check B2–C1')):'',
    `<p>${L('Энэ бол баримжаа. Эхлэх бүс','Estimate only. Suggested world')} · ${esc(result.level)}</p>`,
    row(button(L('Сурах ертөнц','Learning world'),{href:'#world'}),link('plan',title('plan')),action('restart',L('Дахин өгөх','Retake'),'secondary')));
  }
  const quiz=session.extra?extension:assessment;
  const i=(session.extra||session.answers).length;
  const q=quiz[i];
  return section(`<p>${i+1} / ${quiz.length} · ${q.level} · ${q.area}</p><h2>${q.question}</h2>`,q.audio?audio(q.audio,L('Сонсох','Listen')):'',
   `<form data-study-form="placement">${q.options?q.options.map(option=>`<label class="study-option"><input type="radio" name="answer" ${q.audio&&!session.heard?'disabled':''} required value="${esc(option)}"> ${esc(option)}</label>`).join(''):input('answer',L('Хариулт','Answer'))}${button(L('Дараах','Next'),{disabled:Boolean(q.audio&&!session.heard)})}</form>`,
   q.audio?action('skip',L('Дуу тоглохгүй бол алгасах','Skip if audio unavailable'),'ghost'):'');
 }
 function smart(){
  session.queue??=smartQueue(getState(),getWords()).slice(0,10);
  const item=session.queue[0];
  if(!item)return section(L('Одоогоор давтах үг алга.','No more words in this session.'),link('plan',title('plan')));
  const reasons={uncertain:L('Сүүлийн давталтад алдсан','Low recent recall'),due:L('Хугацаа болсон','Due'),difficult:L('Хэцүү','Difficult'),recent:L('Саяхны алдаа','Recent mistake'),frequent:L('Давтагдсан алдаа','Frequent misses'),new:L('Шинээр сурсан','Newly learned')};
  const {word}=item;
  return section(`<p>${session.queue.length} · ~${Math.ceil(session.queue.length/3)} ${L('мин','min')}</p><p>${item.reasons.map(r=>reasons[r]).join(' · ')}</p><h2>${esc(word.word)}</h2>`,
   vocabularyArt(word),audio(word.word,L('Сонсох','Listen')),session.show?`<p>${esc(word.translation)}</p>${memoryPrompt(word,getLanguage())}${row(action('miss',L('Дахин','Again'),'secondary'),action('remember',L('Саналаа','Remembered')))}`:action('reveal',L('Утгыг харах','Reveal')));
 }
 function reading(){
  const story=stories[session.story];
  if(!story)return section(...stories.map((s,i)=>`<button type="button" class="study-story" data-study="story:${i}">${storyArt(i)}<span>${s.title} ${getState().advanced.stories?.[i]?'✓':''}<small>${s.category} · ${s.level}</small></span></button>`));
  session.options??=shuffle([story.answer,story.other]);
  return section(`<div class="study-art">${storyArt(session.story)}${mascot('reading')}</div><h2>${story.title}</h2><p>${story.category} · ${story.level} · 1 ${L('мин','min')}</p>`,
   row(audio(story.text,L('Сонсох','Listen')),action('stop',L('Зогсоох','Stop'),'secondary'),`<select class="input" data-speed aria-label="${L('Хурд','Speed')}"><option value=".85">1×</option><option value=".6">0.7×</option></select>`),
   `<details open><summary>${L('Эхийг харах','Transcript')}</summary>${story.text.match(/[^.]+\./g).map(sentence=>audio(sentence,sentence)).join('')}</details>
   <details><summary>${story.term}</summary>${story.meaning}${audio(story.term,L('Сонсох','Listen'))}</details><details><summary>Монгол</summary>${story.mn}</details><h3>${story.question}</h3>`,
   row(...session.options.map((option,i)=>action('storyAnswer:'+i,option,'secondary'))),
   session.feedback??'',action('reset',title('stories'),'ghost'));
 }
 function evaluateReply(value){
  const lines=dialogues[session.topic];
  const step=session.step||0;
  const valid=lines.slice(2+step*3,4+step*3).some(reply=>normalAnswer(reply)===normalAnswer(value));
  session.reply=value;
  session.valid=valid;
  react(valid?'ANSWER_CORRECT':'ANSWER_INCORRECT');
 }
 function dialogue(){
  const lines=dialogues[session.topic];
  if(!lines)return section(`<p>${L('Бэлтгэсэн яриа · Хариултаа бичих эсвэл хэлээрэй.','Scripted conversation · Type or speak your reply.')}</p>`,...dialogues.map(([name],i)=>action('topic:'+i,name,'secondary','message-circle')));
  const offset=(session.step||0)*3;
  const voice=session.voice||{};
  const labels={listening:L('Сонсож байна','Listening'),processing:L('Боловсруулж байна','Processing'),requesting:L('Зөвшөөрөл хүсэж байна','Requesting permission'),unsupported:L('Дуу таних боломжгүй. Бичиж хариулна уу.','Recognition unavailable. Type your answer.'),error:voice.error==='not-allowed'?L('Микрофон ашиглах эрх хаалттай.','Microphone permission denied.'):L('Дахин оролдоно уу.','Please try again.'),stopped:L('Зогслоо','Stopped')};
  if(offset>=6)return section(`<h2>${lines[0]} · 2 / 2</h2>`,action('reset',title('dialogue')));
  const prompt=lines[offset+1];
  return section(`<div class="study-art">${mascot('headphones')}</div><p>${L('Бэлтгэсэн яриа · Дуудлагын оноо өгөхгүй','Scripted conversation · No pronunciation score')}</p><h2>${prompt}</h2>`,row(audio(prompt,L('Сонсох','Listen')),action('mic',speech.isListening()?L('Зогсоох','Stop'):L('Ярих','Speak'),'primary','microphone')),
   `<p>${L('Хөтөч дууг сүлжээгээр боловсруулж болно. Хүсвэл бичиж хариулаарай.','Your browser may process speech online. You can also type.')}</p><p role="status">${labels[voice.status]||''}</p>
   <details><summary>${L('Жишээ хариулт','Suggested replies')}</summary>${lines.slice(offset+2,offset+4).join(' / ')}</details>
   <form data-study-form="reply">${input('answer',L('Хариулт','Reply'))}${check()}</form>`,
   session.reply?`<p>${esc(session.reply)} · ${session.valid?'✓':L('Жишээ хариултаас сонгон дахин оролдоорой.','Try one of the suggested replies.')}</p>`:'',
   session.valid?action('next',L('Үргэлжлүүлэх','Continue')):'',action('reset',title('dialogue'),'ghost'));
 }
 function editor(){
  const journal=page==='journal';
  const entries=store.read()[journal?'journal':'notes'];
  if(journal)session.edit??=dayKey();
  const key=session.edit??'';
  const entry=entries[key]||{};
  const draft=session.draft??(journal?store.read().drafts?.[key]:null)??entry.text??'';
  return section(`<p>${L('Энэ төхөөрөмж дээр хадгална.','Saved on this device.')}</p>`,
   journal?`<p>${dailyChoice(['What surprised you today?','Describe a place you love.','What will you try tomorrow?'])}</p>`:'',
   `<form data-study-form="edit">${journal?`<input class="input" data-date type="date" aria-label="${L('Өдөр','Date')}" value="${esc(key)}"><input class="input" name="mood" aria-label="${L('Сэтгэл санаа','Mood')}" placeholder="${L('Сэтгэл санаа','Mood')}" value="${esc(entry.mood)}">`:`<input class="input" name="tags" placeholder="${L('Шошго','Tags')}" aria-label="${L('Шошго','Tags')}" value="${esc(entry.tags)}">
   <select class="input" name="word" aria-label="${L('Үг','Word')}"><option value="">—</option>${getWords().map(word=>`<option value="${esc(word.id)}" ${word.id===entry.word?'selected':''}>${esc(word.word)}</option>`).join('')}</select>
   <select class="input" name="lesson" aria-label="${L('Дүрэм','Grammar')}"><option value="">${L('Дүрэм','Grammar')}</option>${lessons.map(lesson=>`<option value="${esc(lesson.id)}" ${lesson.id===entry.lesson?'selected':''}>${esc(lesson.title[getLanguage()])}</option>`).join('')}</select>
   <label><input type="checkbox" name="favorite" ${entry.favorite?'checked':''}> ${L('Дуртай','Favorite')}</label>`}
   <textarea class="input" name="text" required maxlength="10000" rows="6" aria-label="${title(page)}">${esc(draft)}</textarea>
   <span data-draft></span><output>${draft.match(/\S+/g)?.length||0}</output>${button(L('Хадгалах','Save'))}</form>`,
   entry.lesson?button(L('Дүрэм үзэх','View lesson'),{href:'#grammar/'+encodeURIComponent(entry.lesson),kind:'secondary'}):'',
   entry.word?button(L('Үгийг үзэх','View word'),{href:'#details/'+encodeURIComponent(entry.word),kind:'secondary'}):'',
   entry.history?.length?`<details><summary>${L('Өмнөх хувилбар','Revisions')}</summary>${entry.history.map(text=>`<p>${esc(text)}</p>`).join('')}</details>`:'',
   row(action('reset',journal?L('Өнөөдөр','Today'):L('Шинэ','New'),'secondary'),action('export',L('Татах','Export'),'secondary'),(entries[key]||journal&&draft)?action('delete',L('Устгах','Delete'),'danger'):''),
   `<input type="search" class="input" data-find placeholder="${L('Хайх','Search')}" aria-label="${L('Хайх','Search')}">`,
   ...Object.entries(entries).reverse().map(([id,e])=>action('edit:'+id,esc((journal?id:e.favorite?'★':'')+' '+(e.tags||'')+' '+e.text.slice(0,80)),'secondary')));
 }
 function games(){
  if(!session.mode)return section(
   action('mode:synonym',L('Ойролцоо утга','Synonym')),
   action('mode:antonym',L('Эсрэг утга','Antonym')),
   action('mode:spelling',L('Монгол утгаас бичих','Spell from meaning')),
   action('mode:match',L('Утгыг нь ол','Match meanings')),
   action('mode:picture',L('Зургаас таа','Picture quiz')),
   action('mode:word-art',L('Үгэнд тохирох зураг','Word to image')),
   action('mode:audio-art',L('Сонсоод зураг сонгох','Listen and choose an image')),
   action('mode:sentence-art',L('Өгүүлбэрт тохирох зураг','Sentence to image')),
   action('mode:recall',L('Зургийг хараад бичих','Visual recall')),
   action('mode:mnemonic',L('Төсөөллөөр санах','Mnemonic practice')),
   action('mode:scramble',L('Үсгийг дараалуулах','Word scramble')),
   button(L('Бусад дасгал','More exercises'),{href:'#practice',kind:'secondary'}));
  session.seen??=[];
  session.correct??=0;
  session.question??=gameQuestion(getWords(),session.mode,session.seen);
  const q=session.question;
  if(!q||session.seen.length>=5)return section(`<h2>${session.correct} / ${session.seen.length}</h2>`,action('reset',L('Дахин','Play again')));
  const cue={
   picture:()=>vocabularyArt(q.word),recall:()=>vocabularyArt(q.word),
   mnemonic:()=>memoryPrompt(q.word,getLanguage(),{illustrate:false}),
   'sentence-art':()=>'<p lang="en">'+esc(q.word.example)+'</p>',
   'audio-art':()=>action('listen-picture',L('Сонсох','Listen'),'secondary','volume')
  }[session.mode];
  let choices=q.options.length?row(...q.options.map((option,i)=>action('guess:'+i,esc(option),'secondary'))):`<form data-study-form="guess">${input('answer',L('Үг','Word'))}${check()}</form>`;
  if(q.pictures){
   const disabled=session.mode==='audio-art'&&!session.heard;
   choices='<div class="picture-options">'+q.pictures.map((word,i)=>{
    const scene=memoryScene(word);
    return `<button type="button" data-study="guess:${i}" ${disabled?'disabled':''}>${sceneImage(scene,L(scene[0],scene[1]))}</button>`;
   }).join('')+'</div>';
  }
  const hint={synonym:L('Ойролцоо утгатай үгийг сонго.','Choose a synonym.'),antonym:L('Эсрэг утгатай үгийг сонго.','Choose an antonym.'),spelling:L('Англи үгийг бич.','Spell the English word.'),scramble:L('Үсгийг зөв дараалалд оруул.','Unscramble the word.')};
  return section(`<p>${session.seen.length+1} / 5 · ${hint[session.mode]||L('Зөв хариултыг ол.','Find the correct answer.')}</p>`,cue?cue():`<h2>${esc(q.cue||q.word.word)}</h2>`,
   session.feedback?row(session.feedback,action('continue',L('Дараах','Next')),button(L('Дэлгэрэнгүй','Details'),{href:'#details/'+q.word.id,kind:'secondary'})):choices);
 }
 function score(value){
  const q=session.question;
  if(!q||session.feedback)return;
  const correct=normalAnswer(q.expected)===normalAnswer(value);
  session.correct+=Number(correct);
  react(correct?'ANSWER_CORRECT':'ANSWER_INCORRECT');
  session.feedback=`<p role="status">${correct?'✓':'×'} ${esc(q.expected)}</p>`;
  getState().advanced.practice.push({id:crypto.randomUUID(),questionId:crypto.randomUUID(),wordId:q.word.id,mode:'game-'+session.mode,answer:value.slice(0,2000),expected:q.expected,correct,at:Date.now()});
  persist();
 }
 function wotd(){
  const word=dailyChoice(baseWords);
  return section(`<h2>${esc(word.word)} · ${esc(word.level)}</h2><p>${esc(word.ipa)} · ${esc(word.translation)}</p>`,memoryPrompt(word,getLanguage()),`<p>${esc(word.example)}</p>`,
   row(audio(word.word,L('Сонсох','Listen')),action('favorite',getState().favorites.includes(word.id)?L('Хадгалсан','Saved'):L('Хадгалах','Save'),'secondary','heart'),button(L('Дэлгэрэнгүй','Details'),{href:'#details/'+word.id,kind:'secondary'})));
 }
 function elapsed(){
  return (session.elapsed||0)+(session.since?Date.now()-session.since:0);
 }
 function focus(){
  const seconds=Math.floor(elapsed()/1000);
  if(session.finished)return section(`<h2>${seconds} ${L('секунд','seconds')} · ${session.count||0} ${L('үг','words')}</h2>`,action('reset',L('Дахин','Restart')));
  const word=getWords()[(session.count||0)%getWords().length];
  return section(`<time data-clock>${seconds} s</time><h2>${esc(word.word)}</h2>`,
   session.show?`<p>${esc(word.translation)}</p>${action('advance',L('Дараах','Next'))}`:action('reveal',L('Утгыг харах','Reveal')),
   row(action('timer',session.since?L('Түр зогсоох','Pause'):L('Эхлэх','Start'),'secondary'),action('finish',L('Дуусгах','Finish'),'secondary')));
 }
 const views={plan,placement,smart,stories:reading,journal:editor,notebook:editor,dialogue,games,focus,wotd};
 function view(id){
  const next=Object.hasOwn(views,id)?id:'hub';
  if(scope!==getScope()||!store||page!==next){
   leave();
   scope=getScope();
   let storage;
   try{storage=window.localStorage;}catch{}
   store=privateLearningStore(storage,scope);
  }
  if(page!==next){leave();page=next;}
  const heading=L('Сурах орчин','Study space');
  const content=store.damaged?section(L('Хадгалсан мэдээллийг уншиж чадсангүй. Өгөгдлийг өөрчлөөгүй.','Unable to read local learning data. Stored records were left unchanged.')):page==='hub'?hub():views[page]();
  return `<div class="study-space">${pageHeader({title:page==='hub'?heading:title(page),back:page==='hub'?null:{href:root,label:heading}})}${content}${['dialogue','journal'].includes(page)?assistant():''}</div>`;
 }
 function answer(value){
  if(session.extra){
   if(!value?.trim())return;
   const extra=[...session.extra,value];
   if(!save(data=>{
    if(JSON.stringify(data.extra)!==JSON.stringify(session.extra))return false;
    if(extra.length===extension.length){
     data.placement=placementResult(data.base,extra);
     delete data.extra;
    }else data.extra=extra;
   }))return;
   session={};
   return;
  }
  const q=assessment[session.answers.length];
  if(!q||(value===null?!q.audio:(!value?.trim()||(q.audio&&!session.heard))))return;
  const answers=[...session.answers,value];
  const done=answers.length===assessment.length;
  if(!save(data=>{
   if(JSON.stringify(data.answers||[])!==JSON.stringify(session.answers))return false;
   if(done){data.base=answers;data.placement=placementResult(answers);delete data.answers;}
   else data.answers=answers;
  }))return;
  session=done?{}:{started:true,answers};
 }
 document.addEventListener('submit',event=>{
  const form=event.target;
  if(!form.matches('.study-space [data-study-form]'))return;
  event.preventDefault();
  const fields=Object.fromEntries(new FormData(form));
  switch(form.dataset.studyForm){
   case 'assistant':
    if(!session.provider||session.pending||!fields.consent||!fields.prompt.trim())return;
    session.prompt=fields.prompt;
    requestSuggestion({provider:session.provider,level:store.read().placement?.level||'A1',language:getLanguage(),task:page==='dialogue'?'conversation':'feedback',text:fields.prompt,consent:true});
    return;
   case 'minutes':save(data=>{data.minutes=Number(fields.minutes);data.goal=fields.goal;});break;
   case 'placement':answer(fields.answer);break;
   case 'reply':speech.stop(true);evaluateReply(fields.answer);break;
   case 'guess':score(fields.answer);break;
   case 'edit':{
    if(!fields.text.trim())return;
    const journal=page==='journal';
    const key=session.edit??(journal?dayKey():crypto.randomUUID());
    if(!save(data=>{
     const items=journal?data.journal:data.notes;
     const previous=items[key];
     if(JSON.stringify(previous)!==JSON.stringify(store.read()[journal?'journal':'notes'][key]))return false;
     if(journal&&data.drafts?.[key]!==store.read().drafts?.[key])return false;
     const history=previous?.history||[];
     if(previous&&previous.text!==fields.text)history.push(previous.text);
     items[key]={...fields,history,at:Date.now()};
     if(journal&&data.drafts)delete data.drafts[key];
    }))return;
    session={edit:key};
   }
  }
  render();
 });
 document.addEventListener('input',event=>{
  const field=event.target;
  if(!field.closest('.study-space'))return;
  if(field.name==='text'){
   session.draft=field.value;
   if(page==='journal'){
    const key=session.edit??dayKey();
    const ok=store.save(data=>{
     if(data.drafts?.[key]!==store.read().drafts?.[key]||JSON.stringify(data.journal[key])!==JSON.stringify(store.read().journal[key]))return false;
     data.drafts??={};data.drafts[key]=field.value;
    });
    field.form.querySelector('[data-draft]').textContent=ok?L('Ноорог хадгалагдлаа','Draft saved'):L('Ноорог хадгалагдсангүй','Draft could not be saved');
   }
   field.form.querySelector('output').value=field.value.match(/\S+/g)?.length||0;
  }
  if(field.hasAttribute('data-find')) {
   const items=store.read()[page==='journal'?'journal':'notes'];
   for(const el of document.querySelectorAll('.study-space [data-study^="edit:"]')){
    const item=items[el.dataset.study.slice(5)];
    el.hidden=!(el.textContent+' '+item.text).toLowerCase().includes(field.value.toLowerCase());
   }
  }
 });
 document.addEventListener('change',event=>{
  if(!event.target.matches('.study-space [data-date]')||!event.target.value)return;
  session={edit:event.target.value};
  render();
 });
 document.addEventListener('click',event=>{
  const element=event.target.closest('.study-space [data-study]');
  if(!element)return;
  const [name,value]=element.dataset.study.split(':');
  switch(name){
   case 'assistant':session.assistant=true;requestSuggestion({task:'status'});return;
   case 'play':{
    speech.stop(true);
    const active=session;
    speak(element.dataset.text,Number(document.querySelector('[data-speed]')?.value||.85),()=>{
     if(page==='placement'&&session===active&&!session.heard){session.heard=true;render();}
    });
    return;
   }
   case 'stop':stopSpeaking();return;
   case 'reset':session.controller?.abort();speech.stop(true);stopSpeaking();session={};break;
   case 'advanced':
    if(!store.read().base){session={started:true};break;}
    if(save(data=>{if(data.extra||data.answers)return false;data.extra=[];}))session={};
    break;
   case 'restart':session={started:true};break;
   case 'skip':answer(null);break;
   case 'reveal':session.show=true;break;
   case 'miss':case 'remember':reviewWord(getState(),session.queue.shift().word.id,name==='remember');persist();react(name==='remember'?'ANSWER_CORRECT':'ANSWER_INCORRECT');session.show=false;break;
   case 'story':session={story:Number(value)};react('LESSON_STARTED');break;
   case 'storyAnswer':{
    const correct=session.options[value]===stories[session.story].answer;
    const completed=getState().advanced.stories??={};
    const first=correct&&!Object.hasOwn(completed,session.story);
    if(first){completed[session.story]=Date.now();persist();}
    react(correct?'LESSON_COMPLETED':'ANSWER_INCORRECT');
    session.feedback=correct?L('✓ Уншиж дууслаа','✓ Story complete')+(first?' · +20 XP':''):L('Дахин оролдоорой','Try again');
    break;
   }
   case 'topic':session.controller?.abort();session={topic:Number(value)};break;
   case 'mic':if(speech.isListening())speech.stop();else{stopSpeaking();speech.start(dialogues[session.topic][2+3*(session.step||0)]);}return;
   case 'next':speech.stop(true);session={topic:session.topic,step:(session.step||0)+1};break;
   case 'edit':session={edit:value};break;
   case 'delete':
    if(!confirm(L('Энэ тэмдэглэлийг устгах уу?','Delete this entry?')))return;
    if(save(data=>{
     const key=session.edit??dayKey();
     const collection=page==='journal'?'journal':'notes';
     if(JSON.stringify(data[collection][key])!==JSON.stringify(store.read()[collection][key]))return false;
     if(page==='journal'&&data.drafts?.[key]!==store.read().drafts?.[key])return false;
     delete data[page==='journal'?'journal':'notes'][key];
     if(page==='journal'&&data.drafts)delete data.drafts[key];
    }))session={};
    break;
   case 'export':{
    const items=store.read()[page==='journal'?'journal':'notes'];
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:'application/json'}));
    a.download=page+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    return;
   }
   case 'mode':session={mode:value};break;
   case 'listen-picture':{
    const active=session.question;
    speak(active.word.word,.85,()=>{
     if(session.question===active){session.heard=true;render();}
    });
    return;
   }
   case 'guess':
    if(session.mode==='audio-art'&&!session.heard)return;
    score(session.question.options[value]);break;
   case 'continue':session.seen.push(session.question.word.id);session.question=null;session.feedback=null;session.heard=false;break;
   case 'favorite':{
    const {id}=dailyChoice(baseWords);
    const favorites=getState().favorites;
    if(favorites.includes(id))favorites.splice(favorites.indexOf(id),1);else favorites.push(id);
    persist();break;
   }
   case 'advance':session.count=(session.count||0)+1;session.show=false;break;
   case 'timer':case 'finish':
    clearInterval(timer);
    session.elapsed=elapsed();
    if(name==='finish'||session.since)session.since=null;
    else{
     session.since=Date.now();
     timer=setInterval(()=>{
      const clock=document.querySelector('[data-clock]');
      if(clock)clock.textContent=Math.floor(elapsed()/1000)+' s';
     },500);
    }
    if(name==='finish'){
     session.finished=true;
     save(data=>data.focus.push({at:Date.now(),seconds:Math.floor(elapsed()/1000),words:session.count||0}));
    }
    break;
  }
  render();
 });
 window.addEventListener('pagehide',()=>speech.stop(true));
 return {render:view,leave,focusActive:()=>location.hash==='#learning3/focus'};
}
