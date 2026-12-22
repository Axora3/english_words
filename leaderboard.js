import { data } from './cloud.js';
import { mascot } from './mascot.js';
import { icon } from './icons.js';
import { badge, button, esc, notice, pageHeader, progressBar, segmented, stat } from './ui.js';

const periods = ['week','month','all'];
const poses = ['welcome','reading','headphones','trophy'];
const locales = {
 mn:{title:'Тэмцээн', sub:'Баталгаажсан онооны чансаа', week:'7 хоног',month:'Сар',all:'Бүх цаг',offline:'Интернэт холболт шаардана.', unavailable:'Нийтийн чансаа энэ орчинд тохируулагдаагүй.', guest:'Чансаа үзэхийн тулд бүртгэлээрээ нэвтэрнэ үү.', account:'Нэвтрэх', loading:'Чансаа ачаалж байна', empty:'Энэ хугацаанд баталгаажсан оноо хараахан алга.', fail:'Чансааг ачаалж чадсангүй.',retry:'Дахин шалгах',personal:'Миний ахиц',level:'Түвшин',streak:'Цуврал өдөр',join:'Тэмцээнд оролцох',leave:'Чансаанаас гарах',name:'Нийтийн нэр',avatar:'Дүр',consent:'Миний нийтийн нэр, дүр, баталгаажсан оноог бусад оролцогчид харж болно.',saved:'Профайл хадгалагдлаа',badName:'Нийтийн нэр 2–32 тэмдэгт байна. И-мэйл хаяг оруулахгүй.',saveError:'Нийтийн профайлыг хадгалж чадсангүй.',bronze:'Хүрэл',silver:'Мөнгө',gold:'Алт',emerald:'Маргад',diamond:'Алмаз',welcome:'Мэндчилж буй',reading:'Ном уншиж буй',headphones:'Чихэвчтэй',trophy:'Цомтой', you:'Та',score:'Таны сургалтын XP'},
 en:{title:'Competition',sub:'Rankings for verified scores',week:'Weekly',month:'Monthly',all:'All time',offline:'Connect to the internet to view the ranking.',unavailable:'The public leaderboard is unavailable in this environment.',guest:'Sign in to view the leaderboard.',account:'Sign in',loading:'Loading the leaderboard',empty:'There are no verified scores for this period yet.',fail:'The leaderboard could not load.',retry:'Try again',personal:'My progress',level:'Level',streak:'Day streak',join:'Join the leaderboard',leave:'Leave the leaderboard',name:'Public name',avatar:'Avatar',consent:'Other participants can see my public name, avatar, and verified scores.',saved:'Profile saved',badName:'Enter a public name of 2–32 characters without an email address.',saveError:'The public profile could not be saved.',bronze:'Bronze',silver:'Silver',gold:'Gold',emerald:'Emerald',diamond:'Diamond',welcome:'Waving',reading:'Reading',headphones:'Headphones',trophy:'Trophy',you:'You',score:'Your learning XP'}
};

export class LeaderboardUI {
 constructor({render,toast}) {
  this.render = render;
  this.toast = toast;
  this.period = 'week';
  this.key = '';
  this.response = null;
  this.status = 'idle';
  this.saving = false;
 }

 async load(userId, force=false) {
  const key = userId+':'+this.period;
  if (!force && this.key === key) return;
  this.key = key;
  this.status = 'loading';
  this.response = null;
  try {
   const result = await data.leaderboard(this.period);
   if (this.key !== key) return;
   this.response = result;
   this.status = 'ready';
  } catch (error) {
   if (this.key !== key) return;
   this.status = ['42883','PGRST202','not-configured'].includes(error.code) ? 'unavailable' : 'error';
  }
  this.render();
 }

