import {xpEvents} from './gamification.js';
import {availableLessons,levels} from './grammar.js';
import {lessons} from './grammar-data.js';
import {words} from './words.js';

export const tiers = [
 [0,'Хүрэл','Bronze'],[100,'Мөнгө','Silver'],[350,'Алт','Gold'],[750,'Маргад','Emerald'],[1500,'Алмаз','Diamond']
];
export const rooms = [
 ['study',0,'Ажлын өрөө','Study'],['garden',0,'Цэцэрлэг','Garden'],['bed',1,'Унтлагын өрөө','Bedroom'],
 ['library',2,'Номын сан','Library'],['lounge',3,'Зочны өрөө','Living room']
];
export const poses = ['idle','welcome','reading','thinking','happy','sleeping','writing','speaking'];
export const catalog = [
 ['scarf',2,0,'Интоорын ороолт','Cherry scarf'],
 ['hat',4,0,'Нарны малгай','Sun hat'],
 ['glasses',6,0,'Дугуй шил','Round glasses'],
 ['headphones',8,0,'Ойн чихэвч','Forest headphones'],
 ['coat',10,0,'Хөх хантааз','Blue vest'],
 ['plant',2,0,'Ногоон навч','Potted fern'],
 ['desk',5,0,'Модон ширээ','Oak desk'],
 ['lamp',8,0,'Ширээний гэрэл','Reading lamp'],
 ['books',12,1,'Номын тавиур','Bookshelf'],
 ['picture',8,0,'Уулын зураг','Peaks print'],
 ['flowers',4,0,'Алтан цэцэг','Marigold'],
 ['trophy',15,2,'Алтан цом','Golden cup'],
 ['roof',18,1,'Цэнхэр дээвэр','Blue roof'],
 ['snow',9,0,'Өвлийн од','Winter star']
].map(([id,price,tier,mn,en],i)=>({id,price,tier,mn,en,room:i>=5&&id!=='roof'}));

export const seasonalSets=[
 ['snow','Өвлийн','Winter','#9cd9ec'],
 ['flowers','Хаврын','Spring','#f3b3bf'],
 ['lamp','Зуны','Summer','#f8ce59'],
 ['plant','Намрын','Autumn','#e39055'],
 ['trophy','Баярын','Festival','#bcacf5']
];
for(const [i,[art,mn,en,color]] of seasonalSets.entries()){
 catalog.push({id:'cape'+i,season:i,room:false,price:0,tier:0,mn:mn+' нөмрөг',en:en+' cape',color});
 catalog.push({id:'charm'+i,season:i,room:true,price:0,tier:0,mn:mn+' чимэг',en:en+' ornament',art});
}

export function collectSeason(home,index,at=Date.now()){
 if(!Number.isInteger(index)||!seasonalSets[index])return false;
 let changed=false;
 for(const item of catalog.filter(item=>item.season===index)){
  if(home.receipts[item.id])continue;
  home.receipts[item.id]={id:'season:'+item.id,at,price:0};
  changed=true;
 }
 return changed;
}

export const moods = {
 APP_OPENED:'welcome', LESSON_STARTED:'reading', ANSWER_CORRECT:'happy', ANSWER_INCORRECT:'thinking',
 LESSON_COMPLETED:'celebrating', AUDIO_STARTED:'listening', MIC_STARTED:'speaking', BATTLE_STARTED:'excited',
 BATTLE_WON:'trophy', BATTLE_LOST:'thinking', LEVEL_UP:'level-up', IDLE_TIMEOUT:'sleeping',
 USER_RETURNED:'welcome', WRITING_STARTED:'writing', WENT_OFFLINE:'offline'
};
export function moodAfter(current,event,base='idle'){
 if(event==='MIC_STOPPED')return current==='speaking'?base:current;
 if(event==='AUDIO_ENDED')return current==='listening'?base:current;
 return Object.hasOwn(moods,event)?moods[event]:base;
}

export function worldProgress(state,now=new Date()){
 const unlocked=availableLessons(state.grammar,now);
 return levels.map(level=>{
  const vocabulary=words.filter(w=>w.level===level);
  const learned=vocabulary.filter(w=>state.learned[w.id]).length;
  const nodes=lessons.flatMap((lesson,i)=>lesson.level===level?[{
   ...lesson,done:Boolean(state.grammar?.completed[lesson.id]),locked:i>=unlocked
  }]:[]);
  return {level,vocabulary,learned,nodes,done:learned+nodes.filter(n=>n.done).length,total:vocabulary.length+nodes.length};
 });
}

