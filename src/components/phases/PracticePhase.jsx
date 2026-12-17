import React, { useEffect, useState } from 'react';
import FloatingSymbols from '../FloatingSymbols';
import { WORLDS } from '../../data/worlds';
import { getQuestionsByWorld } from '../../data/questions';
import { calcStars, calcTotalStars } from '../../utils/scoring';
import { narrate, stopNarration, playClick, playChime, playBuzz } from '../../utils/audio';
import { questionNarration, hintNarration } from '../../utils/narration';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function PracticePhase({
  state,
  audioEnabled,
  onSelectWorld,
  onRetryWorld,
  onAnswerQuestion,
  onNextQuestion,
  onExitWorld,
  onGoReflect,
  onBackToLab,
}) {
  const { currentWorld, currentQuestionIndex, worldScores, worldAttemptScores } = state;

  const [lives, setLives] = useState(3);
  const [wrongPicks, setWrongPicks] = useState([]);
  const [solved, setSolved] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const world = currentWorld != null ? WORLDS[currentWorld] : null;
  const questions = currentWorld != null ? getQuestionsByWorld(currentWorld) : [];
  const q = questions[currentQuestionIndex] || null;
  const worldScore = currentWorld != null ? worldAttemptScores[currentWorld] || 0 : 0;

  // Reset per-question interactive state whenever question or world changes
  useEffect(() => {
    setWrongPicks([]);
    setSolved(false);
    setUsedHint(false);
    setFeedback(null);
  }, [currentWorld, currentQuestionIndex]);

  // Reset hearts cleanly when starting/retrying a world
  useEffect(() => {
    setLives(3);
  }, [currentWorld]);

  // Narrate the on-screen question ONLY; cancel cleanly if skipped or unmounted
  useEffect(() => {
    stopNarration();
    if (audioEnabled && q && lives > 0) {
      narrate(questionNarration(q), audioEnabled);
    }
    return () => stopNarration();
  }, [q?.id, audioEnabled, lives]);

  // Cleanup audio when leaving World Map view
  useEffect(() => {
    if (currentWorld == null) {
      stopNarration();
    }
    return () => stopNarration();
  }, [currentWorld]);

  // World selection grid (matches String Explorers worlds screen)
  if (currentWorld == null || !world) {
    const totalStars = calcTotalStars(worldScores);
    const clearedWorlds = worldScores.filter((s) => s != null && s >= 4).length;

    return (
      <section className="phase-shell">
        <FloatingSymbols />
        <div className="glass-card phase-card wide worlds-card">
          <div className="phase-band practice-band" />

          <div className="worlds-header">
            <div>
              <div className="eyebrow green">🎯 PHASE 4 · PRACTICE WORLDS</div>
              <h1 className="phase-title">
                Conquer All <span>10 I/O Worlds</span>!
              </h1>
              <p>
                Every world has 10 unique Python challenges + audio hints. Pick any world to jump right in!
              </p>
            </div>
            <div className="score-summary">
              <b>⭐ {totalStars} / 30</b>
              <small>{clearedWorlds} / 10 worlds cleared</small>
            </div>
          </div>

          <div className="world-grid">
            {WORLDS.map((w, idx) => {
              const best = worldScores[idx];
              const stars = best == null ? 0 : calcStars(best, 10);
              const starIcons = best == null ? '☆☆☆' : '★'.repeat(stars) + '☆'.repeat(3 - stars);
              return (
                <button
                  key={w.id}
                  type="button"
                  className="world-card unlocked"
                  onClick={() => {
                    stopNarration();
                    playClick(audioEnabled);
                    onSelectWorld(idx);
                  }}
                >
                  <div className="world-card-top">
                    <span>WORLD {w.num}</span>
                    <span className="world-range">{w.range}</span>
                  </div>
                  <div className="world-icon">{w.icon}</div>
                  <b>{w.name}</b>
                  <small>{w.subtitle}</small>
                  <div className="world-stars">
                    {starIcons} {best != null ? `(${best}/10)` : 'Play'}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="worlds-footer">
            <span>Earn 4+ correct answers in a world to earn your first star, or 8+ for all 3 stars!</span>
            <div className="footer-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  stopNarration();
                  playClick(audioEnabled);
                  onBackToLab?.();
                }}
              >
                &larr; Lab
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  stopNarration();
                  playClick(audioEnabled);
                  onGoReflect?.();
                }}
              >
                Go to reflection &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Out-of-hearts friendly retry state
  if (lives <= 0) {
    return (
      <section className="phase-shell">
        <FloatingSymbols />
        <div className="glass-card phase-card quiz-card">
          <div className="phase-band practice-band" />
          <div className="game-over">
            <div>🤖</div>
            <h2>PyBot Ran Out of Hearts!</h2>
            <p>
              You solved <b>{worldScore} / 10</b> challenges in <b>{world.name}</b>. Take a breather and try this world again!
            </p>
            <div className="footer-actions" style={{ justifyContent: 'center', marginTop: 8 }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  stopNarration();
                  playClick(audioEnabled);
                  onExitWorld();
                }}
              >
                &larr; Back to 10 Worlds
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  stopNarration();
                  playClick(audioEnabled);
                  setLives(3);
                  setWrongPicks([]);
                  setSolved(false);
                  setUsedHint(false);
                  setFeedback(null);
                  onRetryWorld(currentWorld);
                }}
              >
                ↻ Retry {world.name}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!q) {
    return null;
  }

  const isLastQ = currentQuestionIndex >= questions.length - 1;

  const handleSelectOption = (optIdx) => {
    if (solved || wrongPicks.includes(optIdx)) return;
    stopNarration();

    const attemptNum = wrongPicks.length + 1;
    if (optIdx === q.correctIndex) {
      playChime(audioEnabled);
      setSolved(true);
      setFeedback({
        ok: true,
        title: attemptNum === 1 ? 'Nailed It on the First Try!' : 'Correct Fix!',
        body: q.explanation,
      });
      onAnswerQuestion({
        worldIndex: currentWorld,
        isCorrect: true,
        attempt: attemptNum,
        usedHint,
      });
    } else {
      playBuzz(audioEnabled);
      const nextWrong = [...wrongPicks, optIdx];
      const nextLives = Math.max(0, lives - 1);
      setWrongPicks(nextWrong);
      setLives(nextLives);
      onAnswerQuestion({
        worldIndex: currentWorld,
        isCorrect: false,
        attempt: attemptNum,
        usedHint,
      });
      if (nextLives > 0) {
        setFeedback({
          ok: false,
          title: `Not quite! ${nextLives} heart${nextLives === 1 ? '' : 's'} left`,
          body: 'Look closely at quotes, parentheses, and input() string rules—or click "Need a hint?" below!',
        });
      }
    }
  };

  const handleHint = () => {
    stopNarration();
    playClick(audioEnabled);
    setUsedHint(true);
    narrate(hintNarration(q), audioEnabled);
  };

  const handleAdvance = () => {
    stopNarration();
    playClick(audioEnabled);
    if (isLastQ) {
      onExitWorld();
    } else {
      onNextQuestion();
    }
  };

  return (
    <section className="phase-shell">
      <FloatingSymbols />
      <div className="glass-card phase-card quiz-card">
        <div className="phase-band practice-band" />

        <div className="quiz-top">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              stopNarration();
              playClick(audioEnabled);
              onExitWorld();
            }}
          >
            &larr; Worlds
          </button>

          <div className="quiz-world">
            <span>{world.icon}</span>
            <div>
              <b>
                World {world.num}: {world.name}
              </b>
              <small>{q.ruleBadge || world.subtitle}</small>
            </div>
          </div>

          <div className="lives" aria-label={`${lives} of 3 hearts remaining`}>
            {[0, 1, 2].map((i) => (
              <span key={i}>{i < lives ? '❤️' : '🖤'}</span>
            ))}
          </div>
        </div>

        <div className="quiz-progress">
          <div>
            <span>
              QUESTION {currentQuestionIndex + 1} / {questions.length}
            </span>
            <b>{worldScore} correct this run</b>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="question-area">
          <div className="question-label">YOUR PYTHON CHALLENGE</div>
          <h2>{q.prompt}</h2>

          {q.code && (
            <div className="python-console">
              <pre className="console-code">{q.code}</pre>
            </div>
          )}

          <div className="answer-grid">
            {q.options.map((opt, idx) => {
              const isCorrectChoice = solved && idx === q.correctIndex;
              const isWrongChoice = wrongPicks.includes(idx);
              const cls = isCorrectChoice
                ? 'answer-option correct'
                : isWrongChoice
                ? 'answer-option incorrect'
                : 'answer-option';

              return (
                <button
                  key={idx}
                  type="button"
                  className={cls}
                  disabled={solved || isWrongChoice}
                  onClick={() => handleSelectOption(idx)}
                >
                  <span>{OPTION_LETTERS[idx]}</span>
                  <code>{opt}</code>
                </button>
              );
            })}
          </div>
        </div>

        <div className="quiz-actions">
          <button type="button" className="hint-button" onClick={handleHint}>
            💡 Need a hint?
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '8px 13px', fontSize: 11 }}
            onClick={() => {
              stopNarration();
              narrate(questionNarration(q), true);
            }}
          >
            🔊 Listen
          </button>

          {usedHint && (
            <div className="hint-box">
              <span>💡</span>
              <span>{q.hint}</span>
            </div>
          )}
        </div>

        {feedback && (
          <div className={`feedback-panel ${feedback.ok ? 'correct' : 'retry'}`}>
            <span className="feedback-emoji">{feedback.ok ? '🎉' : '🤔'}</span>
            <div>
              <b>{feedback.title}</b>
              <p>{feedback.body}</p>
            </div>
            {feedback.ok && (
              <button type="button" className="btn-primary" onClick={handleAdvance}>
                {isLastQ ? 'Finish world →' : 'Next question →'}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
