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
