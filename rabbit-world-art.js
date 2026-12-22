import {mascot} from './mascot.js';
import {seasonalSets} from './rabbit-world.js';
const art={
 scarf:'<path fill="#f4775c" d="M8 21Q30 34 52 20L56 33L46 37L55 49L46 55L35 40Q19 42 5 33Z"/><path fill="none" d="M13 30L19 36L25 33L31 37L38 33"/>',
 hat:'<path fill="#ffda81" d="M12 34Q13 9 31 10Q49 10 50 36Z"/><path stroke="#ce644e" stroke-width="6" d="M14 30H49"/><ellipse cx="31" cy="38" rx="28" ry="7" fill="#ffda81"/>',
 glasses:'<g fill="none"><circle cx="16" cy="33" r="13"/><circle cx="48" cy="33" r="13"/><path d="M29 32Q32 29 35 32"/></g>',
 headphones:'<path fill="none" stroke-width="6" d="M9 40V33A23 23 0 0 1 55 33V40"/><path fill="#7fa743" d="M5 30H16V52H5ZM48 30H59V52H48Z"/>',
 coat:'<path fill="#77a9ca" d="M19 9L32 22L45 9L58 22L51 29L47 25V54H17V25L11 29L5 22Z"/><path d="M32 22V54"/>',
 plant:'<path fill="#8bb95a" d="M31 41Q3 37 7 14Q25 10 31 41Q25 6 42 4Q50 19 31 41Q39 17 55 22Q54 39 31 41Z"/><path fill="#e6996b" d="M15 36H50L45 57H21Z"/>',
 desk:'<path fill="#dbac72" d="M10 26H17V58H10ZM48 26H55V58H48ZM4 20H60V29H4ZM29 29H48V40H29Z"/><path d="M37 34H40"/>',
 lamp:'<path fill="#f6c85c" d="M11 34L21 9H44L54 34Z"/><path fill="#e89662" d="M30 34H35V49Q50 49 50 56H14Q14 49 30 49Z"/>',
 books:'<path fill="#bc9057" d="M6 6H58V58H6Z"/><path fill="#fff5c3" d="M12 12H52V29H12ZM12 35H52V52H12Z"/><path stroke="#669876" stroke-width="6" d="M18 13V28M42 36V51"/><path stroke="#d37c54" stroke-width="6" d="M26 13V28M35 14L40 28M23 35V51M31 36V51"/>',
 picture:'<path fill="#b8e0e5" d="M5 10H59V54H5Z"/><circle cx="45" cy="22" r="6" fill="#ffca60"/><path fill="#8fbc64" d="M5 47L26 23L41 41L49 34L59 46V54H5Z"/>',
 flowers:'<path fill="#84b651" d="M32 56Q8 54 8 38Q27 38 32 56V21V56Q36 33 55 36Q51 55 32 56Z"/><path fill="#ffc553" d="M32 11C42-4 54 12 44 21C62 27 47 43 32 32C25 46 4 33 18 22C4 9 24 1 32 11Z"/><circle cx="31" cy="21" r="7" fill="#f48037"/>',
 trophy:'<path fill="none" d="M19 14H4Q6 32 22 31M46 14H60Q58 32 41 31"/><path fill="#ffc550" d="M15 8H49Q49 36 35 38V49L48 52V57H16V52L29 49V38Q15 36 15 8Z"/>',
 roof:'<path fill="#72adc9" d="M3 41L32 13L61 41L55 49L32 27L9 49Z"/>',
 snow:'<path fill="none" stroke="#507c91" stroke-width="4" d="M32 5V59M9 18L55 46M9 46L55 18M24 10L32 17L40 10M24 54L32 47L40 54M11 27L19 24L18 14M45 50L45 40L54 37M11 37L19 40L18 50M45 14L45 24L54 27"/>'
};
for(const [i,[symbol,,,color]] of seasonalSets.entries()){
 art['cape'+i]=`<path d="M15 10Q32 21 49 10L61 52Q32 61 3 52Z" fill="${color}"/><path d="M12 46Q30 55 52 46" fill="none" stroke="#fff5d0" stroke-width="4"/><circle cx="32" cy="21" r="5" fill="#ffe782"/>`;
 art['charm'+i]=`<circle cx="32" cy="32" r="30" fill="${color}"/><g transform="translate(9 9) scale(.72)">${art[symbol]}</g>`;
}
const group=body=>`<g stroke="#3f573d" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
export function itemArt(id){
 return `<svg aria-hidden="true" viewBox="0 0 64 64" class="rw-art">${group(art[id])}</svg>`;
}
export function dressed(mood,wear,scene=false){
 const positions={hat:'translate(103 47) scale(1.2)',glasses:'translate(104 88) scale(1.12)',coat:'translate(111 158) scale(.9)',headphones:'translate(74 55) scale(2.06)'};
 const extras=wear.filter(id=>Object.hasOwn(positions,id)&&!(id==='headphones'&&['listening','headphones'].includes(mood))&&!(id==='coat'&&['reading','writing'].includes(mood)))
 .map(id=>`<g transform="${positions[id]}">${art[id]}</g>`).join('');
 const cape=wear.find(id=>id.startsWith('cape')&&Object.hasOwn(art,id));
 const cloak=cape&&!['reading','writing'].includes(mood)?`<g transform="translate(112 154) scale(.88)">${art[cape]}</g>`:'';
 return mascot(mood,{scene}).replace('</svg>',group(cloak+extras)+'</svg>');
}
function pine(x,y,s){
 return `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="#7c643c" stroke-width="8" d="M0 0V-70"/><path fill="#669b4b" d="M-34-18Q-39-22-19-49H-27L-11-74H-18L0-110L18-74H11L27-49H19Q39-22 34-18Z"/><path fill="#91be56" d="M0-110V-18H-34L-19-49H-27L-11-74H-18Z" stroke="none"/></g>`;
}
function cottage(x,y,s,roof,tower=false){
 return `<g transform="translate(${x} ${y}) scale(${s})">
 <path fill="#ffeab9" d="M-57 0V-90L0-130L57-90V0Z"/>
 ${tower?'<path fill="#fff1cb" d="M-57-84V-149H-36V-134H-12V-149H12V-134H36V-149H57V-84Z"/>':`<path fill="${roof}" d="M-72-88L0-150L72-88L65-77L0-126L-65-77Z"/>`}
 <path fill="#a86c41" d="M-15 0V-37A15 15 0 0 1 15-37V0Z"/><circle cx="8" cy="-19" r="2"/>
 <path fill="#aad6cb" d="M-46-60H-26V-30H-46ZM26-60H46V-30H26Z"/><path d="M-36-60V-30M36-60V-30M-46-45H-26M26-45H46"/>
 <circle cy="-85" r="13" fill="#ffcb5a"/><path d="M-13-85H13M0-98V-72"/></g>`;
}
export function landscape(tier,blue=false,region=-1){
 const roof=blue?'#729fc2':'#dd804c';
 const island=region===3, mountain=region===2;
 const sky=mountain?'#c6e4ef':island?'#ade0e6':'#f8f1ca';
 return `<svg class="rw-scene" viewBox="0 0 600 280" aria-hidden="true">
 <path fill="${sky}" d="M0 0H600V280H0Z"/><circle cx="467" cy="59" r="33" fill="#ffcf60"/>
 <path fill="#fffdf2" d="M45 66Q46 44 73 49Q88 13 120 41Q155 31 163 66ZM416 84Q420 55 451 66Q475 35 492 69Q525 59 529 84Z"/>
 <path fill="#96b9a6" d="M0 171L129 63L215 145L352 18L536 171Z"/>
 <path fill="#f9f9ee" d="M69 113L129 63L174 106L146 98L127 106L122 92ZM274 91L352 18L423 77L379 73L360 91L337 65Z"/>
 <path fill="#9cca70" d="M0 153Q127 103 282 153Q500 89 600 138V280H0Z"/>
 <path fill="${island?'#66bac9':mountain?'#dcf1ec':'#c6df83'}" d="M0 154Q261 221 600 150V280H0Z"/>
 ${island?'<ellipse cx="319" cy="202" rx="207" ry="42" fill="#c6df83"/>':'<path d="M330 195L266 280H440Z" fill="#eed795"/>'}
 ${group(pine(160,194,.8)+pine(497,200,1)+pine(199,190,1.12)+(region===1?pine(244,178,1.3)+pine(402,200,1.1):'')+
 (tier>=1?cottage(400,202,.72,roof,tier>=3):'')+(tier>=2?cottage(230,201,.82,roof,tier===4):'')+
 cottage(319,212,.84+tier*.09,roof,tier===4)+
 Array.from({length:tier+2},(_,i)=>`<g transform="translate(${170+i*22} 203) scale(.44)">${art.flowers}</g>`).join(''))}
 </svg>`;
}
