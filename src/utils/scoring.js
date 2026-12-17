export function calcStars(score, total = 10) {
  if (score == null || score < 4) return 0;
  if (score >= 8) return 3;
  if (score >= 6) return 2;
  return 1;
}

export function calcTotalStars(worldScores = []) {
  return worldScores.reduce((sum, s) => sum + (s != null ? calcStars(s) : 0), 0);
}

export function calcXP(attempt = 1, usedHint = false, streak = 0) {
  let base = attempt === 1 ? 15 : 8;
  if (usedHint) base = Math.max(5, base - 3);
  const streakBonus = Math.min(10, streak * 2);
  return base + streakBonus;
}

export function getCoderRank(xp) {
  if (xp >= 1200) return 'Grand Python Architect 👑';
  if (xp >= 800) return 'Senior Console Wizard 🧙';
  if (xp >= 450) return 'Input–Output Engineer ⚙️';
  if (xp >= 150) return 'Code Explorer 🚀';
  return 'Apprentice Coder 🐍';
}