 async save(enabled,form,user,language) {
  if (!user || this.saving) return;
  const L = locales[language];
  const fields = form ? new FormData(form) : null;
  const name = String(fields?.get('name') || '').trim();
  const avatar = fields?.get('avatar');
  if (enabled && (name.length < 2 || name.length > 32 || /[@\p{Cc}]/u.test(name) || !poses.includes(avatar))) {
   this.toast(L.badName,true);
   return;
  }
  this.saving = true;
  try {
   await data.setLeaderboardProfile(enabled,enabled?name:null,enabled?avatar:null);
   this.toast(L.saved);
   await this.load(user.id,true);
  } catch {
   this.toast(L.saveError,true);
  } finally {
   this.saving = false;
  }
 }

 view({language,user,configured,online,reward,streak}) {
  const L = locales[language];
  const header = pageHeader({title:L.title,sub:L.sub});
  const progress = `<aside class="panel competition-progress"><h2>${L.personal}</h2><div class="competition-stats">${stat(reward.xp,'XP',{ic:'bolt'})}${stat(reward.level,L.level,{ic:'star'})}${stat(streak,L.streak,{ic:'flame'})}</div>${progressBar(reward.progress/reward.target*100,{label:L.score})}</aside>`;
  let content;
  if (!online) content=notice(L.offline,{ic:'wifi-off'});
  else if (!configured) content=notice(L.unavailable,{ic:'trophy'});
  else if (!user) content=notice(L.guest+' '+button(L.account,{href:'#account',kind:'secondary',size:'sm'}),{ic:'user-circle'});
  else {
   void this.load(user.id);
   const tabs=segmented(periods.map(period=>({label:L[period],action:'board-period:'+period,active:this.period===period})),{label:L.sub});
   if(this.status==='loading') content=`<div class="skeleton-group" role="status" aria-label="${L.loading}"><span class="skeleton"></span><span class="skeleton"></span></div>`;
   if(this.status==='unavailable') content=notice(L.unavailable,{ic:'cloud-off'});
   if(this.status==='error') content=notice(L.fail+' '+button(L.retry,{action:'board-refresh',kind:'secondary',size:'sm'}),{ic:'alert-circle',role:'alert'});
   if(this.status==='ready') content=tabs+this.ranking(L)+this.enrollment(L);
  }
  const waiting = !this.response?.rows?.length || !user || !online;
  const art = waiting ? `<div class="competition-art">${mascot('trophy',{scene:true})}</div>` : '';
  return header+`<div class="competition-layout"><section class="competition-board">${art}${content}</section>${progress}</div>`;
 }

 ranking(L) {
  const rows = this.response.rows;
  if (!rows.length) return notice(L.empty,{ic:'trophy'});
  const figureRow = row => {
   const avatar=poses.includes(row.avatar)?row.avatar:'welcome';
   return `<li class="podium-place place-${row.rank}">${mascot(avatar)}<span class="podium-step"><b>${row.rank}</b><strong>${esc(row.name)}</strong><small>${row.xp} XP</small></span></li>`;
  };
  return `<ol class="podium" aria-label="${L.sub}">${rows.slice(0,3).map(figureRow).join('')}</ol><ol class="ranking-list">${rows.map(row=>`<li class="${row.self?'is-self':''}"><b class="num">${row.rank}</b><strong>${esc(row.name)}${row.self?` <small>(${L.you})</small>`:''}</strong>${badge(L[row.league]||L.bronze,'tone-mint')}<span class="num">${row.xp} XP</span></li>`).join('')}</ol>`;
 }

 enrollment(L) {
  const profile = this.response.profile;
  if (this.response.optedIn) return button(L.leave,{action:'board-leave',kind:'secondary',ic:'logout'});
  return `<form id="leaderboard-profile" class="panel leaderboard-form"><h2>${L.join}</h2><label class="field"><span>${L.name}</span><input class="input" name="name" minlength="2" maxlength="32" autocomplete="off" value="${esc(profile?.name||'')}" required></label><label class="field"><span>${L.avatar}</span><select class="input" name="avatar">${poses.map(pose=>`<option value="${pose}"${profile?.avatar===pose?' selected':''}>${L[pose]}</option>`).join('')}</select></label><label class="leaderboard-consent"><input type="checkbox" required><span>${L.consent}</span></label>${button(L.join,{ic:'trophy',type:'submit'})}</form>`;
 }
}
