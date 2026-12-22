const book = '<g stroke="#454e57" stroke-width="2.7" stroke-linejoin="round"><path d="M103 175q22-5 37 10 20-13 38-7l-4 29q-20-4-34 8-16-11-34-8Z" fill="#b6afe2"/><path d="M140 185v30m-27-28q12-1 21 5m13 0q9-5 21-5" fill="none" stroke="#696692" stroke-linecap="round"/></g>';
const headphones = '<path d="M94 130v-9a46 45 0 0 1 92 0v9" fill="none" stroke="#3d5e2b" stroke-width="8"/><rect x="86" y="119" width="15" height="29" rx="7" fill="#416e26"/><rect x="180" y="119" width="15" height="29" rx="7" fill="#416e26"/>';
const wave = '<path class="mascot-wave" d="M168 178c19-6 28-19 31-30 4-12-5-15-10-8l-7 11-2-8c-2-6-11-2-10 5 2 12-5 17-10 22Z" fill="#a4c66a" stroke="#426a35" stroke-width="3"/>';
const trophy = '<g fill="#f5bf3b" stroke="#a46719" stroke-width="2.6"><path d="M183 157h42v11q0 20-21 23-21-3-21-23Z"/><path d="M183 163h-11q0 14 14 14m39-14h11q0 14-14 14m-18 13v14m-12 2h24" stroke-linecap="round" fill="none"/><path d="m204 163 2.7 5 5.5.8-4 3.9 1 5.6-5.2-2.7-5 2.7.9-5.6-4-3.9 5.5-.8Z" fill="#fff7c9" stroke="none"/></g>';
const mic = '<path d="m173 192 23-28" stroke="#304739" stroke-width="9" stroke-linecap="round"/><ellipse cx="198" cy="161" rx="10" ry="12" transform="rotate(28 198 161)" fill="#83a553" stroke="#304739" stroke-width="3"/>';
const pencil = '<path d="m159 197 38-46 8 7-37 46-13 5Z" fill="#f6bf45" stroke="#865425" stroke-width="2.7"/><path d="m159 197 9 7-13 5Z" fill="#fff2cb"/><path d="m197 151 8 7" stroke="#ef8f77" stroke-width="5"/>';
const laptop = '<path d="M103 183h63l-6 28h-60Z" fill="#b6b6ac" stroke="#4d5a50" stroke-width="2.6"/><path d="M91 212h80l-5 5H97Z" fill="#7a857b"/><path d="m130 195 5-4 5 4-5 4Z" fill="#fdf7e4"/>';
const props = {reading:book, studying:book, listening:headphones, headphones, speaking:mic, writing:pencil, working:laptop, trophy, welcome:wave};
const celebration = new Set(['happy','correct','celebrating','level-up','streak','complete','excited','trophy']);

function landscape(resting) {
 return '<path fill="#e4efb0" d="M49 156C26 117 42 60 94 36c47-21 123-15 143 39 20 54-20 113-86 124-49 7-80-7-102-43Z"/>'
  +'<path fill="#c5dc86" d="M7 216c17-31 39-44 65-46 33-1 50 23 76 23 36 0 47-27 79-27 23 0 43 17 52 43v35H7Z"/>'
  +'<path fill="#b2ce68" d="M0 238q23-29 49-24 43 12 76 7 46-12 81-9 35 3 74 15v17H0Z"/>'
  +'<path d="M39 194v-32m0 20q-17-7-15-21 14 1 15 21Zm0-9q1-20 15-24 3 16-15 24ZM244 201v-26m0 14q-14-2-17-16 11-3 17 16Zm0-6q4-15 16-16-1 10-16 16Z" fill="#7ca350" stroke="#658e42" stroke-width="2" stroke-linecap="round"/>'
  +(resting?'<path d="M210 59h19l-19 19h19m8-35h13l-13 13h13" fill="none" stroke="#5d8437" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="62" cy="68" r="4" fill="#edbb39"/><path d="m216 60 11-12m-3 25 15-6M65 131v12m-6-6h12" fill="none" stroke="#ecaf30" stroke-width="3.5" stroke-linecap="round"/>');
}

