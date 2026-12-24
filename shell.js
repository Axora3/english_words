// Application shell: desktop sidebar, top bar and mobile bottom navigation.
import {icon} from './icons.js';
import {u} from './labels.js';
import {dueWords,streak} from './core.js';
import {iconButton,esc} from './ui.js';
import {mascot} from './mascot.js';
import {destinations} from './universe.js';

export function brandMark(){return '<img class="brand-mark" src="./icon.svg" alt="" width="36" height="36">';}

function brandWordmark(){
 return `<svg class="brand-name brand-wordmark" viewBox="0 1 178 30" aria-hidden="true" focusable="false">
  <g fill="none" stroke="currentColor" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round">
   <path d="M15 5H4v19h11M4 14h9m8-2v12m0-9q3-4 7-3 3 1 3 4v8m16-12v12q0 5-5 5-3 0-5-2m10-12q-3-4-7-2-4 2-3 7 1 4 5 4 3 0 5-3m6-16v19m6-12v12m0-18v.3m14 7q-3-2-7-1-2 1-2 3 0 2 4 3 5 1 5 4-1 4-9 2m15-19v19m0-9q3-4 7-3 3 1 3 5v7"/>
   <path d="m98 5 5 19 5-15 5 15 5-19m11 7q6 0 6 6t-6 6q-6 0-6-6t6-6m12 0v12m0-8q2-4 6-4m14-7v19m0-9q-3-4-7-2-4 2-3 7 1 4 5 4 3 0 5-3m13-8q-4-2-7 0-2 1-1 3 1 1 4 2 4 1 4 3 0 4-8 3"/>
  </g>
 </svg>`;
}

const primary=[['dashboard','home','home'],['learn','book-2','learn'],['review','refresh','review'],['practice','target-arrow','practice'],['statistics','chart-bar','progress']];
const mobile=[['dashboard','home'],['learn','book-2'],['practice','target-arrow'],['arena','trophy'],['profile','user-circle']];
const mobileLearning=['learn','library','dictionary','details','languages','grammar','review','favorites','history','collections','import'];
const mobileProfile=['profile','account','settings','notifications','widget','tools','statistics','analytics','calendar','goals','achievements','challenges','weak','mistakes'];
const groups={library:['library','dictionary','details','favorites','history','collections','import'],practice:['practice','speaking','test','results','writing','phrases','context','families'],statistics:['statistics','analytics','calendar','goals','weak','achievements','challenges','mistakes']};
export function activeGroup(route){for(const [name,list] of Object.entries(groups))if(list.includes(route))return name;return route;}

/** Human title for a route, used by the top bar. */
export function routeTitle(route,state,t){
 if(Object.hasOwn(destinations,route))return destinations[route][state.settings.language==='mn'?0:1];
 if(route==='leaderboard')return state.settings.language==='mn'?'Тэмцээн':'Competition';
 if(route==='speaking')return t('p.speaking');
 if(route==='profile')return state.settings.language==='mn'?'Профайл':'Profile';
 if(route==='eash')return state.settings.language==='mn'?'ЭЕШ бэлтгэл':'Exam prep';
 if(route==='languages')return state.settings.language==='mn'?'Сурах хэл':'Courses';
 const own={dashboard:u(state,'home'),library:u(state,'vocabulary'),statistics:u(state,'progress'),tools:u(state,'more'),practice:u(state,'practice'),review:u(state,'review'),account:u(state,'account')};
 if(own[route])return own[route];
 const core={learn:'learn',test:'test',results:'test',favorites:'favorites',history:'history',settings:'settings',notifications:'notifications',grammar:'grammar',widget:'widget',details:'details'};
 return core[route]?t(core[route]):t('p.'+route);
}

