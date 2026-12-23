import {baseWords} from './words.js';
import {icon} from './icons.js';
import {esc} from './ui.js';

const scenes = {
 serendipity:[
  'Хуучин номоо нээхэд дундаас нь мартсан гэрэл зураг гэнэт олдож байна гэж төсөөл.',
  'Picture opening an old book and unexpectedly finding a photograph inside.',
  '<circle cx="37" cy="39" r="23" fill="#fae5a2"/><path d="M0 114q40-23 99-9t125-1v40H0Z" fill="#b5ce88"/><path d="M41 112 51 55q31-10 56 14 36-18 63-6l10 57q-39-13-74 3-38-16-65-11Z" fill="#fff8dd" stroke="#568059" stroke-width="4" stroke-linejoin="round"/><path d="M106 72v49m-47-51q20-5 37 7m-41 4q19-4 37 6m-39 6q17-3 35 6" fill="none" stroke="#c8b68b" stroke-width="2.5" stroke-linecap="round"/><path d="m124 55 41-11 11 40-42 11Z" fill="#f3d68d" stroke="#6f7952" stroke-width="2"/><path d="m132 80 10-20 10 8 5-8 11 11 2 9-34 9Z" fill="#82aa77"/><path d="M188 39v18m-9-9h18" stroke="#bb7419" stroke-width="3" stroke-linecap="round"/>'
 ],
 embrace:[
  'Уулзаагүй удсан найзыгаа хараад эелдгээр тэврэх мөчийг төсөөл.',
  'Imagine meeting a friend after a long time and giving them a hug.',
  '<circle cx="109" cy="65" r="52" fill="#f5e2a8"/><path d="M0 106q54-18 108 6 66-27 116-5v37H0Z" fill="#b6d28f"/><circle cx="92" cy="60" r="16" fill="#d29b64"/><circle cx="127" cy="58" r="16" fill="#f2bb85"/><path d="M64 124V98q8-25 26-22 23 1 27 28v20Z" fill="#648d4e"/><path d="M109 124v-25q2-22 17-24 23 2 34 27v22Z" fill="#dd8f54"/><path d="M76 90q22 24 49 4m19-6q-16 24-42 14" fill="none" stroke="#f0be88" stroke-width="9" stroke-linecap="round"/>'
 ],
 resilient:[
  'Шуурганы дараа салхинд нугарсан ч хугараагүй мод дахин өндийж байгааг төсөөл.',
  'Picture a young tree bending in a storm and straightening again afterward.',
  '<path d="M0 113q57-24 111-5 58-23 113-5v41H0Z" fill="#94b97c"/><path d="M34 28h32m-49 11h36m-28 13h52M149 31h33m-28 12h44" stroke="#8aaeb0" stroke-width="4" stroke-linecap="round"/><path d="M102 126q0-38 38-64" fill="none" stroke="#705636" stroke-width="10" stroke-linecap="round"/><path d="M126 81q-31 4-41-15 24-16 41 15Zm7-9q-13-24 3-37 21 15-3 37Zm4 3q25-32 48-16-16 27-48 16Z" fill="#648e50"/>'
 ],
 curiosity:[
  'Өвсөн дундах жижиг навчийг томруулдаг шилээр сонирхон ажиглаж байна гэж төсөөл.',
  'Imagine examining a tiny leaf in the grass through a magnifying glass.',
  '<path d="M0 107q64-24 119 2 52-19 105-12v47H0Z" fill="#9bc377"/><path d="M125 85l44 35" stroke="#987752" stroke-width="15" stroke-linecap="round"/><circle cx="99" cy="61" r="41" fill="#bfe0db" stroke="#386956" stroke-width="6"/><path d="M70 73q-6-42 60-43 10 47-39 56Z" fill="#7aac57"/><path d="M78 83q17-29 38-44m-29 29 23-2m-14-10-1-10" fill="none" stroke="#476d3c" stroke-width="3" stroke-linecap="round"/>'
 ],
 journey: [
  'Толгодын дундуур алсад үргэлжлэх зам, үүргэвчтэй эхэлж буй аяллаа төсөөл.',
  'Picture a road winding through the hills as you set out with a backpack.',
  '<path fill="#8aac6a" d="M0 97 58 42l59 53 55-42 52 43v48H0Z"/><path fill="#567d53" d="M0 104q56-30 108-11t116 4v47H0Z"/><path fill="#eacc84" d="M63 144q-8-14 39-28t27-24q37 14-3 29t-16 23z"/><circle cx="164" cy="33" r="14" fill="#efbb52"/>'
 ],
 thrive: [
  'Нарны гэрэлд цонхны тавцан дээрх ургамал шинэ навчаа дэлгэж байна гэж төсөөл.',
  'Picture a plant opening fresh leaves on a sunny windowsill.',
  '<circle cx="171" cy="41" r="23" fill="#efc05d"/><path fill="#c58d52" d="M80 97h64l-9 35H90Z"/><path d="M112 98V40" stroke="#3d702d" stroke-width="5"/><path fill="#6d9e5a" d="M111 82Q72 84 66 56q33-4 45 26Zm3-17q6-30 39-23-6 29-39 23Zm-2-10Q88 52 89 28q24 4 23 27Z"/>'
 ],
 balance: [
  'Хоёр талдаа адил жинтэй чулуу тавьсан дамнуурга тэгш байгааг төсөөл.',
  'Picture a seesaw staying level with an equally heavy stone on each side.',
  '<path fill="#84a66d" d="m112 79 24 50H88Z"/><path d="M37 80h150" stroke="#3e694a" stroke-width="8" stroke-linecap="round"/><path fill="#e9cd8b" d="M45 76q-9-18 13-26 20 1 24 26Zm101 0q-4-18 18-25 17 4 19 25Z"/>'
 ],
 discover: [
  'Замын хажуугийн чулууг сөхөөд доороос нь гялалзах талст олж байна гэж төсөөл.',
  'Picture turning over a stone and discovering a shining crystal beneath it.',
  '<path fill="#82a76c" d="M0 104q60-35 110-12t114 6v46H0Z"/><path fill="#668367" d="M42 96q0-25 27-39l27 10 10 27Z"/><path fill="#ffffff" d="m135 74 9-21 13 21-8 26h-8Z"/><path fill="#64a9b0" d="m133 76 12-18 12 18-8 24h-8Z"/><path d="M174 50v16m-8-8h16m-66-21 10 8" stroke="#956016" stroke-width="3" stroke-linecap="round"/>'
 ],
 reflect: [
  'Нуурын усанд толгодын дүр хэрхэн толин тусгал шиг харагдахыг төсөөл.',
  'Picture the outline of the hills reflected like a mirror in a lake.',
  '<path fill="#9fbd78" d="M0 75 55 31l38 25 36-21 64 40H0Z"/><path fill="#a7d2cb" d="M0 75h224v69H0Z"/><path fill="#83afa1" d="m0 75 55 44 38-25 36 21 64-40H0Z"/><path d="M23 87h35m80 13h47M34 130h57" stroke="#e9f2dd" stroke-width="3" stroke-linecap="round"/>'
 ],
 tranquil: [
  'Үүрийн нам гүмд нуурын толигор ус, алсад тусах нарны гэрлийг төсөөл.',
  'Picture still water at dawn with the sun touching the far edge of the lake.',
  '<circle cx="152" cy="58" r="22" fill="#efd07b"/><path fill="#859d70" d="M0 78 38 46l54 32 32-11 23 11h77v15H0Z"/><path fill="#a8cfcb" d="M0 88h224v56H0Z"/><path d="M134 99h38m-28 11h20m-28 11h36M45 111h36" stroke="#fae6a3" stroke-width="3" stroke-linecap="round"/>'
 ]
};