export function mascot(mood = 'idle', { scene = false } = {}) {
 const pleased = celebration.has(mood);
 const resting = mood === 'sleeping' || mood === 'offline';
 const thinking = mood === 'thinking' || mood === 'confused' || mood === 'incorrect';
 const eyes = resting || pleased
  ? '<path d="M116 126q6 5 12 0m24 0q6 5 12 0" fill="none" stroke="#253923" stroke-width="3.6" stroke-linecap="round"/>'
  : '<g class="mascot-eyes"><ellipse cx="122" cy="125" rx="3.5" ry="5"/><ellipse cx="158" cy="125" rx="3.5" ry="5"/></g>';
 const mouth = pleased ? 'M131 141h18q-9 15-18 0Z' : thinking ? 'M136 143q5-4 10-1' : 'M132 141q8 8 16 0';
 const accessory = props[mood] || (pleased && scene ? wave : '');
 return '<svg class="mascot'+(scene?' mascot-scene':'')+'" data-mood="'+mood+'" viewBox="0 0 280 244" aria-hidden="true" focusable="false">'
  +(scene?landscape(resting):'')
  +'<ellipse cx="143" cy="215" rx="70" ry="7" fill="#496c34" opacity=".18"/>'
  +'<g class="mascot-body"><path d="M174 181q10-19 23-11 14 7 5 22-9 13-26 7Z" fill="#d4e3a1" stroke="#426a35" stroke-width="3"/>'
  +'<path d="M114 152c-18 9-30 34-12 48 14 10 65 11 81-4 15-14 4-37-14-47Z" fill="#9abb61" stroke="#426a35" stroke-width="3"/><path d="M119 163q24-14 48 1 17 15 8 34-30 12-62 1-8-17 6-36Z" fill="#fff2cf"/>'
  +'<path d="M113 192q-20-1-32 12-5 8 13 7h28m42-17q20-1 33 11 5 8-11 8h-30" fill="#90b35b" stroke="#426a35" stroke-width="3" stroke-linecap="round"/>'
  +'<g class="mascot-ears"><path d="M115 102C92 85 83 50 94 26c8-17 24-8 31 11 7 17 7 41 6 58m21 2c-3-21-1-55 15-73 12-14 29-6 25 16-4 26-16 52-30 62" fill="#a6c874" stroke="#365938" stroke-width="3.8" stroke-linejoin="round"/>'
  +'<path d="M115 88c-13-15-20-42-13-58 3-5 9-3 13 7 6 15 8 32 8 51m37 1c0-19 5-46 14-58 7-9 12-4 10 8-4 17-13 43-24 50" fill="#f0cd83"/></g>'
  +'<path d="M91 126c0-25 19-44 49-44s50 19 50 44c0 25-20 40-50 40s-49-15-49-40Z" fill="#a6c874" stroke="#365938" stroke-width="3.8"/><path d="M98 135c6-15 23-20 42-11 20-9 37-4 43 11-3 17-19 27-43 27-25 0-40-10-42-27Z" fill="#fff2cf"/>'
  +'<g fill="#253923">'+eyes+'<path d="M135 133q5-4 10 0l-5 4Z"/></g><path d="'+mouth+'" stroke="#253923" stroke-width="2.6" stroke-linecap="round" fill="'+(pleased?'#253923':'none')+'"/>'
  +'<path d="M104 139h4m64 0h4" stroke="#e29666" stroke-width="3.4" stroke-linecap="round"/>'
  +'<path d="M111 157q29 14 63-2l6 11q-30 18-69 3Z" class="mascot-scarf" fill="#eda633" stroke="#965c1e" stroke-width="2"/><path d="m170 164 23 10-8 11-19-14" class="mascot-scarf" fill="#eda633" stroke="#965c1e" stroke-width="2"/><path d="m125 165 5 5 5-3 6 5 5-4 6 3 5-5" fill="none" stroke="#fff0ad" stroke-width="2" stroke-linecap="round"/>'
  +accessory+'</g>'
  +(pleased&&scene?'<g class="mascot-sparks" fill="#f5bc3c"><path d="m58 84 4 10 10 4-10 4-4 10-4-10-10-4 10-4zm174 27 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><circle cx="220" cy="91" r="4"/></g>':'')+'</svg>';
}
