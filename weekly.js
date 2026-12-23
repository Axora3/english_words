import {esc, button, pageHeader, linkRow, progressBar} from './ui.js';
import {lessons} from './grammar-data.js';
import {getClient} from './cloud.js';
import {mascot} from './mascot.js';
import {collectSeason,readHome} from './rabbit-world.js';

const seasons = [
 ['Өвлийн тосгон','Winter village','❄'],
 ['Хаврын ой','Spring forest','✿'],
 ['Зуны аялал','Summer adventure','☀'],
 ['Намрын ургац','Autumn harvest','☙'],
 ['Суралцах баяр','Learning festival','✦']
];
const day = 86400000;
export function period(at, zone, formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'})) {
 const parts = formatter.formatToParts(at);
 const fields = Object.fromEntries(parts.map(p=>[p.type,Number(p.value)]));
 const {year,month,day:date}=fields;
 const stamp=Date.UTC(year,month-1,date);
 const monday=stamp-((new Date(stamp).getUTCDay()+6)%7)*day;
 const index=month===9 && date<=7 ? 4 : Math.floor(month%12/3);
 return {monday,stamp,index,season:(year+Number(month===12))+'-'+index};
}

export function weekSummary(state, now, zone, stories={}) {
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'});
 const {monday,season,index}=period(now,zone);
 const cache=new Map();
 function date(at) {
  if(!cache.has(at))cache.set(at,period(at,zone,formatter));
  return cache.get(at);
 }
 const earned=Object.values(state.learned).filter(x=>x.learnedAt<=now);
 function summarize(start) {
  const inside=at=>at<=now && date(at).monday===start;
  const reviews=state.reviews.filter(r=>inside(r.at));
  const practice=state.advanced.practice.filter(x=>inside(x.at));
  const tests=state.tests.filter(x=>inside(x.finishedAt)).flatMap(x=>x.answers.map((answer,i)=>({...answer,wordId:x.questions?.[i]?.id})));
  const attempts=[...reviews,...practice,...tests];
  return {
   learned:earned.filter(x=>inside(x.learnedAt)).length,
   reviewed:reviews.length,
   grammar:Object.values(state.grammar?.completed||{}).filter(x=>inside(x.at)).length,
   listening:practice.filter(x=>x.mode.startsWith('listening')||x.mode==='game-audio-art').length,
   speaking:state.advanced.speaking.filter(x=>inside(x.at)).length,
   stories:Object.values(stories).filter(at=>Number.isFinite(at)&&inside(at)).length,
   weak:new Set([...reviews.filter(x=>!x.correct).map(x=>x.id),...[...practice,...tests].filter(x=>!x.correct).map(x=>x.wordId)].filter(Boolean)).size,
   minutes:Math.round(state.advanced.time.filter(x=>inside(x.at)).reduce((n,x)=>n+x.seconds,0)/60),
   accuracy:attempts.length?Math.round(attempts.filter(a=>a.correct).length*100/attempts.length)+'%':'—'
  };
 }
 const activeDays=new Set(earned.map(x=>date(x.learnedAt)).filter(x=>x.season===season).map(x=>x.stamp));
 return {week:new Date(monday).toISOString().slice(0,10),current:summarize(monday),previous:summarize(monday-7*day),season,index,days:activeDays.size};
}

export function milestones(state, now=Date.now()) {
 const dates=Object.values(state.learned).map(x=>x.learnedAt).filter(at=>Number.isFinite(at)&&at>=0&&at<=now).sort((a,b)=>a-b);
 return [5,10,25,50,100,250,500,1000].filter(n=>dates.length>=n).map(n=>({n,at:dates[n-1]}));
}

export function grammarMilestones(state,now=Date.now()){
 const completed=state.grammar?.completed||{};
 return [...new Set(lessons.map(l=>l.level))].flatMap(level=>{
  const times=lessons.filter(l=>l.level===level).map(l=>completed[l.id]?.at);
  if(!times.every(t=>Number.isFinite(t)&&t>=0&&t<=now))return [];
  return [{level,n:times.length,at:Math.max(...times)}];
 });
}

// Locate the first instant of each local week, including daylight saving transitions.
export function weekBounds(now,zone){
 const {monday}=period(now,zone);
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'});
 return [-7,0,7].map(offset=>{
  const stamp=monday+offset*day;
  let lo=stamp-day,hi=stamp+day;
  while(hi-lo>1){
   const mid=Math.floor((lo+hi)/2);
   if(period(mid,zone,formatter).stamp<stamp)lo=mid;
   else hi=mid;
  }
  return new Date(hi).toISOString();
 });
}

export async function battleTotals(client,now,zone){
 const bounds=weekBounds(now,zone);
 return Promise.all([0,1].map(async index=>{
  const {data,error}=await client.rpc('ew_weekly_battles',{p_start:bounds[index],p_end:bounds[index+1]});
  if(error||!Number.isSafeInteger(data)||data<0)throw Error('battle-report-unavailable');
  return data;
 }));
}

