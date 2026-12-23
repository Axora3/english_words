import { dayKey, shuffle } from './core.js';
import { normalAnswer } from './practice.js';
import { weakWords } from './weak-words.js';
import { memoryScene } from './visual-memory.js';

export const privateLearningKey = 'english-words-private-learning-v1';
const fresh = () => ({ minutes: 15, placement: null, journal: {}, notes: {}, stories: {}, focus: [] });

export function privateLearningStore(storage, scope = 'guest') {
  const storageKey = privateLearningKey + ':' + scope;
  let current = fresh();
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  function load() {
    const raw = storage.getItem(storageKey);
    if (raw == null) return fresh();
    const value = JSON.parse(raw);
    const entry = ([id,item]) => /^[\w-]+$/.test(id) && record(item) && typeof item.text === 'string'
      && (item.history == null || (Array.isArray(item.history) && item.history.every(text=>typeof text === 'string')));
    if (!record(value) || !['notes','journal','stories'].every(k=>record(value[k])) || !Array.isArray(value.focus)
        || !Object.entries(value.notes).every(entry) || !Object.entries(value.journal).every(entry)
        || (value.drafts != null && (!record(value.drafts) || Object.values(value.drafts).some(text=>typeof text !== 'string')))
        || (value.placement != null && (!record(value.placement.scores) || !Object.values(value.placement.scores).every(record)))
        || (value.extra != null && (!Array.isArray(value.extra)||value.extra.length>=extension.length||!value.extra.every(v=>typeof v==='string')||!Array.isArray(value.base)||value.base.length!==assessment.length||!value.base.every((v,i)=>typeof v==='string'||(v===null&&assessment[i].audio))))
        || (value.answers != null && (!Array.isArray(value.answers) || value.answers.length >= assessment.length
          || !value.answers.every((answer,i)=>answer === null ? assessment[i].audio : typeof answer === 'string'))))
      throw Error('invalid learning records');
    return { ...fresh(), ...value };
  }
  let failed = false;
  try { current = load(); } catch { failed = true; }
  return {
    read: () => current,
    get damaged() { return failed; },
    save(change) {
      if (failed) return false;
      try {
        // Apply to the most recent copy so another tab's independent edits survive.
        const next = load();
        if (change(next) === false) return false;
        storage.setItem(storageKey, JSON.stringify(next));
        current = next;
        return true;
      } catch { return false; }
    }
  };
}

export function dailyChoice(items, date = new Date()) {
  const [year, month, day] = dayKey(date).split('-').map(Number);
  return items[Math.floor(Date.UTC(year, month - 1, day) / 86_400_000) % items.length] ?? null;
}

export function smartQueue(state, words, now = Date.now()) {
  const recall = new Map();
  for(const {id,correct} of state.reviews){
    const recent = recall.get(id) || [];
    recent.push(Boolean(correct));
    if(recent.length>5)recent.shift();
    recall.set(id,recent);
  }
  const weak = new Map(weakWords(state, now).map(item => [item.id, item]));
  const difficult = new Set(state.difficult);
  return words.flatMap(word => {
    const learned = state.learned[word.id];
    if (!learned) return [];
    const errors = weak.get(word.id);
    const due = learned.dueAt <= now;
    const recent=recall.get(word.id)||[];
    const uncertain=recent.length>=2 && recent.filter(Boolean).length/recent.length<0.7;
    const reasons = [uncertain && 'uncertain',due && 'due', errors?.errors > 1 && 'frequent', difficult.has(word.id) && 'difficult', errors?.lastMistake > now - 86400000 * 7 && 'recent', learned.stage === 0 && 'new'].filter(Boolean);
    if (!reasons.length) return [];
    const score = Number(uncertain) * 3 + Number(due) * 8 + Number(difficult.has(word.id)) * 4 + (errors?.priority ?? 0) + Number(learned.stage === 0);
    return [{ word, reasons, score }];
  }).sort((a, b) => b.score - a.score || a.word.id.localeCompare(b.word.id));
}

