import {esc, button, pageHeader, linkRow, progressBar} from './ui.js';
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
 function view(route) {
  const state=getState(), mn=state.settings.language==='mn', l=(a,b)=>mn?a:b;
  const {report,zone,tasks}=model();
  const {week,index,current,previous}=report;
  const control='<label class="report-zone">'+l('Цагийн бүс','Time zone')+' <select class="input" id="report-zone">'+zones.map(z=>'<option '+(z===zone?'selected':'')+'>'+esc(z)+'</option>').join('')+'</select></label>';
  if(route==='certificates'){
   const list=milestones(state);
   return pageHeader({title:l('Миний батламж','My certificates')})+
    (list.length?list.reverse().map(({n,at})=>`<article class="ew-certificate">${mascot('trophy')}<h2>English Words</h2><p>${l('Дотоод сургалтын батламж','Internal learning milestone')}</p><h3>${esc(getName()||l('Суралцагч','Learner'))}</h3><p>${n} ${l('англи үг сурлаа','English words learned')}</p><time>${new Date(at).toLocaleDateString(mn?'mn-MN':'en-GB')}</time>${button(l('Хэвлэх / PDF хадгалах','Print / Save PDF'),{action:'report-print'})}</article>`).join(''):linkRow('#learn',l('Эхний 5 үгээ сурч батламжаа нээгээрэй','Learn your first 5 words to unlock a certificate'),{ic:'award'}));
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
   `<table class="report-table"><thead><tr><th>${l('Үзүүлэлт','Activity')}</th><th>${l('Өмнөх','Last week')}</th><th>${l('Энэ','This week')}</th></tr></thead><tbody>${Object.keys(labels).map(k=>'<tr><th>'+labels[k][mn?0:1]+'</th><td>'+previous[k]+'</td><td>'+current[k]+'</td></tr>').join('')}</tbody></table>`+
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
