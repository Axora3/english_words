import {u} from './labels.js';
// Post-render accessibility pass. Icons are rendered at the source (icons.js); nothing is swapped here.
export function polishUI(root,state,t){
 for(const el of root.querySelectorAll('.icon-btn,.audio-play')){if(!el.getAttribute('aria-label'))el.setAttribute('aria-label',el.textContent.trim()||t('p.actions'));}
 for(const el of root.querySelectorAll('button[disabled]'))el.setAttribute('aria-disabled','true');
 // Horizontally scrollable strips keep their selected item visible on narrow screens.
 for(const strip of root.querySelectorAll('.tab-links,.chip-filter,.settings-nav,.segmented')){const active=strip.querySelector('.active,[aria-current="page"]');strip.classList.toggle('is-scrollable',strip.scrollWidth>strip.clientWidth+1);if(active&&strip.scrollWidth>strip.clientWidth)strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;}
 for(const el of root.querySelectorAll('input[type=search]')){el.setAttribute('autocomplete','off');el.setAttribute('spellcheck','false');}
 // Dialogs rendered as part of a view open modally and route Escape/backdrop to their cancel action.
 for(const dialog of document.querySelectorAll('dialog[data-autoshow]')){if(dialog.open)continue;dialog.showModal();dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.querySelector('[data-action$="cancel"]')?.click();});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.querySelector('[data-action$="cancel"]')?.click();});}
}
export function audioFeedback(playback,state,t){
 const mn=state.settings.language==='mn';
 const labels={
  idle:u(state,'idleAudio'),playing:u(state,'playing'),loading:mn?'Бэлтгэж байна':'Preparing audio',
  unavailable:mn?'Төхөөрөмжид англи дуу хоолой олдсонгүй.':'No on-device English voice is available.',
  error:t('audioError')
 };
 for(const player of document.querySelectorAll('[data-player-word]')){
  const active=playback.source?.endsWith(':'+player.dataset.playerWord);
  const playing=Boolean(active&&playback.status==='playing');
  player.classList.toggle('is-playing',playing);
  player.querySelector('.audio-play')?.setAttribute('aria-label',t(playing?'stopAudio':'pronounce'));
  const label=player.querySelector('.audio-status');
  const text=active?labels[playback.status]:labels.idle;
  if(label&&label.textContent!==text)label.textContent=text;
 }
 for(const panel of document.querySelectorAll('[data-voice-word]')){
  const status=panel.querySelector('.voice-audio-status');
  const text=playback.source?.endsWith(':'+panel.dataset.voiceWord)&&playback.status!=='idle'?labels[playback.status]:'';
  if(status.textContent!==text)status.textContent=text;
 }
 const listening=document.querySelector('.listen-panel');
 if(listening){
  const active=playback.source?.startsWith('r-audio:');
  listening.classList.toggle('is-playing',Boolean(active&&playback.status==='playing'));
  for(const control of listening.querySelectorAll('button[data-action^="r-audio:"]')){
   const playing=playback.status==='playing'&&playback.source===control.dataset.action;
   control.classList.toggle('is-reading',playing);
   const title=control.querySelector('span');
   if(title){
    control.dataset.listenLabel ||= title.textContent;
    title.textContent=playing?t('stopAudio'):control.dataset.listenLabel;
   }
  }
  const label=listening.querySelector('[data-listen-status]');
  if(label)label.textContent=active?labels[playback.status]:'';
 }
}