export function createReports({getState,getName,scope,render,toast}) {
 const prefix=()=> 'ew-report-v1:'+(scope()||'guest')+':';
 const local=Intl.DateTimeFormat().resolvedOptions().timeZone;
 const zones=[...new Set(['Asia/Ulaanbaatar',local,'UTC','Asia/Hovd','Asia/Choibalsan'])];
 function read(key) {
  try {return localStorage.getItem(prefix()+key);} catch {return null;}
 }
 function model() {
  const preferred=read('zone');
  const zone=zones.includes(preferred)?preferred:local;
  const state=getState();
  const report=weekSummary(state,Date.now(),zone,state.advanced.stories);
  const {current,week,season,days}=report;
  const tasks=[
   {id:'week-'+week,done:Math.min(5,current.learned)+Math.min(5,current.reviewed),target:10},
   {id:'season-'+season,done:days,target:3}
  ];
  return {zone,report,tasks};
 }
 let request=null;
 function battleRow(l,week,zone){
  const user=scope();
  if(!user||user==='guest'||!navigator.onLine){request=null;return '';}
  const key=JSON.stringify([user,week,zone]);
  if(request?.key!==key){
   const active=request={key};
   getClient().then(client=>battleTotals(client,Date.now(),zone))
    .then(totals=>active.totals=totals)
    .catch(()=>active.failure=true)
    .finally(()=>{
     if(active!==request||scope()!==user)return;
     active.expires=Date.now()+60000;
     if(location.hash==='#weekly')render();
    });
  }
  const cells=request.totals?request.totals.map(n=>'<td>'+n+'</td>').join(''):
   '<td colspan="2">'+(request.failure?button(l('Дахин ачаалах','Retry'),{kind:'secondary',action:'report-retry'}):l('Уншиж байна…','Loading…'))+'</td>';
  return '<tr><th>'+l('Дууссан тулаан','Finished battles')+'</th>'+cells+'</tr>';
 }
 function view(route) {
  if(route!=='weekly'||request?.expires<Date.now())request=null;
  const state=getState(), mn=state.settings.language==='mn', l=(a,b)=>mn?a:b;
  const {report,zone,tasks}=model();
  const {week,index,current,previous}=report;
  const control='<label class="report-zone">'+l('Цагийн бүс','Time zone')+' <select class="input" id="report-zone">'+zones.map(z=>'<option '+(z===zone?'selected':'')+'>'+esc(z)+'</option>').join('')+'</select></label>';
  if(route==='certificates'){
   const list=[...milestones(state),...grammarMilestones(state)].sort((a,b)=>a.at-b.at);
   return pageHeader({title:l('Миний батламж','My certificates')})+
    (list.length?list.reverse().map(({n,at,level})=>`<article class="ew-certificate">${mascot('trophy')}<h2>English Words</h2><p>${l('Дотоод сургалтын батламж','Internal learning milestone')}</p><h3>${esc(getName()||l('Суралцагч','Learner'))}</h3><p>${level?esc(level)+' · '+n+' '+l('дүрмийн хичээл дуусгасан','grammar lessons completed'):n+' '+l('англи үг сурлаа','English words learned')}</p><p>${l('Энэ нь төхөөрөмж дээрх ахицын тэмдэглэл. Албан ёсны хэлний түвшин батлахгүй.','Local progress record only. This is not an accredited language qualification.')}</p><time>${new Date(at).toLocaleDateString(mn?'mn-MN':'en-GB')}</time>${button(l('Хэвлэх / PDF хадгалах','Print / Save PDF'),{action:'report-print'})}</article>`).join(''):linkRow('#learn',l('Эхний 5 үгээ сурч батламжаа нээгээрэй','Learn your first 5 words to unlock a certificate'),{ic:'award'}));
  }
  function task(i,title) {
   const {id,done,target}=tasks[i];
   const claimed=read(id)==='earned';
   return `<section class="report-task"><h2>${title}</h2><p>${Math.min(done,target)} / ${target}</p>${progressBar(done*100/target,{label:title})}${claimed?'<strong>'+l('Тэмдэг авсан','Badge earned')+'</strong>':button(l('Тэмдгээ авах','Claim badge'),{action:'report-claim:'+id,disabled:done<target})}</section>`;
  }
  if(route==='season'){
   const title=seasons[index][mn?0:1];
   const badges=[];
   try {
    for(let i=0;i<localStorage.length;i++){
     const key=localStorage.key(i);
     if(key?.startsWith(prefix()) && localStorage.getItem(key)==='earned')badges.push(key.slice(prefix().length));
    }
   }catch{}
   return `<div class="universe-hero season-${index}"><div><h1>${title}</h1><p>${l('Өдөр бүр шинэ үг сурч, улирлын тэмдгээ цуглуулаарай.','Collect seasonal badges by learning new words on different days.')}</p>${control}</div>${mascot('happy')}</div>
    <div class="report-grid">${task(1,l('3 өдөр шинэ үг сурч нөмрөг, чимэглэл авах','Learn on 3 days for a cape and ornament'))}${task(0,l('Энэ долоо хоногт 5 үг сурч, 5 удаа давтах','Learn 5 words and review 5 times this week'))}</div>
    ${linkRow('#inventory',l('Миний зүйлс','Inventory'),{ic:'star'})}
    <section class="panel"><h2>${l('Миний тэмдгүүд','My badges')}</h2>${badges.map(key=>'<p>'+esc(key.startsWith('week-')?'★ '+key.slice(5):seasons[Number(key.slice(-1))]?.[2]+' '+seasons[Number(key.slice(-1))]?.[mn?0:1]+' '+key.slice(7,11))+'</p>').join('')||'<p>—</p>'}</section>${linkRow('#challenges',l('Өдрийн сорил','Daily challenge'),{ic:'target'})}`;
  }
  const labels={learned:['Шинэ үг','New words'],reviewed:['Давталт','Reviews'],grammar:['Дүрмийн хичээл','Grammar lessons'],listening:['Сонсох','Listening'],speaking:['Ярих','Speaking'],minutes:['Минут','Minutes'],accuracy:['Нарийвчлал','Accuracy']};
  labels.weak=['Алдсан үг','Missed words'];
  labels.stories=['Өгүүллэг','Stories'];
  return pageHeader({title:l('Долоо хоногийн тайлан','Weekly report'),sub:week,actions:control})+
   `<table class="report-table"><thead><tr><th>${l('Үзүүлэлт','Activity')}</th><th>${l('Өмнөх','Last week')}</th><th>${l('Энэ','This week')}</th></tr></thead><tbody>${Object.keys(labels).map(k=>'<tr><th>'+labels[k][mn?0:1]+'</th><td>'+previous[k]+'</td><td>'+current[k]+'</td></tr>' ).join('')}${battleRow(l,week,zone)}</tbody></table>`+
   `<section class="report-task"><h2>${l('Дараагийн долоо хоног','Next week')}</h2><p>${current.weak?l('Алдсан үгээ давтвал зохих тоо','Missed words to revisit')+' · '+current.weak:!current.listening?l('Нэг өгүүллэг сонсоод асуултад хариулаарай.','Listen to a story and answer its question.'):!current.speaking?l('Нэг сэдвээр ярианы дасгал хийгээрэй.','Try a speaking exercise.'):l('Дараагийн дүрмийн хичээлээ үзээрэй.','Try the next grammar lesson.')}</p>
    ${linkRow(current.weak?'#weak':!current.listening?'#learning3/stories':!current.speaking?'#speaking':'#grammar',l('Эхлэх','Start'),{ic:'arrow-right'})}</section>`+
   button(l('Сургалтын тойм татах','Download study summary'),{action:'report-download',kind:'secondary'})+
   linkRow(current.reviewed<current.learned?'#learning3/smart':'#weak',l('Дараагийн долоо хоногт давтах үгс','Words to review next week'),{ic:'refresh'})+
   linkRow('#certificates',l('Батламж','Certificates'),{ic:'award'})+linkRow('#season',l('Улирлын сорил','Seasonal challenge'),{ic:'star'});
 }
 function save(key,value) {
  try {localStorage.setItem(prefix()+key,value);render();}
  catch {toast(getState().settings.language==='mn'?'Хадгалах боломжгүй':'Unable to save',true);}
 }
 document.addEventListener('change',e=>{if(e.target.id==='report-zone'&&zones.includes(e.target.value))save('zone',e.target.value);});
 document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action^="report-"]');
  if(!el)return;
  if(el.dataset.action==='report-retry'){request=null;render();return;}
  if(el.dataset.action==='report-download'){
   const {report,zone}=model(),link=document.createElement('a');
   const blob=new Blob([JSON.stringify({week:report.week,zone,current:report.current,previous:report.previous},null,2)],{type:'application/json'});
   link.href=URL.createObjectURL(blob);
   link.download='study-'+report.week+'.json';
   link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),1000);
   return;
  }
  if(el.dataset.action==='report-print'){
   const sheet=el.closest('.ew-certificate');
   sheet.classList.add('printing');
   window.print();
   sheet.classList.remove('printing');
   return;
  }
  const id=el.dataset.action.split(':')[1];
  const task=model().tasks.find(t=>t.id===id);
  if(!task||task.done<task.target||read(id))return;
  if(!id.startsWith('season-')){save(id,'earned');return;}
  const key='ew-rabbit-v1:'+(scope()||'guest');
  if(!navigator.locks){toast(getState().settings.language==='mn'?'Хадгалах боломжгүй':'Storage unavailable',true);return;}
  navigator.locks.request(key,()=>{
   if(key!=='ew-rabbit-v1:'+(scope()||'guest'))return;
   const {report,tasks}=model();
   if(tasks[1].id!==id||report.days<3)return;
   const home=readHome(localStorage.getItem(key));
   if(collectSeason(home,report.index))localStorage.setItem(key,JSON.stringify(home));
   save(id,'earned');
  }).catch(()=>toast(getState().settings.language==='mn'?'Хадгалж чадсангүй':'Could not save',true));
 });
 return {view};
}
