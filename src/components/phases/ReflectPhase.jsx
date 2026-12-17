import React, { useEffect, useState } from 'react';
import FloatingSymbols from '../FloatingSymbols';
import { calcTotalStars, getCoderRank } from '../../utils/scoring';
import { BADGES } from '../../utils/badgeEngine';
import { narrate, stopNarration, playClick, playChime, playBuzz } from '../../utils/audio';
import { reflectNarration, celebrationNarration } from '../../utils/narration';

const TOOLKIT_RULES = [
  { num: 1, label: 'print("Hi") outputs text' },
  { num: 2, label: 'print(6 + 4) computes math' },
  { num: 3, label: 'Commas join with space' },
  { num: 4, label: 'sep="-" sets divider' },
  { num: 5, label: 'end="!" keeps same line' },
  { num: 6, label: 'input("Ask: ") reads keyboard' },
  { num: 7, label: 'input() always returns str' },
  { num: 8, label: 'int(input()) for whole math' },
  { num: 9, label: 'float(input()) for decimals' },
  { num: 10, label: 'f"Hi {name}" formats vars' },
];

export default function ReflectPhase({
  audioEnabled,
  xp,
  bestStreak,
  worldScores,
  unlockedBadges = [],
  onCompleteReflect,
  onBackToPractice,
  onRestart,
}) {
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const totalStars = calcTotalStars(worldScores);
  const clearedWorlds = worldScores.filter((s) => s != null && s >= 4).length;
  const rank = getCoderRank(xp);

  useEffect(() => {
    stopNarration();
    if (audioEnabled) {
      narrate(reflectNarration(), audioEnabled);
    }
    return () => stopNarration();
  }, [audioEnabled]);

  const handleSubmit = (e) => {
    e.preventDefault();
    stopNarration();
    if (note.trim().length < 12) {
      playBuzz(audioEnabled);
      setErrorMsg('Write at least 12 characters explaining how input(), int(), or print() works!');
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
    playChime(audioEnabled);
    onCompleteReflect?.();
    if (audioEnabled) {
      narrate(celebrationNarration(), audioEnabled);
    }
  };

  return (
    <section className="phase-shell">
      <FloatingSymbols />
      <div className="glass-card phase-card reflect-card">
        <div className="phase-band reflect-band" />
        <div className="eyebrow indigo">🏆 PHASE 5 · REFLECT &amp; CELEBRATE</div>
        <h1 className="phase-title">
          Look What You <span>Built Today!</span>
        </h1>

        <div className="final-stats">
          <div>
            <b>⭐ {totalStars} / 30</b>
            <small>{clearedWorlds} / 10 Practice worlds cleared</small>
          </div>
          <div>
            <b>⚡ {xp} XP</b>
            <small>{rank}</small>
          </div>
          <div>
            <b>🔥 {bestStreak}</b>
            <small>Best answer streak · {unlockedBadges.length}/{BADGES.length} badges</small>
          </div>
        </div>

        <h3 className="reflection-heading">Your 10-Rule Python Input &amp; Output Toolkit</h3>
        <div className="strategy-toolkit">
          {TOOLKIT_RULES.map((rule) => (
            <div key={rule.num}>
              <span>{rule.num}</span>
              <div>{rule.label}</div>
            </div>
          ))}
        </div>

        <form className="reflection-form" onSubmit={handleSubmit}>
          <label htmlFor="reflect-journal">
            In your own words, how do input(), int(), and print() work together in Python?
          </label>
          <textarea
            id="reflect-journal"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder='Example: input() grabs text typed by the user as a string, int() turns digits into numbers so Python can do math, and print() shows the answer!'
          />
          <div className="reflection-bottom">
            <small>
              {note.trim().length < 12
                ? `Write at least ${12 - note.trim().length} more character${12 - note.trim().length === 1 ? '' : 's'} to submit`
                : 'Ready to lock in your reflection!'}
            </small>
            <button type="submit" className="btn-primary">
              ➤ Submit reflection
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="feedback-panel retry">
            <span className="feedback-emoji">✍️</span>
            <div>
              <b>Need a little more detail</b>
              <p>{errorMsg}</p>
            </div>
          </div>
        )}

        {submitted && (
          <div className="feedback-panel correct">
            <span className="feedback-emoji">🎉</span>
            <div>
              <b>Mission Accomplished! You Are a Python I/O Explorer!</b>
              <p>
                Great reflection! Whether you build games, quizzes, or kiosks like SnackBot, you now know how to listen to users, convert data safely, and print clean output.
              </p>
            </div>
          </div>
        )}

        <div className="phase-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              stopNarration();
              playClick(audioEnabled);
              onBackToPractice?.();
            }}
          >
            &larr; Practice Worlds
          </button>
          <button
            type="button"
            className="btn-secondary restart-button"
            onClick={() => {
              stopNarration();
              playClick(audioEnabled);
              onRestart?.();
            }}
          >
            ↻ Back to the beginning
          </button>
        </div>
      </div>
    </section>
  );
}
