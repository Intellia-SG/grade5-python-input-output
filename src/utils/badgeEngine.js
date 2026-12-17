export const BADGES = [
  { id: 'wonder_spark', icon: '🔍', label: '🔍 Curious Coder', desc: 'Made your first Python prediction in Wonder' },
  { id: 'story_scholar', icon: '📖', label: '📖 Story Explorer', desc: 'Completed all 6 Python I/O story panels' },
  { id: 'lab_scientist', icon: '🧪', label: '🧪 Python Lab Pro', desc: 'Completed all 3 Simulation Stations' },
  { id: 'first_world', icon: '🖨️', label: '🖨️ First World Clear', desc: 'Earned at least 1 star in any Practice World' },
  { id: 'streak_5', icon: '🔥', label: '🔥 5x Code Streak', desc: 'Answered 5 Python challenges in a row' },
  { id: 'type_master', icon: '🔢', label: '🔢 Type Converter', desc: 'Cleared Number Forge (World 5)' },
  { id: 'bug_hunter', icon: '🐛', label: '🐛 Bug Hunter', desc: 'Cleared Bug Hunter Cavern (World 9)' },
  { id: 'io_champion', icon: '👑', label: '👑 I/O Grandmaster', desc: 'Completed all 10 Practice Worlds!' },
];

export function checkNewBadges(state) {
  const existing = new Set(state.badges || []);
  const unlocked = [];

  const grant = (id, cond) => {
    if (cond && !existing.has(id)) unlocked.push(id);
  };

  const scores = state.worldScores || [];
  grant('wonder_spark', state.wonderVote != null);
  grant('story_scholar', Boolean(state.phaseComplete?.story));
  grant('lab_scientist', Boolean(state.phaseComplete?.simulate));
  grant('first_world', scores.some((s) => s != null && s >= 4));
  grant('streak_5', (state.maxStreak || 0) >= 5);
  grant('type_master', scores[4] != null && scores[4] >= 4);
  grant('bug_hunter', scores[8] != null && scores[8] >= 4);
  grant('io_champion', scores.length === 10 && scores.every((s) => s != null && s >= 4));

  return unlocked;
}
