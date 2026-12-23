import {button, esc, linkRow, notice, progressBar} from './ui.js';
import {mascot} from './mascot.js';
import {watchArena,settlement} from './arena-live.js';
import {getClient} from './cloud.js';
import {landscape} from './rabbit-world-art.js';

export const communityRoutes=['arena','rooms','study','friends','leagues','conquest'];
const landNames=[['Ногоон хөндий','Green valley'],['Ойн тосгон','Forest village'],['Уулын суурин','Mountain settlement'],['Арлын тосгон','Island village'],['Мэдлэгийн хот','Knowledge city']];
const tiers=[['Хүрэл','Bronze',0],['Мөнгө','Silver',1050],['Алт','Gold',1150],['Маргад','Emerald',1300],['Алмаз','Diamond',1500]];
const modeNames={team:['Багийн тэмцээн','Team battle'],group:['Хүн бүр өөрийн төлөө','Free for all'],duel:['Хосын тэмцээн','Duel'],study:['Хамт сурах','Study together']};
const action=(name,label,value='',kind='secondary',disabled=false)=>button(label,{type:'button',kind,disabled,attrs:`data-community="${name}" data-value="${esc(value)}"`});
const box=(title,body)=>`<section class="arena-box"><h2>${title}</h2>${body}</section>`;
const line=(label,body)=>`<div class="arena-line"><span>${label}</span><div>${body}</div></div>`;
const field=(label,name,length)=>`<label>${label}<input name="${name}" class="input" required maxlength="${length}" autocomplete="off"></label>`;
const choose=(label,name,items)=>`<label>${label}<select name="${name}" class="input">${items.map(([id,text])=>'<option value="'+id+'">'+text+'</option>').join('')}</select></label>`;
const form=(name,fields,label)=>`<form class="arena-form" data-community-form="${name}">${fields}${button(label,{type:'submit'})}</form>`;
export function createCommunity({getUser,language,toast,react,render}) {
 let snapshot=null,room=null,route='',owner=null,error=false,waiting=false,sequence=0,timer,offset=0,district=1;
 const l=(mn,en)=>language()==='mn'?mn:en;
 const landName=id=>l(...landNames[id-1]);
 const isRoom=()=>route==='rooms'||route==='study';
 let board='global';
 let roomClosed=false;
 const rendered=new WeakMap();
 const roomKey=()=>`ew-room:${owner}:${route}`;
 function savedCode(){
  try{return sessionStorage.getItem(roomKey())||'';}catch{return '';}
 }
 function rememberRoom(data){
  room=data;
  try{
   if(data)sessionStorage.setItem(roomKey(),data.code);
   else sessionStorage.removeItem(roomKey());
  }catch{/* Private browsing may disable storage. */}
 }
 let unsubscribe=null,live=false,confirmedCapture=null;
 function disconnect(){
  unsubscribe?.();unsubscribe=null;live=false;
 }
 function connect(client){
  if(unsubscribe||!client?.channel)return;
  try{
   unsubscribe=watchArena(client,owner,()=>{
    if(document.hidden||waiting||!navigator.onLine||owner!==getUser())return;
    void request(isRoom()&&room?'room-state':'state');
   },connected=>{live=connected;schedule();});
  }catch{disconnect();}
 }
 function reset(){
  disconnect();
  clearTimeout(timer);
  sequence++;
  waiting=false;
  snapshot=room=null;
  error=false;
 }
 function sync(next){
  const user=getUser();
  if(user!==owner||!navigator.onLine){reset();owner=user;}
  const entering=route!==next;
  if(entering){
   if(!communityRoutes.includes(next))disconnect();
   clearTimeout(timer);
   sequence++;
   waiting=false;
   error=false;
   room=null;
   roomClosed=false;
   if(snapshot)delete snapshot.lookup;
   route=next;
  }
  if(!owner||!navigator.onLine||!communityRoutes.includes(route))return;
  if((!snapshot||entering)&&!waiting&&!error)void request('state');
  else schedule();
 }
 function schedule(){
  clearTimeout(timer);
  if(!owner||error||!communityRoutes.includes(route)||!navigator.onLine||waiting)return;
  if(isRoom()&&(!room||room.finished))return;
  timer=setTimeout(()=>{
   if(document.hidden){schedule();return;}
   void request(isRoom()?'room-state':'state');
  },live?(snapshot?.match||isRoom()?4000:12000):snapshot?.match||snapshot?.queue||isRoom()?2000:6000);
 }
 function patch(){
  const el=document.getElementById('arena-live');
  if(!el)return;
  const html=body();
  if((rendered.get(el)??el.innerHTML)===html)return;
  const active=document.activeElement;
  const focus=el.contains(active)?active:null;
  const key=node=>node.closest('form')?.dataset.communityForm+':'+node.name;
  const drafts=new Map([...el.querySelectorAll('input, select')].map(node=>[key(node),node.value]));
  el.innerHTML=html;
  rendered.set(el,html);
  for(const node of el.querySelectorAll('input, select')){
   if(drafts.has(key(node)))node.value=drafts.get(key(node));
   if(focus&&key(focus)===key(node))node.focus({preventScroll:true});
  }
  if(focus?.dataset.community){
   [...el.querySelectorAll('[data-community]')].find(node=>node.dataset.community===focus.dataset.community&&node.dataset.value===focus.dataset.value)?.focus({preventScroll:true});
  }
 }
 async function request(name,value='',fields={}){
  if(!owner||!navigator.onLine)return;
  const poll=name==='state'||name==='room-state';
  if(waiting&&poll)return;
  if(waiting==='action')return;
  waiting=poll?'poll':'action';
  const serial=++sequence;
  clearTimeout(timer);
  try{
   const client=await getClient();
   if(serial!==sequence||owner!==getUser())return;
   connect(client);
   const forRoom=name.startsWith('room-');
   if(name==='state'&&route==='leagues')value=board;
   const args=forRoom?{p_action:name.slice(5),p_code:fields.code||room?.code||null,p_data:fields}:
    {p_action:name,p_match:snapshot?.match?.id||null,p_value:value||null,p_district:name==='challenge'?district:snapshot?.stake||null};
   const result=await client.rpc(forRoom?'ew_room':'ew_community',args);
   if(serial!==sequence||owner!==getUser())return;
   if(result.error)throw result.error;
   const data=result.data;
   if(data)offset=Date.parse(data.server_time)-Date.now();
   if(forRoom){rememberRoom(data);roomClosed=false;}
   else {
    if(!snapshot?.match&&data.match)react('BATTLE_STARTED');
    const outcome=settlement(snapshot?.match,data);
    if(outcome)react(outcome==='loss'?'BATTLE_LOST':'BATTLE_WON');
    if(outcome==='capture')confirmedCapture=data.history[0].id;
    if(outcome==='capture')toast(l('Нутаг эзэллээ','Territory captured')+' · '+landName(data.history[0].district),false,'flag');
    if(poll&&snapshot?.lookup&&Date.now()<snapshot.lookupUntil){
     data.lookup=snapshot.lookup;
     data.lookupUntil=snapshot.lookupUntil;
    }
    if(name==='lookup')data.lookupUntil=Date.now()+30000;
    snapshot=data;
   }
   error=false;
   if(!forRoom&&isRoom()&&!room&&savedCode()){
    waiting=false;
    return request('room-state','',{code:savedCode()});
   }
   if(!poll&&['invite','challenge'].includes(name)&&route!=='arena')location.hash='arena';
   patch();
   if(!forRoom&&snapshot?.history[0]?.captured&&confirmedCapture===snapshot.history[0].id){
    document.querySelector('#arena-live .land-outcome')?.classList.add('capture-arrival');
    confirmedCapture=null;
   }
  }catch(reason){
   if(serial!==sequence)return;
   if(name==='room-state'&&reason.message==='unavailable'){
    rememberRoom(null);
    roomClosed=true;
    error=false;
    patch();
   }
   else if(poll){error=true;patch();}
   else if(name==='lookup'){
    delete snapshot.lookup;
    patch();
    toast(l('Код олдсонгүй эсвэл холбогдох боломжгүй.','Code not found or unavailable.'),true);
   }
   else toast(l('Үйлдэл амжилтгүй. Код, өрөө болон тоглолтын төлөвөө шалгана уу.','Action unavailable. Check the code, room and match status.'),true);
  }finally{
   if(serial===sequence){waiting=false;schedule();}
  }
 }
 setInterval(()=>{
  const node=document.querySelector('[data-arena-clock]');
  if(node)node.textContent=Math.max(0,Math.ceil((Date.parse(node.dataset.arenaClock)-Date.now()-offset)/1000))+' '+l('сек','s');
 },500);
 document.addEventListener('submit',event=>{
  const name=event.target.dataset.communityForm;
  if(!name)return;
  event.preventDefault();
  const values=Object.fromEntries(new FormData(event.target));
  void request(name,values.code?.trim(),values);
 });
 document.addEventListener('click',event=>{
  const el=event.target.closest('[data-community]');
  if(!el)return;
  const {community:name,value}=el.dataset;
  if(name==='copy-room'){
   if(!room||room.code!==value)return;
   const fallback=()=>toast(l('Өрөөний код','Room code')+' · '+value);
   if(!navigator.clipboard?.writeText)return fallback();
   navigator.clipboard.writeText(value).then(()=>toast(l('Код хууллаа','Code copied')),fallback);
   return;
  }
  if(name==='board'){
   board=value;
   sequence++;
   waiting=false;
   void request('state');
   return;
  }
  if(name==='district'){
   district=Number(value);
   if(document.getElementById('arena-live'))patch();else render();
   document.querySelector('[data-community="district"][aria-pressed=true]')?.focus({preventScroll:true});
   return;
  }
  if(name==='retry'){error=false;void request(isRoom()&&room?'room-state':'state');return;}
  if(['block','forfeit'].includes(name)&&!confirm(l('Үргэлжлүүлэх үү? Идэвхтэй тоглолтод ялагдал тооцно.','Continue? An active match will count as a loss.')))return;
  if(name==='room-answer')void request(name,'',{choice:Number(value),round:room.round});
  else if(name==='room-ready')void request(name,'',{ready:!room.members.find(m=>m.self).ready});
  else void request(name,value);
 });
 function quiz(game,submitted,team=false){
  return `<div class="arena-quiz"><div>${game.round} / ${game.total} <time data-arena-clock="${esc(game.deadline)}"></time></div>
    ${progressBar(100*game.round/game.total,{label:l('Асуулт','Question')})}
    <h2 lang="en">${esc(game.question.prompt)}</h2>
    <div class="arena-options">${game.question.options.map((o,i)=>action(team?'room-answer':'answer',esc(o),team?i+1:game.round+':'+(i+1),'secondary',submitted)).join('')}</div>
    ${submitted?'<p role="status">'+l('Хариулт бүртгэгдлээ','Answer recorded')+'</p>':''}</div>`;
 }
 function duel(m){
  const ranked=m.mode==='ranked';
  const player=(you,score)=>`<div>${mascot(you?'welcome':'thinking')}<strong>${you?l('Та','You'):esc(m.opponent)}</strong><b>${score}</b></div>`;
  return box((ranked?l('Чансаатай','Ranked'):l('Энгийн','Casual'))+' · 5 × '+(ranked?20:90)+' '+l('секунд','seconds'),
    `<div class="arena-duel">${player(true,m.score)}${player(false,m.opponent_score)}</div>`+
    (snapshot.stake?notice(l('Ялагчийн эзэмших нутаг — ','Winner takes control of ')+landName(snapshot.stake)):'')+
    (m.status==='active'?quiz(m,m.submitted)+action('forfeit',l('Бууж өгөх','Forfeit'),'','ghost'):
     `<p>${l('Үг, дүрмийн зөв хариулт бүр нэг оноо.','One point per correct vocabulary or grammar answer.')}</p><div class="arena-actions">${m.status==='invited'?
      (m.incoming?action('accept',l('Зөвшөөрөх','Accept'),'','primary'):l('Урилга илгээсэн','Invitation sent')):
      action('ready',m.ready?l('Хүлээж байна','Waiting'):l('Бэлэн','Ready'),'','primary',m.ready)}
      ${action('decline',l('Цуцлах','Cancel'))}${action('block',l('Хориглох','Block'),m.opponent,'ghost')}</div>`));
 }
 function arena(){
  if(snapshot.match)return duel(snapshot.match);
  const {history,queue}=snapshot;
  const result={win:l('Ялалт','Win'),loss:l('Ялагдал','Loss'),draw:l('Тэнцээ','Draw')};
  const outcome=h=>{
   const delta=h.delta?' · Elo '+(h.delta>0?'+':'')+h.delta:'';
   const land=h.district?' · '+landName(h.district):'';
   const label=h.captured?l('Нутаг эзэллээ','Territory captured'):h.defended?l('Нутаг хамгааллаа','Territory defended'):'';
   return result[h.result]+' · '+h.score+' – '+h.opponent_score+' · '+esc(h.opponent)+delta+land+
    (label?'<strong class="land-outcome">'+label+'</strong>':'');
  };
  return box(l('Өрсөлдөгч олох','Find a player'),queue?
   line(l('Хайж байна…','Searching…'),action('leave_queue',l('Болих','Cancel'))):
   `<div class="arena-actions">${action('queue',l('Энгийн','Casual'),'casual','primary')}${action('queue',l('Чансаатай','Ranked'),'ranked')}</div>`+
   form('invite',field(l('Өрсөлдөгчийн код','Player code'),'code',16),l('Урих','Invite')))+
   (history.length?box(l('Тоглолтын түүх','Recent matches'),history.map(h=>line(outcome(h),action('invite',l('Дахин тоглох','Rematch'),h.opponent))).join('')):'');
 }
 function friends(){
  const s=snapshot;
  return box(l('Кодоор хайх','Find by code'),
    line(l('Кодоор намайг олохыг зөвшөөрөх','Allow lookup by my code'),action('visibility',s.visibility?l('Нуух','Hide'):l('Зөвшөөрөх','Allow'),s.visibility?'off':'on'))+
    form('lookup',field(l('Найзын код','Friend code'),'code',16),l('Хайх','Search'))+
    (s.lookup?line(esc(s.lookup.name||s.lookup.code),action('request',l('Найзлах хүсэлт','Send request'),s.lookup.code)):''))+
    box(l('Найзууд ба хүсэлт','Friends and requests'),s.friends.map(f=>line(esc(f.name||f.code),
     (f.accepted?action('invite',l('Тоглох','Play'),f.code):f.incoming?action('approve',l('Зөвшөөрөх','Accept'),f.code):l('Хүлээгдэж буй','Pending'))+
     action('remove',l('Хасах','Remove'),f.code,'ghost')+action('block',l('Хориглох','Block'),f.code,'ghost'))).join('')||'<p>—</p>')+
    s.blocked.map(code=>line(esc(code),action('unblock',l('Хориг цуцлах','Unblock'),code))).join('');
 }
 function conquest(){
  const current=snapshot?.land.find(x=>x.district===district);
  const map=landNames.map((_,i)=>{
   const parcel=snapshot?.land.find(x=>x.district===i+1);
   const mine=parcel?.owner && parcel.owner===snapshot?.code;
   const friend=parcel?.owner && snapshot.friends.some(f=>f.accepted&&f.code===parcel.owner);
   const status=mine?l('Миний нутаг','Your land'):friend?l('Найзын нутаг','Friend'):parcel?.protected?l('Хамгаалалттай','Protected'):parcel?.owner?l('Эзэнтэй','Occupied'):parcel?l('Сул','Open'):'';
   return `<button data-community="district" data-value="${i+1}" aria-pressed="${i+1===district}">${landscape(i,Boolean(mine),i)}${landName(i+1)}<small>${status}</small></button>`;
  }).join('');
  return `<div class="land-map">${map}</div>`+box(landName(district),
   '<p>'+l('Ялагч 24 цагийн хамгаалалт авна. Тэнцвэл эзэмшил хэвээр үлдэнэ.','The winner receives 24 hours of protection. A draw preserves ownership.')+'</p>'+
   (current?line(esc(current.owner||l('Сул газар','Neutral')),current.protected?l('Хамгаалалттай','Protected'):current.owner===snapshot.code?l('Миний нутаг','My territory'):current.owner?
    action('challenge',l('Сорих','Challenge'),current.owner):form('challenge',field(l('Өрсөлдөгчийн код','Player code'),'code',16),l('Сорих','Challenge'))):''));
 }
 function leagues(){
  const level=rating=>tiers.findLast(t=>rating>=t[2])||tiers[0];
  const choices=[['global','Бүгд','Global'],['friends','Найзууд','Friends'],['season','Улирлын ялалт','Quarterly wins'],['territory','Газар нутаг','Territories']];
  const tabs=choices.map(([id,mn,en])=>action('board',l(mn,en),id,id===board?'primary':'secondary')).join('');
  const rows=snapshot?.ranking||[];
  const podium=rows.slice(0,3).map(p=>`<li class="podium-place place-${p.rank}">${mascot(p.avatar)}<span class="podium-step"><b>${p.rank}</b><strong>${esc(p.name)}</strong><small>${p.points}</small></span></li>`).join('');
  const list=rows.map(p=>line(p.rank+'. '+esc(p.name)+(p.self?l(' (Та)',' (You)'):''),p.points)).join('');
  const ranking=snapshot?box(l('Чансаа','Rankings'),'<div class="arena-actions">'+tabs+'</div>'+(rows.length?'<ol class="podium">'+podium+'</ol>'+list:notice(l('Энэ ангилалд бүртгэгдсэн дүн алга.','No results for this group yet.')))):'';
  return ranking+box(l('Лигийн босго','League thresholds'),tiers.map(([mn,en,min],i)=>line(l(mn,en)+(snapshot&&level(snapshot.rating)[2]===min?' ✓':''),`<b class="league-tier tier-${i}">${min}+</b>`)).join(''));
 }
 function roomFilters(){
  return {
   topic:{mixed:l('Холимог','Mixed'),words:l('Үгийн сан','Vocabulary'),grammar:l('Дүрэм','Grammar')},
   difficulty:{mixed:l('Бүх түвшин','All levels'),basic:l('Суурь','Basic'),advanced:l('Ахисан','Advanced')}
  };
 }
 function rooms(){
  if(!room){
   const modes=route==='study'?['study']:['duel','team','group'];
   return (roomClosed?notice(l('Өрөө хаагдсан байна.','This room is no longer available.')):'')+
    box(l('Хувийн өрөө','Private room'),form('room-create',
    field(l('Өрөөний нэр','Room name'),'title',40)+choose(l('Төрөл','Mode'),'mode',modes.map(k=>[k,l(...modeNames[k])]))+
    choose(l('Сэдэв','Topic'),'topic',Object.entries(roomFilters().topic))+
    choose(l('Түвшин','Difficulty'),'difficulty',Object.entries(roomFilters().difficulty))+
    choose(l('Асуулт','Questions'),'count',[[5,5],[3,3],[10,10]])+choose(l('Секунд','Seconds'),'seconds',[[45,45],[20,20],[90,90]]),l('Үүсгэх','Create')))+
    box(l('Өрөөнд орох','Join a room'),form('room-join',field(l('Өрөөний код','Room code'),'code',12),l('Нэгдэх','Join')));
  }
  const self=room.members.find(m=>m.self);
  const score=members=>members.reduce((n,m)=>n+m.score,0);
  const team=room.mode==='team';
  const teams=[1,2].map(t=>room.members.filter(m=>m.team===t));
  const [a,b]=teams.map(score);
  const totals=team?'A '+a+' – '+b+' B':room.mode==='study'?score(room.members)+' / '+(room.total*room.members.length):'';
  const eligible=room.members.length>=2&&(!team||teams[0].length===teams[1].length&&teams[0].length>=2);
  const winners=room.members.filter(m=>m.score===Math.max(...room.members.map(x=>x.score)));
  const won=team?(self.team===1?a>b:b>a):winners.includes(self);
  const tied=team?a===b:winners.length>1&&won;
  const outcome=room.mode==='study'?l('Хамтын дүн','Shared results'):tied?l('Тэнцээ','Draw'):won?l('Ялалт','Win'):l('Ялагдал','Loss');
  return box(esc(room.title)+' · '+esc(room.code),'<p>'+l(...modeNames[room.mode])+' · '+roomFilters().topic[room.topic||'mixed']+' · '+roomFilters().difficulty[room.difficulty||'mixed']+' · '+room.total+' × '+room.seconds+' s</p>'+
   (!room.round?action('copy-room',l('Урилгын код хуулах','Copy invitation code'),room.code):'')+
   (room.finished?'<h3 role="status">'+outcome+'</h3>':'')+'<strong>'+totals+'</strong>'+
   room.members.map(m=>line((team?(m.team===1?'A · ':'B · '):'')+(m.self?l('Та','You'):esc(m.code)),room.round?m.score:m.ready?'✓':'…')).join('')+
   (room.question?quiz(room,self.submitted,true):room.finished?'':action('room-ready',self.ready?l('Болих','Undo ready'):l('Бэлэн','Ready'))+
    (team&&!eligible?'<p>'+l('Баг бүр 2 эсвэл 3 тоглогчтой, ижил тоотой байна.','Each team needs the same number of players, two or three.')+'</p>':'')+
    (room.host?action('room-start',l('Эхлэх','Start'),'','primary',!eligible||!room.members.every(m=>m.ready)):''))
    +action('room-leave',l('Гарах','Leave'),'','ghost'));
 }
 function body(){
  if(error)return notice(l('Холболтыг шалгана уу.','Check the connection or server setup.'))+action('retry',l('Дахин оролдох','Retry'));
  if(!snapshot)return '<p role="status">'+l('Холбогдож байна…','Connecting…')+'</p>';
  const view={arena,friends,leagues,conquest,rooms,study:rooms}[route];
  const invite=route!=='arena'&&snapshot.match?.incoming&&snapshot.match.status==='invited'?
   linkRow('#arena',l('Тоглох урилга','Battle invitation')+' · '+esc(snapshot.match.opponent),{ic:'trophy'}):'';
  return line(l('Миний код','My code')+' · '+esc(snapshot.code),'Elo '+snapshot.rating)+invite+view();
 }
 function view(title,configured){
  const links=[
   ['arena','trophy','Тэмцээн','Arena'],['friends','user','Найзууд','Friends'],['rooms','apps','Хувийн ба багийн өрөө','Custom and team rooms'],['study','book-2','Хамт сурах','Study together'],
   ['conquest','flag','Газар нутгийн тэмцээн','Conquest'],['leagues','medal','Лиг','Leagues'],['leaderboard','chart-bar','Онооны самбар','Leaderboard'],['season','star','Улирлын сорил','Seasonal challenge']
  ];
  const online=owner&&navigator.onLine&&configured;
  const msg=!navigator.onLine?l('Интернэтэд холбогдоно уу.','Connect to the internet.'):!configured?l('Энэ орчинд онлайн тоглолтын сервер тохируулаагүй.','Online play is not configured here.'):l('Тоглохын тулд нэвтэрнэ үү.','Sign in to play.');
  return `<div class="community"><section><div class="universe-hero"><div><h1>${title}</h1>${route==='arena'?'<p>'+l('Үг, дүрмийн таван асуултаар мэдлэгээ сорьё.','Take on five vocabulary and grammar questions.')+'</p>'+button(l('Бие дааж бэлтгэх','Solo practice'),{href:'#learning3/games'}):''}</div>${mascot(route==='study'?'reading':route==='friends'?'welcome':'trophy',{scene:true})}</div>
  ${online?'<div id="arena-live">'+body()+'</div>':notice(esc(msg))+(configured&&!owner?button(l('Нэвтрэх','Sign in'),{href:'#account'}):'')+(route==='leagues'?leagues():route==='conquest'?conquest():'')}</section>
  <nav>${links.filter(([id])=>id!==route).map(([id,ic,mn,en])=>linkRow('#'+id,l(mn,en),{ic})).join('')}</nav></div>`;
 }
 return {view,sync};
}