export function sidebar(state,route,{t,day}){
 const active=activeGroup(route),due=dueWords(state).length;
 const link=(name,ic,label,{current=false,count=0}={})=>`<a class="nav-link${current?' active':''}" href="#${name}"${current?' aria-current="page"':''} data-tooltip="${esc(label)}">${icon(ic)}<span class="nav-label">${label}</span>${count?`<b class="nav-count num" aria-label="${count} ${esc(u(state,'dueShort'))}">${count}</b>`:''}</a>`;
 const done=day.ids.filter(id=>state.learned[id]).length,total=day.ids.length;
 return `<aside class="sidebar" id="sidebar-navigation" aria-label="${esc(t('mainMenu'))}">
  <div class="sidebar-head"><a class="brand" href="#dashboard" aria-label="English Words — ${esc(u(state,'home'))}">${brandMark()}${brandWordmark()}</a>
   <button class="icon-btn sidebar-collapse" type="button" data-action="collapse-sidebar" aria-expanded="${!document.body.classList.contains('sidebar-collapsed')}" aria-label="${esc(t('p.collapse'))}" data-tooltip="${esc(t('p.collapse'))}">${icon('layout-sidebar-left-collapse',{className:'when-open'})}${icon('layout-sidebar-left-expand',{className:'when-collapsed'})}</button></div>
  <div class="sidebar-scroll">
   <nav class="nav-group universe-nav" aria-label="English Words">${[['world','world'],['learning3','school'],['rabbit','heart'],['house','home'],['weekly','chart-line']].map(([name,ic])=>link(name,ic,routeTitle(name,state,t),{current:route===name})).join('')}</nav>
   <a class="course-switch" href="#languages"${route==='languages'?' aria-current="page"':''}><span class="course-switch-icon" aria-hidden="true">Aa</span><span class="nav-label"><strong>${state.settings.language==='mn'?'Англи хэл':'English'}</strong><small>${routeTitle('languages',state,t)}</small></span>${icon('chevron-right')}</a>
   <nav class="nav-group" aria-label="${esc(u(state,'workspace'))}"><p class="nav-caption">${u(state,'workspace')}</p>${primary.map(([name,ic,label])=>link(name,ic,name==='learn'?t('learn'):u(state,label),{current:active===name,count:name==='review'?due:0})).join('')}</nav>
   <nav class="nav-group" aria-label="${esc(u(state,'library'))}"><p class="nav-caption">${u(state,'library')}</p>${[['library','book-2',u(state,'vocabulary')],['grammar','school',t('grammar')],['collections','folders',t('p.collections')],['favorites','heart',t('favorites')],['history','clock',t('history')]].map(([name,ic,label])=>link(name,ic,label,{current:route===name})).join('')}</nav>
  </div>
  <div class="sidebar-foot">
   <a class="sidebar-today" href="#learn" data-tooltip="${esc(u(state,'dayTrack'))}"><span class="mini-ring" style="--p:${total?done/total*100:0}%"><span class="num">${done}</span></span><span class="nav-label"><strong>${u(state,'dayTrack')}</strong><small class="num">${done} / ${total}</small></span></a>
   ${link('arena','trophy',routeTitle('arena',state,t),{current:['arena','leaderboard','conquest','rooms','leagues','friends','study','season'].includes(route)})}
   ${link('tools','dots',u(state,'more'),{current:route==='tools'})}
   ${link('settings','settings',t('settings'),{current:['settings','notifications','widget','account'].includes(route)})}
  </div>
 </aside>`;
}

export function topbar(state,route,{t,title,dateText,sync=null,reward,avatar}){
 const s=streak(state),dark=state.settings.theme!=='light';
 return `<header class="topbar">
  <button class="icon-btn mobile-menu" type="button" data-action="menu" aria-expanded="false" aria-controls="sidebar-navigation" aria-label="${esc(u(state,'menu'))}">${icon('menu-2')}</button>
  <a class="topbar-brand" href="#dashboard" aria-label="English Words">${brandMark()}${route==='dashboard'?brandWordmark():''}</a>
  <div class="topbar-title"><strong>${title}</strong><span class="topbar-date">${dateText}</span></div>
  <div class="topbar-actions">
   <a class="topbar-search" href="#library" data-action="focus-search">${icon('search')}<span>${u(state,'searchWords')}</span><kbd>/</kbd></a>
   ${iconButton('search',u(state,'searchWords'),{href:'#library',kind:'topbar-search-icon'})}
   ${s?`<a class="streak-chip" href="#calendar" aria-label="${s} — ${esc(t('streak'))}" data-tooltip="${esc(t('streak'))}">${icon('flame')}<span class="num">${s}</span></a>`:''}
   <a class="xp-chip" href="#profile">${icon('bolt')}<span class="num">${reward.xp}</span> <span class="xp-unit">XP</span></a>
   ${sync||''}
   ${iconButton(dark?'sun':'moon',u(state,dark?'toLight':'toDark'),{action:'theme-toggle'})}
   <a class="icon-btn" href="#notifications" aria-label="${esc(t('notifications'))}" data-tooltip="${esc(t('notifications'))}">${icon('bell')}${state.settings.notifications?'<i class="dot" aria-hidden="true"></i>':''}</a>
   <a href="#profile" class="topbar-profile" aria-label="${esc(routeTitle('profile',state,t))}">${mascot(avatar)}</a>
  </div>
 </header>`;
}

export function bottomNav(state,route,{t}){
 const mn=state.settings.language==='mn';
 const labels=mn?['Нүүр','Сурах','Дасгал','Тэмцээн','Профайл']:['Home','Learn','Practice','Arena','Profile'];
 const active=['arena','leaderboard','rooms','study','friends','leagues','season','conquest'].includes(route)?'arena':
  mobileLearning.includes(route)||['learning3','world'].includes(route)?'learn':
  mobileProfile.includes(route)||Object.hasOwn(destinations,route)?'profile':activeGroup(route);
 return `<nav class="bottom-nav" aria-label="${esc(t('mainMenu'))}">${mobile.map(([name,ic],i)=>`<a href="#${name}" class="${active===name?'active':''}"${active===name?' aria-current="page"':''}><span class="bottom-icon">${icon(ic)}</span><span class="bottom-label">${labels[i]}</span></a>`).join('')}</nav>`;
}
