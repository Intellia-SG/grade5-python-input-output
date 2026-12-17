import React from 'react';

const PHASES = [
  ['wonder', 'Wonder', '🔍'],
  ['story', 'Story', '📖'],
  ['simulate', 'Lab', '🧪'],
  ['practice', 'Practice', '🎮'],
  ['reflect', 'Reflect', '🏆'],
];

export default function JourneyBar({
  currentPhase,
  onSelectPhase,
  completedPhases = {},
  xp = 0,
  audioEnabled = true,
  onToggleAudio,
  onHome,
  onRestart,
}) {
  if (currentPhase === 'intro') return null;

  const activeKey =
    currentPhase === 'practice-worlds' || currentPhase === 'practice-quiz'
      ? 'practice'
      : currentPhase;

  return (
    <header className="top-nav">
      <button
        type="button"
        className="brand-mark"
        onClick={onHome}
        aria-label="Go to module home"
      >
        ✨ <span>INPUT &amp; OUTPUT</span>
      </button>

      <nav className="phase-nav" aria-label="Learning phases">
        {PHASES.map(([key, label, icon]) => {
          const isComplete = Boolean(completedPhases[key]);
          const isActive = activeKey === key;
          return (
            <button
              key={key}
              type="button"
              className={`nav-phase ${isActive ? 'active' : ''} ${isComplete ? 'complete' : ''}`}
              onClick={() => onSelectPhase(key)}
              title={`Open ${label}`}
            >
              <span className="nav-phase-icon">{isComplete ? '✓' : icon}</span>
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="nav-actions">
        <span className="xp-pill">✨ {xp} XP</span>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleAudio}
          title={audioEnabled ? 'Mute narration' : 'Enable narration'}
          aria-label={audioEnabled ? 'Mute narration' : 'Enable narration'}
        >
          {audioEnabled ? '🔊' : '🔇'}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onRestart}
          title="Restart module"
          aria-label="Restart module"
        >
          ↻
        </button>
      </div>
    </header>
  );
}
