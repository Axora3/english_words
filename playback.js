export function englishVoices(synthesizer) {
 return (synthesizer?.getVoices?.() || []).filter(voice => /^en(?:-|_|$)/i.test(voice.lang) && voice.localService !== false);
}

/** Use native speech events as the source of truth for controls and listening quizzes. */
export function createPlayback({synthesizer,Utterance,onChange}) {
 let version = 0;
 let state = {status:'idle',source:null};
 function update(status,source=null) {
  state = {status,source};
  onChange(state);
 }
 function stop() {
  version++;
  synthesizer?.cancel();
  if (state.status !== 'idle') update('idle');
 }
 function speak(text,{source=null,rate=.85,voiceURI='',onStarted}={}) {
  stop();
  const voices = englishVoices(synthesizer);
  if (!synthesizer || !Utterance || !voices.length) {
   update('unavailable',source);
   return;
  }
  const current = version;
  const utterance = new Utterance(text);
  utterance.voice = voices.find(voice=>voice.voiceURI===voiceURI) || voices[0];
  utterance.lang = utterance.voice.lang;
  utterance.rate = rate;
  utterance.onstart = () => {
   if (version !== current || state.status !== 'loading') return;
   update('playing',source);
   onStarted?.();
  };
  utterance.onend = () => { if (version === current) update('idle'); };
  utterance.onerror = event => {
   if (version === current) update(['interrupted','canceled'].includes(event.error) ? 'idle' : 'error',source);
  };
  update('loading',source);
  try { synthesizer.speak(utterance); }
  catch { if (version === current) update('error',source); }
 }
 return {speak,stop,snapshot:()=>state};
}