// Small original pictograms use a consistent palette for story covers and recall.
const vignette = (mn,en,content) => [mn,en,`<ellipse cx="112" cy="121" rx="86" ry="10" fill="#cbdca8"/><g fill="#ffd170" stroke="#375637" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${content}</g>`];
const star = '<path d="m112 23 13 29 32 3-24 23 6 32-27-16-27 16 6-32-24-23 32-3Z"/>';
const heart = '<path fill="#f39262" d="M112 104C43 70 83 17 112 51c29-34 69 19 0 53Z"/>';
const leaf = '<path fill="#90bf64" d="M112 90Q66 85 69 48q48 1 43 42 1-46 46-50 4 37-46 50v29"/>';
const book = '<path fill="#fff7da" d="M112 53Q80 34 43 44v67q34-10 69 5 36-15 69-5V44q-37-10-69 9v63"/>';
const mountain = '<path fill="#91ba83" d="m25 117 52-71 16 17 28-40 76 94Z"/><path fill="#fffbde" d="m94 62 27-39 30 39-20-8-10 9-13-8Z"/>';
const flag = '<path fill="#f39352" d="M121 23V6h36l-6 7 6 7h-36"/>';
const extraScenes={
 achieve:vignette('Оргилд туг хатгаснаа санаарай.','Imagine planting a flag at the summit.',mountain+flag),
 grateful:vignette('Талархлын захидал дотроос зүрх гарч ирнэ.','Imagine a heart rising out of a thank-you note.',heart+'<path fill="#fff6db" d="M52 66h120v53H52Zm0 0 60 33 60-33"/>'),
 breathe:vignette('Салхинд навч хөдлөхийг хараад амьсгал аваарай.','Breathe in as the breeze stirs the leaves.',leaf+'<path fill="none" d="M25 30h69q17-12-2-17M28 42h32m100 32h32q9 13-6 15"/>'),
 courage:vignette('Зүрхэн дотроо бамбай мэт зоригийг төсөөл.','Picture a shield protecting a brave heart.','<path fill="#85b297" d="M112 17q23 12 59 12 6 72-59 96-65-24-59-96 36 0 59-12Z"/>'+heart),
 gentle:vignette('Нарийн өд зөөлөн газардаж байна.','Imagine a feather floating gently to the ground.','<path fill="#fff7dc" d="m59 121 73-79M74 105q-13-68 79-85 17 49-15 64l-13-2 3 9q-13 15-54 14Z"/><path d="m74 105 58-63"/>'),
 improve:vignette('Шат ахих бүрд чадвар чинь сайжирна.','See your skill rising a step at a time.','<path fill="#a7ca6d" d="M39 117V92h45V69h46V47h48v70Z"/><path fill="none" d="M44 72 134 21m-26-2 26 2-6 22"/>'),
 opportunity:vignette('Шинэ боломж нээгдсэн хаалгаар гэрэлтэнэ.','An open door reveals a sunny path.','<path fill="#fff5c0" d="M70 119V19h84v100Z"/><circle cx="126" cy="51" r="16"/><path fill="#7eb78b" d="M70 119V19l39 13v97Z"/><circle cx="97" cy="78" r="3"/>'),
 purpose:vignette('Зорилгоо байны голд онож байна гэж сана.','Picture aiming at the centre of a target.','<circle fill="#fff9e3" cx="105" cy="72" r="50"/><circle fill="#f7a873" cx="105" cy="72" r="32"/><circle cx="105" cy="72" r="12"/><path d="m105 72 61-54m-19 16 4-19 16-6-1 11 13 1-12 14Z"/>'),
 wonder:vignette('Шөнийн оддыг гайхан ширтээрэй.','Look up in wonder as the stars appear.',star+'<path fill="none" d="M42 28v22m-11-11h22m126 40v20m-10-10h20M162 22v14m-7-7h14"/>'),
 abundant:vignette('Сагс дүүрэн ургац төсөөлөөрэй.','Picture a basket overflowing with fruit.','<g fill="#f28c50"><circle cx="72" cy="55" r="23"/><circle cx="108" cy="40" r="25"/><circle cx="151" cy="56" r="24"/><circle cx="104" cy="67" r="21"/></g><path d="M41 69h142l-17 48H58Zm34 2 7 44m30-44v44m36-44-7 44"/>'),
 essential:vignette('Ургамалд ганц дусал ус ч амин чухал.','Picture a drop of water vital to a seedling.',leaf+'<path fill="#75bfda" d="M112 11q-26 32 0 35 26-3 0-35Z"/>'),
 kindness:vignette('Сайхан сэтгэлээр бэлэг барина.','Picture a gift wrapped with kindness.',heart+'<path fill="#f6c35b" d="M54 65h116v54H54Zm0 17h116M112 65v54"/>'),
 adapt:vignette('Чулууг тойрон ургасан ургамал орчиндоо дасан зохицно.','A plant adapts by bending around a stone.','<path fill="#a5b1a5" d="m38 116 15-43 41-7 31 49Z"/><path fill="#8fbc5a" d="M147 116q5-46-42-62-43 1-44-36 42-2 44 36 8-39 51-30-6 36-51 30"/>'),
 vivid:vignette('Борооны дараах тод солонгыг сана.','Remember the vivid colours of a rainbow.','<path fill="#ee845a" d="M29 112a83 83 0 0 1 166 0Z"/><path d="M48 112a64 64 0 0 1 128 0Z"/><path fill="#76b19d" d="M67 112a45 45 0 0 1 90 0Z"/><path fill="#e6efd5" d="M86 112a26 26 0 0 1 52 0Z"/>'),
 wisdom:vignette('Уншсан ном бүрийн мэргэн санааг гэрэл мэт төсөөл.','A bright idea lights up the pages of a book.',book+'<circle cx="112" cy="40" r="24"/><path d="M103 64v12h18V64M74 23l-9-8m84 8 9-8"/>'),
 begin:vignette('Шинэ өглөөний нар мандлаа.','A new day begins as the sun rises.','<circle cx="112" cy="78" r="40"/><path fill="#8ab482" d="M22 119V76q30-19 92 9 48-24 88-11v45Z"/><path d="M112 12v11m54 8-10 10m-98-10 10 10"/>'),
 friend:vignette('Хоёр найз зэрэгцэн зогсоно.','Picture two friends standing side by side.','<circle cx="74" cy="52" r="30"/><circle fill="#94c57d" cx="150" cy="52" r="30"/><path d="M39 118q35-73 73 0Z"/><path fill="#94c57d" d="M112 118q35-73 73 0Z"/><path fill="none" d="M64 57q10 11 20 0m56 0q10 11 20 0"/>'),
 learn:vignette('Номын хуудас дээр анхны үсгээ бичээрэй.','Picture learning the first letters in an open book.',book+'<path fill="none" d="m64 90 14-32 13 32m-21-10h15m73-14q-29-19-29 10t29 9"/>'),
 meticulous:vignette('Тэмдэглэл бүрийг нэгбүрчлэн шалгана.','Check every item on the list carefully.','<rect x="69" y="20" width="86" height="99" rx="7" fill="#fff9dc"/><path fill="none" d="m82 43 5 5 11-12m-16 32 5 5 11-12m-16 32 5 5 11-12M111 44h29m-29 25h29m-29 25h29"/>'),
 perseverance:vignette('Оргил хүртэл зогсолтгүй өгсөх урт замыг хар.','Trace a winding trail all the way to the top.',mountain+'<path fill="none" stroke="#fff9cb" stroke-width="6" d="M78 115q110-11 41-22t3-31"/>')
};
Object.assign(scenes,extraScenes);

