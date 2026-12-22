import { dayKey, shuffle } from './core.js';
import { normalAnswer } from './practice.js';
import { weakWords } from './weak-words.js';
import { memoryScene } from './visual-memory.js';

export const privateLearningKey = 'english-words-private-learning-v1';
const fresh = () => ({ minutes: 15, placement: null, journal: {}, notes: {}, stories: {}, focus: [] });

export function privateLearningStore(storage, scope = 'guest') {
  const storageKey = privateLearningKey + ':' + scope;
  let current = fresh();
  let failed = false;
  try {
    const raw = storage.getItem(storageKey);
    if (raw) {
      const value = JSON.parse(raw);
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('invalid learning data');
      if (!['notes','journal','stories'].every(k=>value[k] && typeof value[k]==='object' && !Array.isArray(value[k])) || !Array.isArray(value.focus)) throw Error('invalid learning records');
      current = { ...current, ...value };
    }
  } catch { failed = true; }
  return {
    read: () => current,
    save(change) {
      if (failed) return false;
      const next = structuredClone(current);
      change(next);
      try { storage.setItem(storageKey, JSON.stringify(next)); }
      catch { return false; }
      current = next;
      return true;
    }
  };
}

export function dailyChoice(items, date = new Date()) {
  const [year, month, day] = dayKey(date).split('-').map(Number);
  return items[Math.floor(Date.UTC(year, month - 1, day) / 86_400_000) % items.length] ?? null;
}

export function smartQueue(state, words, now = Date.now()) {
  const weak = new Map(weakWords(state, now).map(item => [item.id, item]));
  const difficult = new Set(state.difficult);
  return words.flatMap(word => {
    const learned = state.learned[word.id];
    if (!learned) return [];
    const errors = weak.get(word.id);
    const due = learned.dueAt <= now;
    const reasons = [due && 'due', errors?.errors > 1 && 'frequent', difficult.has(word.id) && 'difficult', errors?.lastMistake > now - 86400000 * 7 && 'recent', learned.stage === 0 && 'new'].filter(Boolean);
    if (!reasons.length) return [];
    const score = Number(due) * 8 + Number(difficult.has(word.id)) * 4 + (errors?.priority ?? 0) + Number(learned.stage === 0);
    return [{ word, reasons, score }];
  }).sort((a, b) => b.score - a.score || a.word.id.localeCompare(b.word.id));
}

export function dailyPlan(state, words, minutes, date = new Date()) {
  const now = date.getTime();
  const day = state.days[dayKey(date)];
  const newWords = day ? day.ids.filter(id => !state.learned[id]).length : Math.min(state.settings.dailyTarget, words.filter(word => !state.learned[word.id]).length);
  const review = smartQueue(state, words, now).length;
  const practice = (state.advanced?.practice ?? []).slice(-30);
  const listening = practice.filter(item => item.mode.startsWith('listening'));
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
  let remaining = minutes;
  return tasks.flatMap(([id, count, duration, route]) => {
    if (!count || duration > remaining) return [];
    remaining -= duration;
    return [{ id, count, duration, route }];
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

export function placementResult(answers) {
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
  return { level, total, correct, scores };
}

export function gameQuestion(words, mode, seen = [], random = Math.random) {
  const visual=['picture','word-art','audio-art','sentence-art','recall','mnemonic'].includes(mode);
  const pool = words.filter(word => !visual || memoryScene(word));
  const word = shuffle(pool.filter(word => !seen.includes(word.id)), random)[0];
  if (!word) return null;
  const key = mode === 'match' ? 'translation' : 'word';
  const expected = word[key];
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
