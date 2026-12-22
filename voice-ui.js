import {icon} from './icons.js';
import { recognitionConstructor } from './speech.js';
import {u} from './labels.js';
import {esc as escape} from './ui.js';
import {mascot} from './mascot.js';

export function voicePanel(word, result, { t, esc }) {
  const supported = Boolean(recognitionConstructor(window));
  const mn = document.documentElement.lang === 'mn';
  const status = result?.wordId === word.id ? result : { status: 'idle' };
  const errors = { 'not-allowed': 'micDenied', 'service-not-allowed': 'micDenied', 'audio-capture': 'micNoDevice', 'no-speech': 'micNoSpeech', network: 'micNetwork', 'language-not-supported': 'micUnsupported', aborted: 'micStopped' };
  let feedback = '';
  if (status.status === 'requesting') feedback = `<p class="voice-live" role="status">${mn?'Микрофоны зөвшөөрөл хүлээж байна':'Waiting for microphone permission'}</p>`;
  else if (status.status === 'processing') feedback = `<p class="voice-live" role="status">${mn?'Хэлсэн үгийг таньж байна':'Recognizing what you said'}</p>`;
  else if (status.status === 'listening') feedback = `<p class="voice-live" role="status"><span class="mic-pulse" aria-hidden="true"></span>${t('micListening')}</p>`;
  else if (status.status === 'result') feedback = `<div class="feedback ${status.matched ? 'is-correct' : 'is-wrong'}" role="status">${icon(status.matched ? 'circle-check' : 'alert-circle')}<div><small>${t('micHeard')}</small><strong lang="en">“${esc(status.transcript)}”</strong><p>${t(status.matched ? 'micMatched' : 'micMismatch')}</p></div></div>`;
  else if (status.status === 'error') feedback = `<div class="feedback is-wrong" role="alert">${icon('alert-triangle')}<div><p>${t(errors[status.error] || 'micFailed')}</p></div></div>`;
  else if (status.status === 'stopped') feedback = `<p class="voice-note" role="status">${t('micStopped')}</p>`;
  const busy = ['requesting','listening','processing'].includes(status.status);
  const target = `<div class="voice-target"><strong lang="en">${esc(word.word)}</strong><span lang="en">${esc(word.ipa || '')}</span></div>`;
  return `<section class="voice-panel${status.status==='listening'?' is-listening':''}" data-voice-word="${escape(word.id)}" aria-labelledby="voice-title-${word.id}">
    <div class="voice-head">${mascot(status.status==='result'?(status.matched?'correct':'incorrect'):'speaking',{scene:true})}<div><h3 id="voice-title-${word.id}">${t('pronunciationPractice')}</h3><p>${t('pronunciationSub')}</p></div></div>
    ${target}
    <div class="voice-actions">
      <button class="mic-main" type="button" data-action="${busy?'mic-stop':'mic-start:'+word.id}" ${supported ? '' : 'disabled'} aria-label="${escape(t(busy?'micStop':status.status === 'result' || status.status === 'error' ? 'micTry' : 'micStart'))}">${icon(busy?'player-stop':'microphone')}</button>
      <div class="voice-secondary">
       <button class="btn secondary sm" type="button" data-action="speak:${word.id}">${icon('volume')}<span>${t('pronounce')}</span></button>
       <button class="btn secondary sm" type="button" data-action="slow:${word.id}">${icon('volume')}<span>${t('listenSlow')}</span></button>
      </div>
      <p class="voice-audio-status" role="status"></p>
    </div>
    ${!supported ? `<p class="voice-unsupported">${icon('info-circle')}${t('micUnsupported')}</p>` : ''}${feedback}
    <p class="voice-note">${t('micAccuracy')} ${t('micPrivacy')}</p>
  </section>`;
}

/** Audio player: one primary play control plus clearly labelled playback options. */
export function audioActions(word, { t, state }) {
  const lang = state?.settings.language || 'en', label = key => u({settings:{language:lang}}, key);
  const option = (action, ic, text, title) => `<button type="button" class="audio-option" data-action="${action}:${word.id}" title="${title}">${icon(ic)}<span>${text}</span></button>`;
  return `<div class="audio-player reading-actions" role="group" data-player-word="${escape(word.id)}" aria-label="${t('pronounce')}">
    <button type="button" class="audio-play" data-action="speak:${word.id}" aria-label="${t('pronounce')}">${icon('player-play', {filled: false, className: 'when-idle'})}<span class="audio-eq when-playing" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
    <div class="audio-copy"><strong class="audio-status" role="status">${label('idleAudio')}</strong><span lang="en" class="audio-ipa">${escape(word.ipa || '')}</span></div>
    <div class="audio-options">
      ${option('slow', 'volume', label('slow'), t('listenSlow'))}
      ${word.example ? option('word-example', 'quote', label('example'), t('listenExample')) : ''}
      ${word.usage ? option('word-usage', 'list-details', label('usage'), t('listenUsage')) : ''}
      ${word.example ? option('word-full', 'volume-2', label('all'), t('listenFull')) : ''}
    </div>
    <button type="button" class="icon-btn audio-stop" data-action="audio-stop" aria-label="${t('stopAudio')}" data-tooltip="${t('stopAudio')}">${icon('player-stop')}</button>
  </div>`;
}