const covers=[
 '<rect x="49" y="20" width="126" height="96" fill="#9bd3e5"/><circle cx="140" cy="50" r="18"/><path fill="none" d="M64 50q11-9 20 0 8-9 17 0M112 20v96M49 70h126"/>',
 '<rect x="37" y="39" width="150" height="66" rx="14"/><path fill="#fff9cc" d="M47 51h130v28H47ZM77 51v28m31-28v28m34-28v28"/><circle cx="66" cy="109" r="12" fill="#82978d"/><circle cx="157" cy="109" r="12" fill="#82978d"/>',
 '<path d="M31 56h56v37q-24 38-56 0ZM87 62q36 0 0 25"/><path fill="#8bc9dd" d="M119 56h56v37q-24 38-56 0ZM175 62q36 0 0 25"/><path d="M60 40q-13-9 0-19m86 19q-13-9 0-19" fill="none"/>',
 '<path fill="#fffbe1" d="M32 116h160L151 65l-39 51-40-51Zm40-51h79L112 19Z"/>',
 '<path fill="#fffae5" d="M65 117q-13-46 15-70L70 18h84l-11 29q31 39 15 70Z"/><path d="M80 47h63m-30 54V61m0 32-17-15m17 4 16-14"/>',
 leaf,
 '<path fill="#96c064" d="M50 119 63 51h98l13 68ZM85 51q28-68 54 0" /><circle cx="112" cy="85" r="20" fill="#f7904e"/>',
 mountain+'<path fill="#8dc8df" d="M20 117q5-28 80-16t99-8v26Z"/>',
 '<path fill="#8dc8df" d="M29 102q44-17 83 0t83 0v18H29Z"/><path fill="#ff994d" d="M28 82Q111-36 196 82l-12 8Q110-9 40 90Z"/>'
];
export function storyArt(index){
 return sceneImage(vignette('','',covers[index]||book));
}

