import {catalog,tiers,rooms,poses,layout,wallet,changeHome,readHome,worldProgress,moodAfter} from './rabbit-world.js';
import {dressed,itemArt,landscape} from './rabbit-world-art.js';
import {esc,progressBar,button,pageHeader,linkRow} from './ui.js';
import {icon} from './icons.js';
import {getClient} from './cloud.js';

import {destinations,rabbitRoutes} from './universe.js';
const worlds=[['Ногоон хөндий','Green Valley'],['Шидэт ой','Enchanted Forest'],['Уулын аялал','Mountain Trail'],['Нууцлаг арал','Secret Island'],['Мэдлэгийн хот','Knowledge City']];
const control=(action,value,label,disabled=false,kind='secondary')=>button(label,{disabled,type:'button',kind,attrs:`data-rw="${action}" data-value="${value}"`});
const select=(action,options,selected,label)=>`<label>${label}<select class="input" data-rw-select="${action}">${options.map(([value,title])=>`<option value="${value}" ${value===selected?'selected':''}>${title}</option>`).join('')}</select></label>`;

export function createRabbitUI({lang,state,render,scope=()=>null,client=getClient}){
 const l=(mn,en)=>lang()==='mn'?mn:en;
 const title=route=>l(...destinations[route]);
 const key=()=> 'ew-rabbit-v1:'+(scope()||'guest');
 let home,route='',room='study',region=null,zoom=1,preview='',message='',timer,root,bound=false,pose='idle',currentKey='';
 // Keep existing device items independent of verified account purchases.
 let owner=null,account=null,busy=false,generation=0;
 function checkOwner(){
  const id=scope();
  if(id===owner)return;
  generation++;
  owner=id;
  busy=false;
  account=null;
  message=preview='';
  pose='idle';
  room='study';
 }
 const funds=()=>account||wallet(home,state());
 async function online(action,value=null,slot=null){
  checkOwner();
  if(!owner||busy||(!account&&action!=='read'))return;
  const session=generation;
  const active=()=>generation===session&&scope()===owner;
  const args={p_owner:owner,p_action:action,p_value:value,p_slot:Number.isInteger(slot)?slot:null,p_room:room};
  busy=true;
  message='';
  render();
  try{
   if(!navigator.onLine)throw Error('offline');
   const api=await client();
   if(!active())return;
   const {data,error}=await api.rpc('ew_economy',args);
   if(!active())return;
   if(error||!data?.home||!Number.isSafeInteger(data.coins)||!Number.isSafeInteger(data.xp))throw Error('account');
   account={...data,home:readHome(JSON.stringify(data.home))};
   preview='';
   if(action==='pose'||action==='read')pose='idle';
   const feedback={
    correct:l('Зөв! +15 XP · +3 зоос','Correct! +15 XP · +3 coins'),
    incorrect:l('Энэ удаа буруу. Дараагийн асуултыг туршаарай.','Incorrect. Try the next question.'),
    expired:l('Хугацаа дууссан.','Question expired.'),
    owned:l('Аль хэдийн авсан.','Already owned.'),
    insufficient:l('Зоос хүрэлцэхгүй.','Insufficient coins.'),
    'already-answered':l('Хариултыг өмнө бүртгэсэн.','Answer already recorded.'),
    'daily-limit':l('Өнөөдрийн дасгал дууслаа. Маргааш дахин ирээрэй.','Daily practice complete. Come back tomorrow.')
   };
   message=feedback[data.status]||(['read','start'].includes(action)?'':l('Бүртгэлд хадгаллаа','Saved to account'));
  }catch{
   if(active())message=l('Бүртгэлийн төлөвийг баталж чадсангүй. Холболтоо шалгаж дахин уншуулна уу.','Could not confirm account status. Check your connection and refresh.');
  }finally{
   if(active()){
    busy=false;
    if(rabbitRoutes.includes(route)){
     render();
     if(action==='answer'&&account&&!account.turn&&message){
      if(account.status==='correct')event('ANSWER_CORRECT');
      if(account.status==='incorrect')event('ANSWER_INCORRECT');
     }
    }
   }
  }
 }
 function accountPanel(){
  if(!owner)return '';
  const t=account?.turn;
  const shopPage=route==='rabbit-shop'||route==='inventory';
  return `<div class="rw-content">
    <div class="rw-choices">
     <strong>${account?l('Бүртгэлийн гэр','Account home'):l('Энэ төхөөрөмж','This device')}</strong>
     ${control('account','',account?l('Шинэчлэх','Refresh'):l('Бүртгэлийн гэр нээх','Open account home'),busy)}
     ${account?control('device','',l('Энэ төхөөрөмж','This device'),busy):''}
    </div>
    ${busy?'<p role="status">'+l('Уншиж байна…','Loading…')+'</p>':''}
    ${!shopPage?'':`<p>${l('Төхөөрөмжийн эд зүйл, XP тусдаа. Бүртгэлийн зоосыг онлайн дасгалаар олно.','Device XP and items stay separate. Earn account coins through online practice.')}</p>
    ${!account?'':!t?control('practice','',l('Онлайн дасгал · +15 XP','Online practice · +15 XP'),busy,'primary'):
    `<fieldset ${busy?'disabled':''}><legend>${esc(t.prompt)}</legend>
     <div class="rw-choices">${t.options.map((option,i)=>control('answer',String(i+1),esc(option))).join('')}</div>
     <small>${l('Нэг хариулт · 5 минут','One answer · 5 minutes')}</small></fieldset>`}`}
   </div>`;
 }
 function paint(){
  if(!home)return;
  root?.querySelectorAll('[data-rw-buddy]').forEach(el=>{el.innerHTML=dressed(pose,home.wear);});
  root?.querySelectorAll('[data-rw-live]').forEach(el=>{
   const mood=pose===home.pose?el.dataset.rwLive:pose;
   el.innerHTML=dressed(mood,home.wear,true);
  });
 }
 function event(name){
  if(!home)return;
  if(!rabbitRoutes.includes(route)&&!root?.querySelector('[data-rw-live]'))return;
  const next=moodAfter(pose,name,home.pose);
  if(next===pose&&['MIC_STOPPED','AUDIO_ENDED'].includes(name))return;
  clearTimeout(timer);
  pose=next;
  paint();
  if(['IDLE_TIMEOUT','AUDIO_STARTED','MIC_STARTED'].includes(name))return;
  timer=setTimeout(()=>{
   pose=home.pose;
   paint();
   timer=setTimeout(()=>event('IDLE_TIMEOUT'),45000);
  },2200);
 }
 function routeChanged(next){
  if(route===next)return;
  clearTimeout(timer);
  timer=null;
  route=next;
  preview=message='';
  pose='idle';
 }
 function buddy(){
  return `<button class="rw-buddy" type="button" data-rw="greet" data-rw-buddy aria-label="${l('Мэндлэх','Say hello')}">${dressed(pose,home.wear)}</button>`;
 }
 function stage(scene,extra=''){
  return `<div class="rw-stage rw-${home.scene==='sea'?'sea':home.scene==='dusk'?'dusk':'meadow'} ${extra}">${scene}${buddy()}</div>`;
 }
 function map(){
  const list=worldProgress(state());
  const progressIndex=list.findIndex(w=>w.nodes.some(n=>!n.locked&&!n.done));
  const index=region??Math.max(0,progressIndex);
  const w=list[index];
  const next=w.nodes.find(n=>!n.locked&&!n.done);
  return `<div class="rw-grid"><div>
   <div class="rw-zoom" role="group" aria-label="${l('Газрын зураг томруулах, багасгах','Map zoom')}">${control('zoom','out','−',zoom<=1)}${control('zoom','in','+',zoom>=2)}</div>
   <div class="rw-map" tabindex="0"><div style="width:${zoom*100}%">${stage(landscape(index,false,index))}</div></div>
   <div class="rw-trail">${list.map((area,i)=>`<button type="button" data-rw="travel" data-value="${i}" aria-pressed="${index===i}"><strong>${area.level} · ${l(...worlds[i])}</strong><span>${area.done}/${area.total}</span>${progressBar(area.done*100/area.total,{label:area.level})}</button>`).join('')}</div>
   </div><div class="rw-content">
   <h2>${w.level} · ${l(...worlds[index])}</h2>
   ${linkRow('#learning3',title('learning3'),{ic:'school',help:l('Төлөвлөгөө, өгүүллэг, яриа, тоглоом','Plan, stories, conversation and games')})}
   ${!state().grammar?button(l('Дүрмийн хичээл эхлэх','Start grammar'),{href:'#grammar'}):''}
   <details open><summary>${l('Үгс','Vocabulary')} · ${w.learned}/${w.vocabulary.length}</summary>
   <div class="rw-choices">${w.vocabulary.map(word=>button(esc(word.word),{href:'#details/'+encodeURIComponent(word.id),ic:state().learned[word.id]?'circle-check':null,kind:'secondary'})).join('')}</div></details>
   <h3>${l('Дүрэм · 7 хоног бүр нэг хичээл','Grammar · One lesson every week')}</h3>
   <div class="rw-nodes">${w.nodes.map((node,i)=>button(String(i+1),{href:node.locked?undefined:'#grammar/'+node.id,disabled:node.locked,title:node.title[lang()],attrs:`aria-label="${esc(node.title[lang()])}"`,ic:node.done?'circle-check':node.locked?'lock':'book-2',kind:node===next?'primary':'secondary'})).join('')}</div>
   ${next?linkRow('#grammar/'+next.id,esc(next.title[lang()]),{ic:'arrow-right'}):''}
   </div></div>`;
 }
 function profile(){
  const names=[['Амарч буй','Resting'],['Мэндлэх','Waving'],['Унших','Reading'],['Бодох','Thinking'],['Баярлах','Happy'],['Унтах','Sleeping'],['Бичих','Writing'],['Ярих','Speaking']];
  return `<div class="rw-grid">${stage(landscape(home.tier,home.wear.includes('roof')))}
  <div class="rw-content">
  <form id="rw-name"><label>${l('Нэр','Name')}<input class="input" name="rabbit" maxlength="24" required value="${esc(home.name||l('Дэвх','Devkh'))}"></label>${button(l('Хадгалах','Save'),{type:'submit'})}</form>
  ${select('pose',poses.map((p,i)=>[p,l(...names[i])]),home.pose,l('Төрх','Pose'))}
  ${select('scene',[['meadow',l('Хөндий','Valley')],['sea',l('Далай','Ocean')],['dusk',l('Үдэш','Dusk')]],home.scene,l('Орчин','Backdrop'))}
  ${linkRow('#inventory',title('inventory'),{ic:'star'})}
  ${linkRow('#rabbit-room',title('rabbit-room'),{ic:'home'})}</div></div>`;
 }
 function house(){
  const {xp}=funds();
  return `<div class="rw-grid"><div>${stage(landscape(home.tier,home.wear.includes('roof')))}
  ${linkRow('#rabbit-room',title('rabbit-room'),{ic:'home'})}</div>
  <div class="rw-content"><h2>${l(...tiers[home.tier].slice(1))} · ${xp} XP</h2>
  ${tiers.map(([cost,mn,en],i)=>`<div class="rw-tier">${icon(i<=home.tier?'circle-check':'lock')} <strong>${l(mn,en)}</strong><span>${cost} XP</span></div>${i===home.tier+1?progressBar(xp*100/cost,{label:l(mn,en)})+control('upgrade',String(i),title('house-upgrade'),xp<cost,'primary'):''}`).join('')}
  </div></div>`;
 }
 function interior(){
  if(!rooms.some(([id,tier])=>room===id&&tier<=home.tier))room='study';
  const space=layout(home,room);
  const options=[['',l('Хоосон','Empty')],...catalog.filter(x=>x.room&&home.receipts[x.id]).map(x=>[x.id,x[lang()]])];
  const scene=`<div class="rw-wall ${space.wall}"><div class="rw-window"></div><div class="rw-floor ${space.floor}"></div>
  <div class="rw-rug"></div><div class="rw-wall-art">${itemArt(room==='garden'?'flowers':'picture')}</div>
  ${space.items.map((id,i)=>id?`<div class="rw-slot slot-${i}">${itemArt(id)}</div>`:'').join('')}</div>`;
  return `<div class="rw-grid"><div>${stage(scene,'rw-interior')}
  <div class="rw-choices">${rooms.map(([id,tier,mn,en])=>control('room',id,l(mn,en)+(tier>home.tier?' · '+l(...tiers[tier].slice(1)):''),tier>home.tier,id===room?'primary':'secondary')).join('')}</div></div>
  <div class="rw-content">
  ${select('wall',[['cream',l('Цөцгий','Cream')],['mint',l('Гаа','Mint')],['blue',l('Цэнхэр','Blue')]],space.wall,l('Хана','Wall'))}
  ${select('floor',[['wood',l('Мод','Wood')],['grass',l('Зүлэг','Grass')],['sand',l('Элс','Sand')]],space.floor,l('Шал','Floor'))}
  ${[l('Зүүн','Left'),l('Төв','Centre'),l('Баруун','Right')].map((label,i)=>select('place-'+i,options,space.items[i]||'',label)).join('')}
  ${linkRow('#rabbit-shop',title('rabbit-shop'),{ic:'star'})}</div></div>`;
 }
 function shop(){
  const {coins}=funds();
  const inventory=route==='inventory';
  const items=catalog.filter(i=>inventory?home.receipts[i.id]:i.season===undefined);
  return `<div class="rw-wallet"><strong>${icon('star')} ${coins} ${l('зоос','coins')}</strong><span>5 XP = 1 ${l('зоос','coin')}</span>
  ${button(title(inventory?'rabbit-shop':'inventory'),{href:inventory?'#rabbit-shop':'#inventory',kind:'secondary'})}</div>
  ${account?'':linkRow('#season',l('Улирлын нөмрөг ба чимэглэл','Seasonal capes and ornaments'),{ic:'star'})}
  ${items.length?'':linkRow('#rabbit-shop',l('Анхны эд зүйлээ сонгох','Choose your first item'),{ic:'star'})}
  <div class="rw-shop">${items.map(i=>{
    const owned=Boolean(home.receipts[i.id]), equipped=home.wear.includes(i.id);
    const name=i[lang()];
    const locked=home.tier<i.tier;
    const previewing=preview===i.id;
    const equip=i.room?button(title('rabbit-room'),{href:'#rabbit-room',kind:'secondary'}):control(equipped?'remove':'wear',i.id,equipped?l('Тайлах','Remove'):l('Хэрэглэх','Equip'));
    const buy=previewing?control('buy',i.id,l('Баталж авах','Confirm purchase'),coins<i.price,'primary')+control('preview','',l('Буцах','Cancel')):control('preview',i.id,l('Харах','Preview'),locked);
    return `<article>${previewing&&!i.room&&i.id!=='roof'?dressed(home.pose,[...home.wear,i.id]):itemArt(i.id)}
      <h2>${name}</h2><p>${i.room?title('rabbit-room'):i.id==='roof'?title('house'):title('rabbit')} · ${l(...tiers[i.tier].slice(1))}</p>
      <strong>${owned?l('Минийх','Owned'):icon(locked?'lock':'star')+' '+i.price}</strong>
      <div class="rw-choices">${owned?equip:buy}</div>
      ${previewing&&coins<i.price?l('Зоос хүрэлцэхгүй','Insufficient coins'):''}</article>`;
  }).join('')}</div>`;
 }
 function view(next){
  checkOwner();
  routeChanged(next);
  try{
   const storageKey=key();
   if(currentKey!==storageKey){pose='idle';currentKey=storageKey;room='study';message=preview='';}
   home=account?.home||readHome(localStorage.getItem(storageKey));
  }catch{home=null;return '<p role="alert">'+l('Туулайн мэдээллийг уншиж чадсангүй.','Could not read your rabbit data.')+'</p>';}
  if(pose==='idle')pose=home.pose;
  const views={world:map,rabbit:profile,house,'house-upgrade':house,'rabbit-room':interior,'rabbit-shop':shop,inventory:shop};
  return `<section class="rw ${home.wear.includes('scarf')||preview==='scarf'?'rw-cherry':''}">
  ${pageHeader({title:route==='rabbit'?esc(home.name||l('Дэвх','Devkh')):title(route)})}
  <nav class="rw-nav">${['world','rabbit','house','rabbit-room','rabbit-shop','inventory'].map(id=>`<a href="#${id}" ${id===route?'aria-current="page"':''}>${title(id)}</a>`).join('')}</nav>
  ${accountPanel()}<div role="status">${esc(message)}</div>${views[route]()}</section>`;
 }
 async function commit(action,value,slot){
  if(owner!==scope()||busy)return;
  if(account)return online(action,value,slot);
  const storageKey=currentKey;
  const selectedRoom=room;
  const mutate=()=>{
   if(key()!==storageKey)return false;
   const latest=readHome(localStorage.getItem(storageKey));
   if(!changeHome(latest,state(),action,value,{room:selectedRoom,slot}))return false;
   localStorage.setItem(storageKey,JSON.stringify(latest));
   return true;
  };
  try{
   if(!navigator.locks)throw Error('storage');
   const changed=await navigator.locks.request(storageKey,mutate);
   if(key()!==storageKey)return;
   message=changed?l('Хадгаллаа','Saved'):l('Өөрчлөлт ороогүй. Үлдэгдэл болон сонголтоо шалгана уу.','Check the selection and available coins.');
   preview='';
   if(action==='pose')pose='idle';
  }catch{message=l('Хадгалж чадсангүй.','Could not save on this device.');}
  if(rabbitRoutes.includes(route))render();
 }
 function bind(document){
  checkOwner();
  root=document;
  const tab=document.querySelector('.rw-nav [aria-current]');
  if(tab&&tab.parentElement.scrollWidth>tab.parentElement.clientWidth){
   tab.parentElement.scrollLeft=tab.offsetLeft-tab.parentElement.offsetLeft-12;
  }
  if(!rabbitRoutes.includes(route)){
   try{home=account?.home||readHome(localStorage.getItem(key()));}catch{home=null;}
   if(home){
    const stages='.hero-side,.practice-companion,.course-side,.listen-art,.voice-head,.writing-prompt,.study-art';
    for(const stage of document.querySelectorAll(stages)){
     const svg=stage.querySelector(':scope > .mascot');
     if(!svg)continue;
     const button=document.createElement('button');
     button.type='button';
     button.className='rw-live'+(home.wear.includes('scarf')?' rw-cherry':'');
     button.setAttribute('aria-label',l('Туулайтай мэндлэх','Greet your rabbit'));
     button.dataset.rw='greet';
     button.dataset.rwLive=svg.dataset.mood;
     button.innerHTML=dressed(pose==='idle'||pose===home.pose?svg.dataset.mood:pose,home.wear,true);
     svg.replaceWith(button);
    }
   }
  }
  if(home&&document.querySelector('[data-rw-live],[data-rw-buddy]')&&!timer){
   timer=setTimeout(()=>event('IDLE_TIMEOUT'),45000);
  }
  if(bound)return;
  bound=true;
  function resume(){
   if(!home||!timer||pose==='listening'||pose==='speaking')return;
   if(pose==='sleeping'&&home.pose!=='sleeping')event('USER_RETURNED');
   else if(pose===home.pose){
    clearTimeout(timer);
    timer=setTimeout(()=>event('IDLE_TIMEOUT'),45000);
   }
  }
  document.addEventListener('keydown',resume);
  document.addEventListener('pointerdown',resume);
  document.addEventListener('click',e=>{
   const el=e.target.closest('[data-rw]');
   if(!el)return;
   const {rw:action,value}=el.dataset;
   if(busy||owner!==scope())return;
   message='';
   if(action==='account'){online('read');return;}
   if(action==='device'){account=null;preview='';pose='idle';room='study';render();return;}
   if(action==='practice'){online('start');return;}
   if(action==='answer'){if(account?.turn)online('answer',account.turn.id,Number(value));return;}
   if(action==='greet'){event('ANSWER_CORRECT');return;}
   if(action==='room')room=value;
   else if(action==='travel')region=Number(value);
   else if(action==='zoom')zoom=Math.max(1,Math.min(2,zoom+(value==='in' ? 0.25 : -0.25)));
   else if(action==='preview')preview=value;
   else {commit(action,value);return;}
   render();
  });
  document.addEventListener('change',e=>{
   if(!e.target.dataset.rwSelect)return;
   const [action,slot]=e.target.dataset.rwSelect.split('-');
   commit(action,e.target.value,Number(slot));
  });
  document.addEventListener('submit',e=>{
   if(e.target.id!=='rw-name')return;
   e.preventDefault();
   commit('name',new FormData(e.target).get('rabbit'));
  });
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)clearTimeout(timer);
   else event('USER_RETURNED');
  });
  window.addEventListener('storage',e=>{
   if(e.key===currentKey&&rabbitRoutes.includes(route)&&!document.activeElement?.closest('#rw-name'))render();
  });
 }
 return {view,bind,event,routeChanged};
}
