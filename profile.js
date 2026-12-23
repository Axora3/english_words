import { mascot } from './mascot.js';
import { button, esc, pageHeader, progressBar, stat } from './ui.js';
import { achievementStatus } from './achievements.js';
import { streak } from './core.js';
import { goalProgress } from './study-goals.js';
import { avatarRewards } from './gamification.js';

export function profileView(state,{reward,account,displayName,localName,avatar,available,t}) {
 const mn=state.settings.language==='mn';
 const title=mn?'Миний профайл':'My profile';
 const level=mn?`${reward.level}-р түвшин`:`Level ${reward.level}`;
 const badges=achievementStatus(state);
 const earned=badges.filter(b=>b.unlocked).length;
 const name=displayName || (mn?'Суралцагч':'Learner');
 const poses=mn?{welcome:'Мэндчилгээ',reading:'Номтой',headphones:'Чихэвчтэй',trophy:'Цомтой'}:{welcome:'Welcome',reading:'Reading',headphones:'Headphones',trophy:'Trophy'};
 const weekly=goalProgress(state).filter(goal=>goal.key.startsWith('weekly'));
 return pageHeader({title})+`<div class="profile-layout"><section class="rabbit-profile-hero">
  <div class="profile-avatar">${mascot(avatar,{scene:true})}</div>
  <div><h2>${esc(name)}</h2><p>${level} · <b class="num">${reward.xp} XP</b></p>${progressBar(reward.progress/reward.target*100,{label:level})}
  <p class="profile-account-state">${account?(mn?'Үүлэн бүртгэлтэй':'Cloud account'):(mn?'Энэ төхөөрөмж дээр суралцаж байна':'Learning on this device')}</p>
  <div class="hero-actions">${button(mn?'Миний туулай':'My rabbit',{href:'#rabbit',kind:'secondary',ic:'heart'})}${button(mn?'Тайлан':'Weekly report',{href:'#weekly',kind:'secondary',ic:'chart-line'})}</div>
  <div class="hero-actions">${button(mn?'Тохиргоо':'Settings',{href:'#settings',ic:'settings'})}${button(account?(mn?'Бүртгэл ба синк':'Account & sync'):(mn?'Нэвтрэх':'Sign in'),{href:'#account',kind:'secondary',ic:'user-circle'})}</div></div>
  </section><div class="profile-summary"><section class="stat-strip compact">
  ${stat(streak(state),t('streak'),{ic:'flame',href:'#calendar',tone:'tone-warning'})}
  ${stat(Object.keys(state.learned).length,t('learned'),{ic:'book-2',href:'#history',tone:'tone-mint'})}
  ${stat(`${earned}/${badges.length}`,t('p.achievements'),{ic:'trophy',href:'#achievements',tone:'tone-accent'})}
  </section><div class="profile-actions">${button(mn?'Миний ахиц':'My progress',{href:'#statistics',kind:'secondary',ic:'chart-bar'})}${button(mn?'Чансаа':'Rankings',{href:'#leaderboard',kind:'secondary',ic:'trophy'})}</div></div>
  <section class="panel avatar-settings"><h2>${mn?'Профайлын дүр':'Profile avatar'}</h2><div class="avatar-options">${Object.keys(avatarRewards).map(pose=>{
   const unlocked=available.includes(pose), requirement=avatarRewards[pose], ach=badges.find(b=>b.id===requirement);
   return `<button type="button" class="avatar-option" data-action="set-avatar:${pose}" aria-pressed="${avatar===pose}" ${unlocked?'':'disabled'}>${mascot(pose)}<strong>${poses[pose]}</strong>${!unlocked&&ach?`<small>${ach.value} / ${ach.target} ${t('p.'+ach.category)}</small>`:''}</button>`;
  }).join('')}</div>
  ${account?'':`<form id="local-profile-form" class="inline-form"><label class="field"><span>${mn?'Төхөөрөмж дээрх нэр':'Name on this device'}</span><input class="input" name="displayName" maxlength="40" autocomplete="nickname" value="${esc(localName)}"></label>${button(t('p.save'),{type:'submit',kind:'secondary',ic:'check'})}</form>`}</section>
  <section class="panel profile-weekly"><h2>${mn?'Долоо хоногийн даалгавар':'Weekly goals'}</h2><ul class="goal-list">${weekly.map(goal=>`<li><div class="goal-line"><span>${t('p.'+goal.key)}</span><strong class="num">${goal.value} / ${goal.target}</strong></div>${progressBar(goal.percent,{label:t('p.'+goal.key),tone:goal.done?'tone-mint':''})}</li>`).join('')}</ul>${button(t('p.goals'),{href:'#goals',kind:'secondary',ic:'target'})}</section></div>`;
}
