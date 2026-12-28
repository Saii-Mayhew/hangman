const KEY = 'scores';

export const loadScores = () => JSON.parse(localStorage.getItem(KEY) || '[]');

export function saveScore(record) {
  const scores = [...loadScores(), record];
  localStorage.setItem(KEY, JSON.stringify(scores));
  return scores;
}

// win bonus 50 + up to 50 for letters found - 5 per mistake
export function calcScore(won, found, length, wrong) {
  return Math.max(0, (won ? 50 : 0) + Math.round((50 * found) / length) - wrong * 5);
}