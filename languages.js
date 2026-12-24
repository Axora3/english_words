import {icon} from './icons.js';
import {button, pageHeader, progressBar} from './ui.js';
import {lessons} from './grammar-data.js';

const courses = [
 {code:'en', name:'English', mn:'Англи хэл', en:'English', letter:'Aa', color:'fern'},
 {code:'zh', name:'中文', mn:'Хятад хэл', en:'Chinese', letter:'字', color:'ochre'},
 {code:'ko', name:'한국어', mn:'Солонгос хэл', en:'Korean', letter:'한', color:'sky'},
 {code:'ja', name:'日本語', mn:'Япон хэл', en:'Japanese', letter:'あ', color:'clay'}
];

export const languagesTitle = state => state.settings.language === 'mn' ? 'Сурах хэл' : 'Courses';

export function languagesView(state) {
 const mn = state.settings.language === 'mn';
 const completed = Object.keys(state.grammar?.completed || {}).length;
 const cards = courses.map(course => {
  const available = course.code === 'en';
  const status = available ? (mn ? 'Таны сурч буй хэл' : 'Your course') : (mn ? 'Хичээл хараахан байхгүй' : 'Course unavailable');
  const progress = mn ? `${completed} / ${lessons.length} дүрмийн хичээл` : `${completed} / ${lessons.length} grammar lessons`;
  return `<li class="language-card language-card--${course.color}${available?' is-selected':''}">
   <div class="language-art" aria-hidden="true"><span lang="${course.code}">${course.letter}</span></div>
   <div class="language-body"><span class="language-status">${icon(available?'circle-check':'lock')}${status}</span>
   <h2>${mn?course.mn:course.en}</h2><p lang="${course.code}">${course.name}</p>
   ${available?`<div class="language-progress"><p>${progress}</p>${progressBar(completed/lessons.length*100,{label:progress})}</div>
    ${button(mn?'Үргэлжлүүлэн сурах':'Continue learning',{href:'#dashboard',iconEnd:'arrow-right'})}`:''}</div>
  </li>`;
 }).join('');
 return pageHeader({title:languagesTitle(state),sub:mn?'Сургалтын хэл болон ахицаа хараарай.':'See available courses and your progress.'})+`<ul class="language-grid">${cards}</ul><a class="eash-link" href="#eash"><span>✎</span><div><strong>${mn?"ЭЕШ бэлтгэл · Beta":"Exam prep · Beta"}</strong><br>${mn?"2015 оноос хойших шалгалтын архив · Бүртгэлтэй хэрэглэгчдэд үнэгүй":"Exam archive since 2015 · Free with your account"}</div>${icon("arrow-right")}</a>`;
}