export function dailyPlan(state, words, minutes, date = new Date(), goal='balanced') {
  const now = date.getTime();
  const day = state.days[dayKey(date)];
  const available = day ? day.ids.filter(id => !state.learned[id]).length : Math.min(state.settings.dailyTarget, words.filter(word => !state.learned[word.id]).length);
  const newWords=Math.min(available,Math.floor(minutes/2));
  const review = smartQueue(state, words, now).length;
  const practice = (state.advanced?.practice ?? []).slice(-30);
  const listening = practice.filter(item => item.mode.startsWith('listening') || item.mode==='game-audio-art');
  const grammarCount = Object.keys(state.grammar?.completed ?? {}).length;
  const weakListening = listening.length === 0 || listening.some(item => !item.correct);
  const tasks = [
    ['review', Math.min(minutes >= 20 ? 8 : 5, review), 4, 'smart'],
    ['new', newWords, 4, 'learn'],
    ['listening', 1, 3, 'stories'],
    ['grammar', 1, 4, 'grammar'],
    ['speaking', 1, 3, 'dialogue'],
    ['practice', 1, 3, 'games'],
    ['story', 1, 4, 'stories']
  ];
  if (grammarCount === 0 && !weakListening) [tasks[2], tasks[3]] = [tasks[3], tasks[2]];
  const priority={conversation:'speaking',reading:'story',exam:'grammar'}[goal];
  const latest=state.tests.at(-1)?.answers || [];
  const needsPractice=latest.length && latest.filter(x=>x.correct).length/latest.length<0.7;
  const speaking=state.advanced?.speaking?.some(x=>x.at<=now&&x.at>=now-7*86400000);
  function rank([id]){
    if(id===priority)return 0;
    if(id==='review')return 1;
    if(id==='practice'&&needsPractice)return 2;
    if(id==='new')return 3;
    if(id==='speaking'&&!speaking)return 4;
    return 5;
  }
  tasks.sort((a,b)=>rank(a)-rank(b));
  let remaining = minutes;
  return tasks.flatMap(([id, count, duration, route]) => {
    if (!count || duration > remaining) return [];
    remaining -= duration;
    return [{ id, count, duration, route }];
  });
}

// A projection, not a promise. Recompute daily from the remaining inventory.
export function studyWeek(state,words,minutes,goal,date=new Date()){
  let remaining=words.filter(w=>!state.learned[w.id]).length;
  return Array.from({length:7},(_,index)=>{
    const d=new Date(date);
    d.setDate(d.getDate()+index);
    const key=dayKey(d);
    const due=words.filter(w=>{
      const record=state.learned[w.id];
      if(!Number.isFinite(record?.dueAt))return false;
      const scheduled=dayKey(new Date(record.dueAt));
      return index===0?scheduled<=key:scheduled===key;
    }).length;
    const scheduled=state.days[key]?.ids.filter(id=>!state.learned[id]).length;
    const count=Math.min(remaining,scheduled??state.settings.dailyTarget,Math.max(0,Math.floor((minutes-(due?4:0))/2)));
    remaining-=count;
    const practice={conversation:['speaking','listening'],exam:['grammar','practice'],reading:['story','new']}[goal]||['grammar','speaking','story'];
    return {key,due,count,focus:practice[index%practice.length]};
  });
}

export const assessment = [
  { area: 'vocabulary', question: 'Which word means “a long trip”?', options: ['a journey', 'a window', 'a habit'], answer: 'a journey', level: 'A1' },
  { area: 'grammar', question: 'Mina ___ at the library every Tuesday.', options: ['studies', 'study', 'studying'], answer: 'studies', level: 'A1' },
  { area: 'reading', question: 'Tom was late because his bus broke down. Why was Tom late?', options: ['The bus stopped working.', 'He missed a flight.', 'He lost his keys.'], answer: 'The bus stopped working.', level: 'A2' },
  { area: 'listening', question: 'Where will the speakers meet?', audio: 'The library closes at six, so let us meet at the café instead.', options: ['At the library', 'At the café', 'At the station'], answer: 'At the café', level: 'A2' },
  { area: 'writing', question: 'Rewrite in the past tense: “She goes home.”', answer: 'She went home.', level: 'A2' },
  { area: 'vocabulary', question: 'You can trust Bea to keep her promises. What is she?', options: ['reluctant', 'reliable', 'restless'], answer: 'reliable', level: 'B1' },
  { area: 'grammar', question: 'If I had known, I ___ earlier.', options: ['will leave', 'would have left', 'had leave'], answer: 'would have left', level: 'B1' },
  { area: 'reading', question: '“Although the path was steep, the group decided to keep climbing.” What does “although” signal?', options: ['A reason', 'A sequence', 'A contrast'], answer: 'A contrast', level: 'B1' }
];

