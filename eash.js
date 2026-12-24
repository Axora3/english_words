import {openReader} from './eash-reader.js';
import {subjects,archive as catalog,supplements} from './eash-catalog.js';
import {getClient} from './cloud.js';
import {esc} from './ui.js';
import {mascot} from './mascot.js';

const archive=catalog.filter(x=>x.status==='PDF_HASHED');
const symbols=['∑','Аа','En','λ','H₂','☘','⚖','⌛','◎','Я','ᠮ'];
const colors=['#5046af','#a34f39','#186d5a','#32589a','#86488b','#457324','#8c5915','#884061','#1c657e','#735139','#5046af'];
const button=(action,label,value='')=>`<button type="button" data-ea="${action}" value="${esc(value)}">${esc(label)}</button>`;
const select=(name,label,opts,current='')=>`<label>${label}<select name="${name}">${opts.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(current)?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
const unique=xs=>[...new Set(xs)];
const percent=r=>Math.round(100*r.raw/r.max);
const records=i=>archive.filter(x=>x.subject===i);
const subjectLink=i=>'#eash/'+i;
let session;
export function eashView(uid,lang){
 if(!session||session.uid!==uid||session.lang!==lang){session?.dispose();session=createSession(uid,lang);}
 const s=session;
 queueMicrotask(()=>s.mount());
 return '<section class="ea" lang="mn"></section>';
}

function createSession(uid,lang){
 let home,attempt,index=0,filter={},page=0,leaders=[],admin,timeout,saveTimer,loading=false,offset=0,error='',queue=Promise.resolve();
 const key='ew-eash:'+uid;
 const root=()=>session===api&&document.querySelector('.ea');
 const api={uid,lang,mount};
 function rpc(op,payload={}){
  const run=async()=>{
   if(!uid||session!==api||!navigator.onLine)throw Error();
   const client=await getClient();
   if(!client||(await client.auth.getSession()).data.session?.user.id!==uid)throw Error();
   const {data,error}=await client.rpc('ew_eash',{owner_id:uid,op,payload});
   if(error)throw error;
   return data;
  };
  queue=queue.then(run,run);
  return queue;
 }
 const history=()=>home?.history||[];
 function card(i){
  const rows=records(i),last=history().find(a=>home.papers?.some(p=>p.subject===i&&p.id===a.paper));
  return `<a class="ea-subject" href="${subjectLink(i)}"><b style="background:${colors[i]}" aria-hidden="true">${symbols[i]}</b><div><strong>${i===10?'Монгол хэл бичиг · МХБШ':subjects[i]}</strong><small>${rows.length?rows.filter(x=>x.status==='PDF_HASHED').length+' PDF · '+rows.length+' бүртгэл':'Архив бүртгэгдээгүй'}${last?' · Сүүлд '+percent(last.result)+'%':''}</small></div><span>→</span></a>`;
 }
 function dashboard(){
  const last=history()[0],day=n=>new Date(n).toLocaleDateString('mn-MN',{timeZone:'Asia/Ulaanbaatar'});
  const done=history().filter(a=>day(a.finished)===day(Date.now())).reduce((t,a)=>t+a.result.correct+a.result.wrong,0);
  const featured=home?.papers?.find(x=>x.subject===0);
  const weak=home?.papers?.find(x=>x.subject!==11&&home.weak?.some(w=>w.paper===x.id));
  return `<header class="ea-hero"><div><h1>ЭЕШ бэлтгэл · Beta</h1><p>2026 оны шалгалтын ${archive.filter(x=>x.status==='PDF_HASHED').length} PDF-ийг БҮТ-ийн сайтаас нээгээрэй.</p><a href="#eash/archive">Материалын архив →</a></div>${mascot('reading')}</header>
   ${home?`<article class="ea-today" data-paper="${featured?.id||''}">
   <div><h2>Өнөөдөр · ${done} / ${home.goal}</h2><progress value="${Math.min(done,home.goal)}" max="${home.goal}"></progress>
   <p>${last?'Сүүлийн сорил · '+percent(last.result)+'%':'Хичээлээ сонгон эхний сорилоо өгөөрэй.'}</p></div>
   <div class="ea-row">${featured&&!home.active?button('start','Өдрийн сорил · Математик','daily'):''}
   ${weak?`<a href="#eash/${weak.subject}">Алдаагаа давтах · ${subjects[weak.subject]}</a>`:''}
   <a href="#eash/me">Бэлтгэлийн календарь →</a></div></article>`:''}
   <p>Дараагийн шалгалтын огноо баталгаажаагүй байна.</p>
   <h2>Хичээлүүд</h2><div class="ea-grid">${subjects.slice(0,10).map((_,i)=>card(i)).join('')}</div>
   <h2>Тусдаа шалгалт</h2>${card(10)}`;
 }
 function archiveView(i){
  const field=(k,l,values)=>select(k,l,[['','Бүгд'],...values],filter[k]);
  const values=k=>unique(archive.filter(x=>i==null||x.subject===i).map(r=>r[k])).sort((a,b)=>k==='year'?b-a:String(a).localeCompare(b)).map(v=>[v,v]);
  return `<h2>Шалгалтын архив</h2><p>БҮТ-ийн эх файл шинэ цонхонд нээгдэнэ. Зөвхөн шалгасан файл харагдана. Өмнөх онуудын архив дутуу.</p>
      ${i==null||i===1?`<details><summary>Монгол хэл · Он тодорхойгүй · ESIS</summary><p>Хариултын тайлбарыг хараат бусаар баталгаажуулаагүй.</p><div class="ea-row">${supplements.map(x=>`<a target="_blank" rel="noopener noreferrer" href="${esc(x.url)}">${x.variant} хувилбар · PDF ↗</a>`).join('')}</div></details>`:''}