export function memoryScene(word) {
 return word && baseWords.some(entry => entry.id === word.id && entry.word === word.word) ? scenes[word.word] : null;
}

export function sceneImage(scene, description = '') {
 const label = description ? `role="img" aria-label="${esc(description)}"` : 'aria-hidden="true"';
 return `<svg class="recall-art" viewBox="0 0 224 144" ${label}><rect width="224" height="144" fill="#e6efd5"/>${scene[2]}</svg>`;
}

export function vocabularyArt(word) {
 const scene = memoryScene(word);
 return scene ? `<div class="vocabulary-art">${sceneImage(scene)}</div>` : '';
}

export function memoryPrompt(word, language, {illustrate=true} = {}) {
 const mn = language === 'mn';
 const scene = memoryScene(word);
 const hint = scene ? scene[mn ? 0 : 1] : word.example
  ? (mn ? 'Жишээ өгүүлбэр дэх үйл явдлыг нүдэндээ дүрслээрэй.' : 'Picture the situation in the example sentence.')
  : (mn ? 'Энэ үгийг хэрэглэж болох нэг нөхцөл байдлыг төсөөлөөрэй.' : 'Picture a situation where you could use this word.');
 const art = scene&&illustrate ? sceneImage(scene) : icon('eye');
 return `<figure class="recall-prompt${scene&&illustrate?' has-scene':''}">${art}<figcaption><strong>${mn?'Төсөөлөөд тогтоо':'Picture it to remember'}</strong><p>${esc(hint)}</p></figcaption></figure>`;
}
