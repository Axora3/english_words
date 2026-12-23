const levelSize = 50;
export const avatarRewards = {welcome:null,reading:'words-1',headphones:'listening-50',trophy:'perfect-quiz'};

export function availableAvatars(state) {
 const earned = state.advanced?.achievements || {};
 return Object.keys(avatarRewards).filter(pose=>avatarRewards[pose]===null||Object.hasOwn(earned,avatarRewards[pose]));
}

function utcDay(at) {
 const date = new Date(at);
 return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : null;
}

/** Rebuild rewards from the same records that backups and the three-way merge preserve. */
export function xpEvents(state) {
 const events = new Map();
 function award(key, at, xp) {
  if (!Number.isFinite(at)) return;
  const previous = events.get(key);
  if (!previous || at < previous.at) events.set(key, {key, at, xp});
 }
 for (const [id, word] of Object.entries(state.learned)) award('word:'+id, word.learnedAt, 10);
 for (const [id, lesson] of Object.entries(state.grammar?.completed || {})) award('grammar:'+id, lesson.at, 30);
 for (const [id, at] of Object.entries(state.advanced?.stories || {})) award('story:'+id, at, 20);
 for (const review of state.reviews) {
  const day = utcDay(review.at);
  if (day && review.correct) award(`review:${day}:${review.id}`, review.at, 5);
 }
 for (const attempt of state.advanced?.practice || []) {
  const day = utcDay(attempt.at);
  if (day && attempt.correct) award(`practice:${day}:${attempt.mode}:${attempt.wordId}`, attempt.at, 15);
 }
 for (const test of state.tests) {
  const day = utcDay(test.finishedAt);
  if (day && test.questions.length && test.answers.length === test.questions.length) award('test:'+day, test.finishedAt, 25);
 }
 for (const [day, challenge] of Object.entries(state.advanced?.challenges || {})) {
  if (Number.isInteger(challenge.points) && challenge.points > 0) award('challenge:'+day, challenge.claimedAt, challenge.points);
 }
 return [...events.values()].sort((a,b) => a.at-b.at || a.key.localeCompare(b.key));
}

export function rewardSummary(state) {
 const xp = xpEvents(state).reduce((sum, event) => sum + event.xp, 0);
 return {xp, level: Math.floor(xp/levelSize)+1, progress:xp%levelSize, target:levelSize};
}