<div class="ea-row ea-filter" id="ea-filter"><label>Хайх<input name="text" type="search" value="${esc(filter.text||'')}"></label>
   ${i==null?field('subject','Хичээл',subjects.map((x,j)=>[j,x])):''}
   ${field('year','Он',values('year'))}${field('variant','Хувилбар',values('variant'))}
   ${field('type','Шалгалт',[['main','Элсэлтийн шалгалт'],['mhb','МХБШ']])}
   ${field('material','Материал',[['tasks','Даалгавар'],['key','Түлхүүр'],['pdf','Нээгдэх PDF'],['sample','Нээлттэй даалгавар'],['blueprint','Блюпринт']])}
   ${field('verified','Хариулт',[['yes','Баталгаатай'],['no','Шалгаагүй']])}
   ${field('online','Онлайн тест',[['yes','Боломжтой'],['no','Боломжгүй']])}</div>
   <div id="ea-list" aria-live="polite">${list(i)}</div>`;
 }
 function list(i){
  const rows=archive.filter(x=>(i==null||i===x.subject)&&[x.title,subjects[x.subject],x.year,x.variant].join(' ').toLowerCase().includes((filter.text||'').trim().toLowerCase())&&
   Object.entries({...x,type:x.subject===10?'mhb':'main',material:filter.material==='pdf'&&x.status==='PDF_HASHED'?'pdf':x.kind,verified:'no',online:'no'}).every(([k,v])=>!filter[k]||filter[k]===String(v)));
  return rows.length?`<p class="ea-count">${rows.length} бүртгэл · ${page*6+1}–${Math.min(rows.length,page*6+6)}</p>`+rows.slice(page*6,page*6+6).map(x=>`<article class="ea-record"><div><small>${x.year} · ${subjects[x.subject]||'Нэгдсэн'} · ${x.variant==='—'?'Хувилбар тодорхойгүй':esc(x.variant)+' хувилбар'}</small><strong>${esc(x.title)}</strong></div><a target="_blank" rel="noopener noreferrer" href="${esc(x.url)}">${x.status==='PDF_HASHED'?'БҮТ · PDF':x.status==='METADATA_ONLY'?'БҮТ-ийн сан':'Веб архив'} ↗</a>${x.approved&&x.pages?button('reader','PDF үзэх',x.id):''}</article>`).join('')+`<div class="ea-row">${page?button('prev','Өмнөх'):''}${page+1} / ${Math.ceil(rows.length/6)}${(page+1)*6<rows.length?button('next','Дараах'):''}</div>`:'<p>Энэ сонголтод бүртгэл алга.</p>'+button('reset','Шүүлтүүр арилгах');
 }
 function paperView(p){
  const start=(mode,label)=>button('start',label,mode);
  return `<article data-paper="${p.id}"><h3>${esc(p.title)} · ${p.size} асуулт</h3>
  <div class="ea-row">${start('practice','Дадлага')}${p.seconds?start('timed',p.seconds+' секунд'):''}${start('random','Санамсаргүй')}${start('daily','Өдрийн сорил')}
  ${home.saved?.some(x=>x.paper===p.id)?start('saved','Хадгалсан'):''}${history().some(x=>x.paper===p.id&&(x.result.wrong||x.result.blank))?start('mistakes','Алдаагаа давтах'):''}</div>
  ${p.topics?.length?`<div class="ea-row">${select('topic','Сэдэв',p.topics.map(x=>[x,x]))}${start('topic','Сэдвээр бодох')}</div>`:''}
  <details><summary>Тэмцээн · Интернет шаардлагатай</summary><div class="ea-row">${select('capacity','Баг',[[2,'1 × 1'],[4,'2 × 2'],[6,'3 × 3']])}${start('quick','Өрсөлдөгч хайх')}${start('private','Хувийн өрөө')}</div></details></article>`;
 }
 function subject(i){
  const papers=home?.papers?.filter(p=>p.subject===i)||[];
  return `<h1>${i===10?'Монгол хэл бичгийн шалгалт':subjects[i]}</h1>
   <p>${i===10?'10, 11, 12-р ангийн эх материалыг доороос сонгоорой. ':''}${home&&!papers.length?'Дадлагын асуултууд хяналтад байна.':''} Хугацаатай сорилд интернет хэрэгтэй.</p>
   ${!home?.active?papers.map(paperView).join(''):''}${archiveView(i)}`;
 }
 function studyCalendar(rows){
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ulaanbaatar'});
  const day=fmt.format(Date.now()),[year,month]=day.split('-').map(Number);
  const first=Date.UTC(year,month-1,1),offset=(new Date(first).getUTCDay()+6)%7;
  const last=new Date(Date.UTC(year,month,0)).getUTCDate();
  const days=Array.from({length:last},(_,i)=>{
   const iso=fmt.format(first+i*86400000);
   const total=rows.filter(x=>fmt.format(Date.parse(x.finished))===iso).length;
   return `<span role="listitem" aria-label="${iso} · ${total} сорил" ${iso===day?'aria-current="date"':''} class="${total?'studied':''}">${i+1}${total?'<small>'+total+'</small>':''}</span>`;
  });
  return `<h2>${year} оны ${month} сар</h2><p>Сүүлийн 50 сорилоос тухайн өдөр дуусгасан тоо</p>
   <div class="ea-calendar" role="list" aria-label="Суралцсан өдрүүд">${['Да','Мя','Лх','Пү','Ба','Бя','Ня'].map(x=>'<b aria-hidden="true">'+x+'</b>').join('')}${'<i aria-hidden="true"></i>'.repeat(offset)}${days.join('')}</div>`;
 }
 function personal(){
  const rows=history(),week=rows.filter(x=>Date.now()-Date.parse(x.finished)<604800000);
  const date=x=>new Date(x).toLocaleDateString('mn-MN',{timeZone:'Asia/Ulaanbaatar'});
  const daily=rows.filter(x=>date(x.finished)===date(Date.now())).reduce((s,x)=>s+x.result.correct+x.result.wrong,0);
  const weak=rows.filter(x=>x.result.wrong+x.result.blank).sort((a,b)=>percent(a.result)-percent(b.result))[0];
  const dates=unique(rows.map(x=>date(x.finished)));
  let streak=0;
  while(dates.includes(date(Date.now()-86400000*streak)))streak++;
  const badges=[rows.length&&'Анхны сорил',rows.some(x=>x.result.raw===x.result.max)&&'Бүтэн оноо',streak>1&&streak+' өдөр дараалан'].filter(Boolean);
  const name=x=>esc(home.papers?.find(p=>p.id===x.paper)?.title||'Сорил');
  return `<h1>Миний ахиц</h1><div class="ea-row">${(home.awards||[]).slice(-7).map(k=>'<strong>'+esc(k.startsWith('perfect-')?(subjects[Number(k.slice(8))]||'Холимог')+' · 100%':k==='winner'?'Анхны ялалт':k.startsWith('daily-')?'Өдрийн сорил · '+k.slice(6):'7 хоног · '+k.slice(5))+'</strong>').join('')}</div><p>Өнөөдөр ${daily} / ${home.goal} асуулт · Сүүлийн 7 хоногт ${week.length} сорил</p>
  <div class="ea-row"><label>Өдрийн зорилго<input name="goal" type="number" min="1" max="100" value="${home.goal}"></label>${button('goal','Хадгалах')}</div>
  <h2>Өнөөдрийн төлөвлөгөө</h2><p>${weak?name(weak)+' · Алдаагаа давтаарай.':'Хичээлээсээ өдрийн сорил сонгоорой.'} ${Math.max(0,home.goal-daily)} асуулт үлдлээ.</p>
  <p>${badges.join(' · ')}</p>
  ${home.weak?.length?'<h2>Давтах сэдэв</h2>'+home.weak.map(w=>`<p>${name(w)} · ${esc(w.topic)} (${w.misses})</p>`).join(''):''}
  ${studyCalendar(rows)}<h2>Түүх · Сүүлийн 50 сорил</h2>${rows.map(x=>`<article>${date(x.finished)} · ${name(x)}<progress max="100" value="${percent(x.result)}" aria-label="Оноо"></progress>${button('read',percent(x.result)+'% · Хариу',x.id)}</article>`).join('')||'Одоогоор үр дүн алга.'}`;
 }
 function answerText(v){
  return esc(Array.isArray(v)?v.join(', '):v&&typeof v==='object'?Object.entries(v).map(([k,a])=>k+' → '+a).join(', '):v||'—');
 }
 function controls(q,answer){
  if(q.kind==='matching')return q.prompts.map((k,i)=>select('match'+i,esc(k),[['','Сонгох'],...q.options.map(o=>[o,o])],answer?.[k])).join('');
  if(q.kind==='multiple')return q.options.map(o=>`<label class="ea-option"><input type="checkbox" name="answer" value="${esc(o)}" ${Array.isArray(answer)&&answer.includes(o)?'checked':''}>${esc(o)}</label>`).join('');
  return `<label>Хариулт<input name="answer" maxlength="120" value="${esc(answer)}"></label>`;
 }
 function exam(){
  const a=attempt,r=a.result;
  if(a.waiting)return `<h1>Тэмцээн</h1><p role="status">${a.room?'Өрөөний код · '+a.room:'Бусад тоглогчийг хүлээж байна…'}</p>${a.room?button('cancel','Хайлт цуцлах'):''}`;
  const q=a.items[index],answer=a.answers[q.n]??'';
  if(r)return `<header><div><h1>${r.raw} / ${r.max} · ${percent(r)}%</h1><p>Түүхий оноо · ${r.seconds} сек</p><p>Зөв ${r.correct} · Буруу ${r.wrong} · Хоосон ${r.blank}</p><strong>+${a.xp} XP · +${a.xp/5} зоос</strong>
   ${r.margin!=null?(r.margin===0?' Тэнцлээ':r.margin>0?' Ялалт':' Ялагдал'):r.pending?' Дүн хүлээгдэж байна':''}</div>${mascot('happy')}</header>
   ${a.items.map((x,j)=>`<article><strong>${x.n}. ${esc(x.text)}</strong><p>${esc(x.topic||'')} · Таны хариу ${answerText(a.answers[x.n])} · Зөв хариу ${answerText(r.review[j].key)}</p>${button('save','Хадгалах',x.n)} ${button('report','Алдаа мэдээлэх',x.n)}</article>`).join('')}${button('back','Хичээл рүү буцах')}`;
  return `<h1>${esc(a.title)}</h1><div class="ea-row"><strong>${index+1} / ${a.items.length}</strong><time role="timer"></time><span id="ea-state" role="status">${navigator.onLine?'Холбогдсон':'Офлайн'}</span></div>
  <progress aria-label="Хариулсан" value="${Object.values(a.answers).filter(Boolean).length}" max="${a.items.length}"></progress>
  <div class="ea-row">${a.items.map((x,j)=>button('index',(a.flags[x.n]?'⚑ ':'')+x.n+(a.answers[x.n]?' ✓':''),j)).join('')}</div>
  <fieldset><legend>${q.n}. ${esc(q.text)}</legend>${q.passage?`<p ${q.vertical?'style="writing-mode:vertical-lr;max-height:320px;overflow:auto"':''}>${esc(q.passage)}</p>`:''}${q.kind==='single'?q.options.map(o=>`<label class="ea-option"><input type="radio" name="answer" value="${esc(o)}" ${answer===o?'checked':''}>${esc(o)}</label>`).join(''):controls(q,answer)}</fieldset>
  <div class="ea-row">${button('flag',a.flags[q.n]?'Тэмдэг арилгах':'⚑ Тэмдэглэх')}${index?button('index','Өмнөх',index-1):''}${index<a.items.length-1?button('index','Дараах',index+1):''}${!a.deadline&&!a.room?button('offline','Офлайн хадгалах'):''}${button('finish','Дуусгах')}${a.room?button('surrender','Бууж өгөх'):''}</div>`;
 }
 let section,subjectId;
 function mount(){
  if(!root())return;
  const next=location.hash.split('/')[1]||'';
  if(section!==next){section=next;page=0;filter={};attempt=null;admin=null;error='';}
  subjectId=/^(10|[0-9])$/.test(section)?Number(section):null;
  draw();
  if(uid&&!home&&!loading){
   if(!navigator.onLine){
    try{
     const saved=JSON.parse(localStorage.getItem(key+':practice')),d=JSON.parse(localStorage.getItem(key));
     if(saved&&!saved.deadline&&!saved.result&&!saved.room&&!saved.waiting&&Array.isArray(saved.items)&&saved.items.length&&saved.items.every(x=>Number.isInteger(x.n))){
      attempt=saved;if(d?.id===saved.id){attempt.answers=d.answers;attempt.flags=d.flags;}
      draw();return;
     }
    }catch{}
   }
   act('refresh');
  }
 }
 function draw(){
  clearTimeout(timeout);
  const el=root();if(!el)return;
  const nav=`<nav aria-label="ЭЕШ"><a href="#languages">← ${lang==='mn'?'Хэл сурах':'Courses'}</a><a href="#eash">Хичээл</a><a href="#eash/archive">Архив</a>${home?'<a href="#eash/battle">Тэмцээн</a><a href="#eash/me">Миний ахиц</a><a href="#eash/rank">Эрэмбэ</a>':''}${home?.admin?'<a href="#eash/admin">Удирдах</a>':''}</nav>`;
  const rank=()=>`<h1>ЭЕШ · Тоглоомын XP</h1><p>Зөвхөн сайн дураар нэгдсэн тоглогчид. Албан ёсны оноо биш.</p>${button('visible',home.visible?'Жагсаалтаас гарах':'Нууц нэрээр нэгдэх')}
  <div class="ea-row">${select('scope','Хугацаа',[['all','Бүх үе'],['week','7 хоног'],['month','30 хоног'],['battle','Тэмцээн'],['friends','Найзууд']],scope)}
  ${select('subject','Хичээл',[['','Бүгд'],...subjects.map((s,i)=>[i,s])],rankSubject)}${button('leaders','Харах')}</div>
  <ol class="ea-leaders">${leaders.map(x=>`<li>${esc(x.player)} · ${x.xp} XP</li>`).join('')}</ol>${searched&&!leaders.length?'Энэ шүүлтүүрт оноотой оролцогч алга.':''}`;
  function reviewPanel(){
   if(!admin?.questions)return '';
   const rows=admin.questions,normalize=q=>String(q.text).toLowerCase().replace(/\d+/g,'#').replace(/\s+/g,' ');
   const canReview=['DRAFT','NEEDS_REVIEW'].includes(admin.status);
   return `<h2>${esc(admin.title)}</h2><p>${esc(admin.source)} · ${esc(admin.status)}</p>
    <div class="ea-row">${select('reviewTopic','Сэдэв',[['','Бүгд'],...unique(rows.map(q=>q.topic||'')).map(t=>[t,t])])}
    ${select('level','Түвшин',[['','Бүгд'],['easy','Хялбар'],['medium','Дунд'],['hard','Хүнд'],['unknown','Тогтоогоогүй']])}</div>
    <div class="ea-items">${rows.map((q,i)=>{
     const r=admin.reviews?.[q.n];
     return `<article data-topic="${esc(q.topic||'')}" data-level="${esc(r?.difficulty||'unknown')}">
      <label><input type="checkbox" name="mark" value="${i}"> №${esc(q.n)} · ${esc(q.topic||'')} · ${esc(r?.state||admin.status)}</label>
      <p>${esc(q.text)}</p><p>${esc((q.options||[]).join(' / '))}</p>
      <strong>Түлхүүр · ${esc(JSON.stringify(q.key))}</strong>
      <p>${esc(q.proof||'')} ${esc(r?.reference||'')} ${esc(r?.notes||'')}</p>
      ${rows.some(x=>x!==q&&normalize(q)===normalize(x))?'⚠ Ижил загвар илэрсэн':''}
     </article>`;
    }).join('')}</div>
    ${canReview?`<div class="ea-row">${button('markAll','Харагдаж буйг сонгох')}
     ${select('difficulty','Үнэлгээ',[['easy','Хялбар'],['medium','Дунд'],['hard','Хүнд']])}
     <label>Эх сурвалж<input name="reference"></label><label>Хяналтын тэмдэглэл<input name="notes"></label>
     ${button('review','Дахин шалгах','NEEDS_REVIEW')}${button('review','Татгалзах','REJECTED')}
     ${admin.teacher?button('review','Багшаар батлах','TEACHER_VERIFIED'):''}</div>
     <label><input type="checkbox" name="rights"> Дахин ашиглах эрхийг шалгасан</label>
     <p>Доорх JSON-д асуулт, түлхүүрийг засаж хадгалбал багцын бүх баталгаажуулалт хүчингүй болно.</p>`:''}`;
  }
  const manage=()=>`<h1>Материалын удирдлага</h1><p>Эх сурвалж, хувилбар, түлхүүр, ашиглах эрхийг шалгасны дараа батална. Засвар хийхдээ эхлээд нооргийг харна уу.</p>${button('list','Материал, тайлан, түүх')}${admin?.papers?select("adminSubject","Хичээл",[["","Бүгд"],...subjects.map((x,i)=>[i,x])]):""}${reviewPanel()}<div class="ea-review">${admin?.papers?.map(p=>button('preview',p.title+' · '+p.status,p.id)).join('')||''}</div>${admin?.papers?`<details><summary>Тайлан ба түүх</summary><pre>${esc(JSON.stringify({reports:admin.reports,audit:admin.audit},null,2))}</pre></details>`:""}
   <label>Материалын JSON<textarea rows="9" name="json">${esc(draft)}</textarea></label>
   <div class="ea-row">${['draft','preview','edit','verify','publish','archive'].map((x,i)=>button('admin',['Ноорог','Харах','Засах','Батлах','Нийтлэх','Архивлах'][i],x)).join('')}</div>`;
  const battle=()=>`<h1>Тэмцээн</h1><p>Чансаат горим түр хаалттай. Хоёр баг ижил асуултад нэгэн зэрэг хариулна. Бүх тоглогч нэгдэхэд хугацаа эхэлнэ.</p>
   ${home.active?'':`<div class="ea-row"><label>Өрөөний код<input name="room" autocomplete="off"></label>${button('start','Нэгдэх','join')}</div>
   <h2>Өрөө нээх</h2><label>Найзын код · 1 × 1<input name="friend"></label>
   ${(home.invites||[]).map(id=>button('invited','Урилгыг хүлээн авах',id)).join('')}${(home.papers||[]).map(p=>`<article data-paper="${p.id}"><h3>${esc(p.title)}</h3><div class="ea-row">${select('capacity','Тоглогчид',[[2,'1 × 1'],[4,'2 × 2'],[6,'3 × 3']])}${button('start','Хурдан хайлт','quick')}${button('start','Хувийн өрөө','private')}${button('start','Найзаа урих','friend')}</div></article>`).join('')||'<p>Баталгаажсан багц одоогоор алга.</p>'}`}`;
  const body=attempt?exam():home&&section==='battle'?battle():section==='archive'?archiveView():subjectId!=null?subject(subjectId):home&&section==='me'?personal():home&&section==='rank'?rank():home?.admin&&section==='admin'?manage():dashboard();
  el.innerHTML=nav+'<p class="ea-note">Beta · ЭЕШ-д бэлтгэх дадлага — Албан ёсны шалгалтын материал биш</p>'+`<div role="status" id="ea-msg">${error?esc(error)+(error.startsWith('Хүсэлтийг')?' '+button('refresh','Дахин холбох'):''):loading?'Ачаалж байна…':''}</div>`+
   (!uid?'<p><a href="#account">Нэвтрэх</a> · Бүртгэлтэй хэрэглэгчдэд үнэгүй</p>':home?.active&&!attempt?button('read','Дуусаагүй сорил руу очих',home.active):'')+
   body+(home&&!attempt&&!home.active&&!section?`<div class="ea-row"><label>Хувийн өрөөний код<input name="room"></label>${button('start','Нэгдэх','join')}</div>`:'');
  el.onclick=e=>{const b=e.target.closest('[data-ea]');if(b?.dataset.ea==='markAll'){el.querySelectorAll('[name=mark]').forEach(x=>x.checked=!x.closest('article').hidden);return;}
   if(b)act(b.dataset.ea,b.value,b);};
  el.oninput=e=>{
   const f=e.target;
   if(f.closest('#ea-filter')){filter[f.name]=f.value;page=0;el.querySelector('#ea-list').innerHTML=list(subjectId);}
   if(f.name==='adminSubject')el.querySelectorAll('[data-ea=preview]').forEach((b,i)=>b.hidden=!!f.value&&String(admin.papers[i].subject)!==f.value);
   if(['reviewTopic','level'].includes(f.name))el.querySelectorAll('.ea-items article').forEach(row=>{
    row.hidden=!!((input('reviewTopic')&&input('reviewTopic')!==row.dataset.topic)||(input('level')&&input('level')!==row.dataset.level));
   });
   if(f.name==='json')draft=f.value;
   if((f.name==='answer'||f.name.startsWith('match'))&&attempt){
    const q=attempt.items[index];
    if(q.kind==='matching')attempt.answers[q.n]=Object.fromEntries(q.prompts.map((k,i)=>[k,input('match'+i)]).filter(([,v])=>v));
    else if(q.kind==='multiple')attempt.answers[q.n]=[...el.querySelectorAll('[name=answer]:checked')].map(c=>c.value);
    else attempt.answers[q.n]=f.value;
    el.querySelector('progress').value=Object.values(attempt.answers).filter(Boolean).length;
    autosave();
   }
  };
  if(attempt?.waiting&&!error)timeout=setTimeout(()=>act('read',attempt.id),3000);
  else if(attempt?.deadline&&!attempt.result)tick();
 }
 function tick(){
  const clock=root()?.querySelector('time');if(!clock)return;
  const left=Math.max(0,Math.ceil((Date.parse(attempt.deadline)-Date.now()-offset)/1000));
  clock.textContent=left+' сек';
  if(left===30||left===10)status(left+' секунд үлдлээ');
  if(left>0)timeout=setTimeout(tick,1000);
  else if(!loading&&!error)timeout=setTimeout(()=>act('read',attempt.id),300);
 }
 function status(s){const e=root()?.querySelector('#ea-state');if(e)e.textContent=s;}
 const input=name=>root()?.querySelector('[name="'+name+'"]')?.value;
 let scope='all',rankSubject='',searched=false,draft='';
 function snapshot(a){return {id:a.id,answers:{...a.answers},flags:{...a.flags}};}
 function autosave(){
  clearTimeout(saveTimer);
  const a=attempt,data=snapshot(a);
  try{localStorage.setItem(key,JSON.stringify(data));}catch{status('Төхөөрөмжид хадгалж чадсангүй');}
  saveTimer=setTimeout(async()=>{
   try{
    const saved=await rpc('answer',data);
    if(saved.result||saved.waiting){if(a===attempt)await act('read',a.id);return;}
    try{
     // A confirmed save must not overwrite newer edits after another device reconnects.
     if(localStorage.getItem(key)===JSON.stringify(data)){
      if(!a.deadline&&JSON.parse(localStorage.getItem(key+':practice'))?.id===a.id)
       localStorage.setItem(key+':practice',JSON.stringify(saved));
      localStorage.removeItem(key);
     }
    }catch{}
    if(a===attempt)status('Хадгаллаа');
   }
   catch{if(a===attempt)status('Сервертэй холбогдоогүй');}
  },350);
 }
 async function act(action,value,b){
  if(loading||!root())return;
  if(action==='reader')return openReader(archive.find(x=>x.id===value&&x.approved));
  const where=section;
  loading=true;error='';
  const msg=root().querySelector('#ea-msg');if(msg)msg.textContent='Ачаалж байна…';
  try{

   if(action==='offline'&&!attempt.deadline&&!attempt.result&&!attempt.room){
    localStorage.setItem(key+':practice',JSON.stringify(attempt));error='Офлайн хадгаллаа. Дүнг холбогдсоны дараа гаргана.';
   }
   if(action==='reset'){filter={};page=0;}
   if(action==='prev')page--;
   if(action==='next')page++;
   if(action==='index')index=Number(value);
   if(action==='flag'){const n=attempt.items[index].n;attempt.flags[n]=!attempt.flags[n];autosave();}
   if(action==='back'){attempt=null;home=await rpc('home');}
   if(action==='refresh'||action==='goal'||action==='visible'){
    if(action!=='refresh')await rpc('settings',action==='goal'?{goal:Number(input('goal'))}:{visible:!home.visible});
    home=await rpc('home');
    if(action==='visible')leaders=[];if(action==='refresh'&&!home.active&&attempt&&!attempt.result)attempt=null;
    if(home.active&&action==='refresh'){action='read';value=home.active;}
   }
   if(action==='leaders'){
    scope=input('scope');rankSubject=input('subject');
    leaders=await rpc('leaders',{mode:scope,subject:rankSubject||null});searched=true;
   }
   if(action==='review'){
    const entries=[...root().querySelectorAll('article:not([hidden]) [name=mark]:checked')].map(x=>({
     item:admin.questions[Number(x.value)],state:value,notes:input('notes'),reference:input('reference'),difficulty:input('difficulty')
    }));
    if(!entries.length||!input('notes').trim()||!input('reference').trim()){error='Асуултаа сонгож, эх сурвалж болон тэмдэглэлээ бичээрэй.';return;}
    await rpc('admin',{paper:admin.id,mode:'review',entries});
    action='preview';value=admin.id;
   }
   if(action==='preview'){draft=JSON.stringify({paper:value});action='admin';value='preview';}
   if(action==='admin'||action==='list'){
    admin=await rpc('admin',action==='list'?{mode:'list'}:{...JSON.parse(draft),mode:value,rights:!!root().querySelector('[name=rights]:checked')});
    if(action==='admin'&&value==='preview')draft=JSON.stringify({paper:admin.id,questions:admin.questions},null,2);
    if(action==='admin'&&value==='draft')draft=JSON.stringify({paper:admin},null,2);
   }
   if(action==='report'||action==='save'){
    const detail=action==='report'?window.prompt('Алдааг тайлбарлана уу'):null;
    if(action==='report'&&!detail)return;
    await rpc(action,{paper:attempt.paper,n:Number(value),detail:value+'. '+detail});
    error='Хадгаллаа';home=await rpc('home');
   }
   if(action==='invited'){root().querySelector('[name=room]').value=value;action='start';value='join';}
   if(['start','read','finish','surrender','cancel'].includes(action)){
    const block=b?.closest('article');
    const payload=action==='start'?{paper:block?.dataset.paper,mode:value,topic:block?.querySelector('[name=topic]')?.value,
     friend:input('friend')?.trim(),capacity:Number(block?.querySelector('[name=capacity]')?.value||2),room:input('room')?.trim()}:action==='read'?{id:value}:snapshot(attempt);
    if(action==='finish'||action==='surrender')clearTimeout(saveTimer);
    const a=await rpc(action,payload);
    if(a.cancelled||a.result)home=await rpc('home');
    else home.active=a.id;
    if(where!==section)return;
    if(a.cancelled){attempt=null;return;}
    offset=Date.parse(a.now)-Date.now();
    if(a.id!==attempt?.id)index=0;
    attempt=a;
    if(a.result){try{if(JSON.parse(localStorage.getItem(key))?.id===a.id)localStorage.removeItem(key);if(JSON.parse(localStorage.getItem(key+':practice'))?.id===a.id)localStorage.removeItem(key+':practice');}catch{}}
    else if(!a.waiting){
     try{const d=JSON.parse(localStorage.getItem(key));if(d?.id===a.id&&!a.deadline){a.answers=d.answers;a.flags=d.flags;autosave();}}catch{}
    }
   }
  }catch(e){
   error=e.message==='empty'?'Тохирох асуулт алга.':'Хүсэлтийг гүйцэтгэж чадсангүй. Холболт болон серверийн тохиргоог шалгана уу.';
  }finally{loading=false;draw();if(['next','prev','reset'].includes(action))root()?.querySelector('#ea-list')?.scrollIntoView({block:'start'});if(action==='index')root()?.querySelector('fieldset input,fieldset select')?.focus();}
 }
 const reconnect=()=>{if(root()&&uid)act('refresh');};
 window.addEventListener('online',reconnect);
 api.dispose=()=>{clearTimeout(timeout);clearTimeout(saveTimer);window.removeEventListener('online',reconnect);};
 return api;
}