export const extension=[
 {area:'grammar',level:'B2',question:'The report needs ___ before we submit it.',options:['to revise','revising','revise'],answer:'revising'},
 {area:'vocabulary',level:'B2',question:'The deadline was brought forward. What changed?',options:['It is earlier.','It is later.','It was removed.'],answer:'It is earlier.'},
 {area:'reading',level:'B2',question:'Despite rising visitor numbers, the gallery barely broke even. What can we infer?',options:['It closed.','Attendance declined.','Income nearly matched costs.'],answer:'Income nearly matched costs.'},
 {area:'grammar',level:'C1',question:'Rarely ___ such a compelling case for reform.',options:['we have seen','have we seen','have seen we'],answer:'have we seen'},
 {area:'reading',level:'C1',question:'The review praised the ambition of the plan, if not its feasibility. What was questioned?',options:['Whether it could work','Whether its aims were bold','Whether it was reviewed'],answer:'Whether it could work'},
 {area:'writing',level:'C1',question:'Complete with the past participle of “know”: Had I ___, I would have called.',answer:'known'}
];
export function placementResult(answers, extra=[]) {
  const scores = {};
  assessment.forEach((item, index) => {
    const value = answers[index];
    if (!value) return;
    const score = scores[item.area] ??= { correct: 0, total: 0 };
    score.total++;
    score.correct += Number(normalAnswer(value) === normalAnswer(item.answer));
  });
  const total = Object.values(scores).reduce((sum, item) => sum + item.total, 0);
  const correct = Object.values(scores).reduce((sum, item) => sum + item.correct, 0);
  const level = correct >= 7 && scores.grammar?.correct === 2 ? 'B1' : correct >= 4 ? 'A2' : 'A1';
  const result={ level, total, correct, scores };
  if(level!=='B1'||extra.length!==extension.length)return result;
  const matches=extension.map((q,i)=>normalAnswer(q.answer)===normalAnswer(extra[i]||''));
  const upper=matches.slice(0,3).filter(Boolean).length;
  const advanced=matches.slice(3).filter(Boolean).length;
  return {...result,level:upper<2?'B1':advanced===3?'C1':'B2',upper,advanced};
}

export function gameQuestion(words, mode, seen = [], random = Math.random) {
  const visual=['picture','word-art','audio-art','sentence-art','recall','mnemonic'].includes(mode);
  const related={synonym:'synonyms',antonym:'antonyms'}[mode];
  const pool = words.filter(word => (!visual || memoryScene(word)) && (!related || word[related]?.length));
  const word = shuffle(pool.filter(word => !seen.includes(word.id)), random)[0];
  if (!word) return null;
  const key = mode === 'match' ? 'translation' : 'word';
  const expected = word[key];
  if (related){
    const answers=word[related];
    const expected=answers[0];
    const distractors=[...new Set(pool.flatMap(item=>item[related]).filter(term=>!answers.includes(term)&&term!==word.word))];
    return {word,expected,options:shuffle([expected,...shuffle(distractors,random).slice(0,3)],random)};
  }
  if (mode==='spelling')return {word,expected,options:[],cue:word.translation};
  if (mode==='recall') return {word,expected,options:[]};
  if (['word-art','audio-art','sentence-art'].includes(mode)) {
    const distractors=shuffle(pool.filter(other=>other.id!==word.id),random).slice(0,3);
    const pictures=shuffle([word,...distractors],random);
    return {word,expected,pictures,options:pictures.map(item=>item.word)};
  }
  if (mode === 'scramble') {
    const letters = [...word.word];
    const shuffled = shuffle(letters, random).join('');
    return { word, expected, options: [], cue: shuffled === expected ? letters.reverse().join('') : shuffled };
  }
  const other = [...new Set(pool.filter(item => item.id !== word.id).map(item => item[key]).filter(value => value && value !== expected))];
  return { word, expected, options: shuffle([expected, ...shuffle(other, random).slice(0, 3)], random) };
}