export function freshHome(){
 return {name:'',pose:'idle',receipts:{},wear:[],layouts:{},tier:0,scene:'meadow'};
}
export function readHome(raw){
 if(raw==null)return freshHome();
 const home=JSON.parse(raw);
 const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
 if(!home||!poses.includes(home.pose)||typeof home.name!=='string'||!Array.isArray(home.wear)||
    !Number.isInteger(home.tier)||!tiers[home.tier]||!record(home.layouts)||!record(home.receipts)||
    !['meadow','sea','dusk'].includes(home.scene)||new Set(home.wear).size!==home.wear.length)throw Error('storage');
 for(const [id,r] of Object.entries(home.receipts)){
  const item=catalog.find(i=>i.id===id);
  if(!item||item.tier>home.tier||!Number.isSafeInteger(r?.at)||r.at<0||r.price!==item.price||
    r.id!==(item.season===undefined?'purchase:':'season:')+id)throw Error('storage');
 }
 for(const id of home.wear)if(!home.receipts[id]||!catalog.some(i=>i.id===id&&!i.room))throw Error('storage');
 const placed=new Set();
 for(const [key,room] of Object.entries(home.layouts)){
  if(!rooms.some(([id,tier])=>key===id&&home.tier>=tier))throw Error('storage');
  if(!room||!['mint','cream','blue'].includes(room.wall)||!['wood','sand','grass'].includes(room.floor)||
   !Array.isArray(room.items)||room.items.length!==3)throw Error('storage');
  for(const id of room.items){
   if(id===null)continue;
   if(placed.has(id)||!home.receipts[id]||!catalog.some(i=>i.id===id&&i.room))throw Error('storage');
   placed.add(id);
  }
 }
 return home;
}
export function wallet(home,state){
 const events=xpEvents(state);
 const xp=events.reduce((n,e)=>n+e.xp,0);
 const spent=Object.values(home.receipts).reduce((n,r)=>n+r.price,0);
 return {xp,coins:Math.max(0,Math.floor(xp/5)-spent)};
}
export function layout(home,room){
 return home.layouts[room]||{wall:'cream',floor:room==='garden'?'grass':'wood',items:[null,null,null]};
}
export function changeHome(home,state,action,value,{room='study',slot=0,at=Date.now()}={}){
 const item=catalog.find(i=>i.id===value);
 const funds=wallet(home,state);
 if(action==='buy'){
  if(!item||item.season!==undefined||home.receipts[value]||item.tier>home.tier||funds.coins<item.price)return false;
  home.receipts[value]={id:'purchase:'+value,at,price:item.price};
 }else if(action==='upgrade'){
  const next=home.tier+1;
  if(value!==String(next)||!tiers[next]||funds.xp<tiers[next][0])return false;
  home.tier=next;
 }else if(action==='name'){
  if(typeof value!=='string'||!value.trim()||value.length>24)return false;
  home.name=value.trim();
 }else if(action==='pose'&&poses.includes(value))home.pose=value;
 else if(action==='scene'&&['meadow','sea','dusk'].includes(value))home.scene=value;
 else if(['wear','remove'].includes(action)){
  if(!item||item.room||!home.receipts[value])return false;
  home.wear=home.wear.filter(id=>id!==value);
  if(action==='wear'&&(item.color||item.id==='coat'))home.wear=home.wear.filter(id=>id!=='coat'&&!id.startsWith('cape'));
  if(action==='wear')home.wear.push(value);
 }else{
  if(!rooms.some(([id,tier])=>room===id&&home.tier>=tier))return false;
  const current=layout(home,room);
  if(action==='wall'&&['mint','cream','blue'].includes(value))current.wall=value;
  else if(action==='floor'&&['wood','sand','grass'].includes(value))current.floor=value;
  else if(action==='place'&&[0,1,2].includes(slot)){
   if(value&&(!item?.room||!home.receipts[value]))return false;
   if(value)for(const space of Object.values(home.layouts))space.items=space.items.map(id=>id===value?null:id);
   current.items[slot]=value||null;
  }else return false;
  home.layouts[room]=current;
 }
 return true;
}
