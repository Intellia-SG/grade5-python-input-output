import React, { useReducer, useEffect, useCallback } from 'react';
import JourneyBar from './components/JourneyBar.jsx';
import IntroScreen from './components/IntroScreen.jsx';
import WonderPhase from './components/phases/WonderPhase.jsx';
import StoryPhase from './components/phases/StoryPhase.jsx';
import SimulatePhase from './components/phases/SimulatePhase.jsx';
import PracticePhase from './components/phases/PracticePhase.jsx';
import ReflectPhase from './components/phases/ReflectPhase.jsx';
import { BADGES, checkNewBadges } from './utils/badgeEngine.js';
import { calcXP } from './utils/scoring.js';
import { stopNarration, unlockAudio, playClick } from './utils/audio.js';

const STORAGE_KEY = 'intellia_grade5_python_io_v2';

const initialState = {
  phase: 'intro',
  wonderVote: null,
  simStationsComplete: [false, false, false],
  currentWorld: null,
  currentQuestionIndex: 0,
  worldScores: Array(10).fill(null),
  worldAttemptScores: Array(10).fill(0),
  xp: 0,
  streak: 0,
  maxStreak: 0,
  badges: [],
  unlockedBadgeToast: null,
  phaseComplete: {
    intro: true,
    wonder: false,
    story: false,
    simulate: false,
    practice: false,
    reflect: false,
  },
  audioEnabled: true,
};

function withBadges(nextState) {
  const newIds = checkNewBadges(nextState);
  if (!newIds.length) return nextState;
  return {
    ...nextState,
    badges: [...nextState.badges, ...newIds],
    unlockedBadgeToast: newIds[0],
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'RESTORE_SESSION':
      return { ...state, ...action.payload, unlockedBadgeToast: null };

    case 'RESET_SESSION':
      return { ...initialState, audioEnabled: state.audioEnabled };

    case 'SET_PHASE': {
      const nextPhase = action.payload;
      return withBadges({
        ...state,
        phase: nextPhase,
        currentWorld: nextPhase === 'practice' ? null : state.currentWorld,
      });
    }

    case 'COMPLETE_PHASE_AND_GO': {
      const { completed, next } = action.payload;
      const phaseComplete = { ...state.phaseComplete, [completed]: true };
      return withBadges({
        ...state,
        phaseComplete,
        phase: next,
        currentWorld: next === 'practice' ? null : state.currentWorld,
      });
    }

    case 'SET_WONDER_VOTE':
      return withBadges({ ...state, wonderVote: action.payload });

    case 'SELECT_WORLD': {
      const w = action.payload;
      const worldAttemptScores = [...state.worldAttemptScores];
      worldAttemptScores[w] = 0;
      return {
        ...state,
        currentWorld: w,
        currentQuestionIndex: 0,
        worldAttemptScores,
      };
    }

    case 'RETRY_WORLD': {
      const w = action.payload;
      const worldAttemptScores = [...state.worldAttemptScores];
      worldAttemptScores[w] = 0;
      return {
        ...state,
        currentWorld: w,
        currentQuestionIndex: 0,
        worldAttemptScores,
      };
    }

    case 'EXIT_WORLD': {
      const w = state.currentWorld;
      const worldScores = [...state.worldScores];
      if (w != null && state.currentQuestionIndex >= 9) {
        const finalRunScore = state.worldAttemptScores[w] || 0;
        worldScores[w] = Math.max(worldScores[w] ?? 0, finalRunScore);
      }
      const allCleared = worldScores.every((s) => s != null && s >= 4);
      const phaseComplete = allCleared
        ? { ...state.phaseComplete, practice: true }
        : state.phaseComplete;
      return withBadges({
        ...state,
        worldScores,
        phaseComplete,
        currentWorld: null,
        currentQuestionIndex: 0,
      });
    }

    case 'ANSWER_QUESTION': {
      const { worldIndex, isCorrect, attempt, usedHint } = action.payload;
      if (!isCorrect) {
        return { ...state, streak: 0 };
      }
      const earned = calcXP(attempt, usedHint, state.streak);
      const newStreak = state.streak + 1;
      const worldAttemptScores = [...state.worldAttemptScores];
      worldAttemptScores[worldIndex] = (worldAttemptScores[worldIndex] || 0) + 1;

      const worldScores = [...state.worldScores];
      worldScores[worldIndex] = Math.max(worldScores[worldIndex] ?? 0, worldAttemptScores[worldIndex]);

      return withBadges({
        ...state,
        xp: state.xp + earned,
        streak: newStreak,
        maxStreak: Math.max(state.maxStreak, newStreak),
        worldAttemptScores,
        worldScores,
      });
    }

    case 'NEXT_QUESTION':
      return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1 };

    case 'COMPLETE_REFLECT':
      return withBadges({
        ...state,
        phaseComplete: { ...state.phaseComplete, reflect: true },
      });

    case 'TOGGLE_AUDIO':
      return { ...state, audioEnabled: !state.audioEnabled };

    case 'CLEAR_BADGE_TOAST':
      return { ...state, unlockedBadgeToast: null };

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    stopNarration();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.timestamp && Date.now() - parsed.timestamp < 86400000) {
          dispatch({ type: 'RESTORE_SESSION', payload: parsed });
        }
      }
    } catch (e) {}
    return () => stopNarration();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...state, unlockedBadgeToast: null, timestamp: Date.now() })
        );
      } catch (e) {}
    }, 250);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    if (!state.unlockedBadgeToast) return;
    const t = setTimeout(() => dispatch({ type: 'CLEAR_BADGE_TOAST' }), 3500);
    return () => clearTimeout(t);
  }, [state.unlockedBadgeToast]);

  const navigatePhase = useCallback(
    (targetPhase) => {
      unlockAudio();
      stopNarration();
      playClick(state.audioEnabled);
      dispatch({ type: 'SET_PHASE', payload: targetPhase });
    },
    [state.audioEnabled]
  );

  const handleToggleAudio = useCallback(() => {
    unlockAudio();
    if (state.audioEnabled) stopNarration();
    dispatch({ type: 'TOGGLE_AUDIO' });
  }, [state.audioEnabled]);

  const handleRestart = useCallback(() => {
    stopNarration();
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: 'RESET_SESSION' });
  }, []);

  const toastBadge = state.unlockedBadgeToast
    ? BADGES.find((b) => b.id === state.unlockedBadgeToast)
    : null;

  return (
    <div className="app-container">
      {state.phase !== 'intro' && (
        <JourneyBar
          currentPhase={state.phase}
          onSelectPhase={navigatePhase}
          completedPhases={state.phaseComplete}
          xp={state.xp}
          audioEnabled={state.audioEnabled}
          onToggleAudio={handleToggleAudio}
          onHome={() => navigatePhase('intro')}
          onRestart={handleRestart}
        />
      )}

      <main style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        {state.phase === 'intro' && (
          <IntroScreen
            onStart={() => navigatePhase('wonder')}
            onSelectPhase={navigatePhase}
          />
        )}

        {state.phase === 'wonder' && (
          <WonderPhase
            audioEnabled={state.audioEnabled}
            wonderVote={state.wonderVote}
            onVote={(v) => dispatch({ type: 'SET_WONDER_VOTE', payload: v })}
            onNext={() => {
              stopNarration();
              dispatch({
                type: 'COMPLETE_PHASE_AND_GO',
                payload: { completed: 'wonder', next: 'story' },
              });
            }}
          />
        )}

        {state.phase === 'story' && (
          <StoryPhase
            audioEnabled={state.audioEnabled}
            onBack={() => navigatePhase('wonder')}
            onComplete={() => {
              stopNarration();
              dispatch({
                type: 'COMPLETE_PHASE_AND_GO',
                payload: { completed: 'story', next: 'simulate' },
              });
            }}
          />
        )}

        {state.phase === 'simulate' && (
          <SimulatePhase
            audioEnabled={state.audioEnabled}
            onBack={() => navigatePhase('story')}
            onComplete={() => {
              stopNarration();
              dispatch({
                type: 'COMPLETE_PHASE_AND_GO',
                payload: { completed: 'simulate', next: 'practice' },
              });
            }}
          />
        )}

        {state.phase === 'practice' && (
          <PracticePhase
            state={state}
            audioEnabled={state.audioEnabled}
            onSelectWorld={(w) => dispatch({ type: 'SELECT_WORLD', payload: w })}
            onRetryWorld={(w) => dispatch({ type: 'RETRY_WORLD', payload: w })}
            onAnswerQuestion={(p) => dispatch({ type: 'ANSWER_QUESTION', payload: p })}
            onNextQuestion={() => dispatch({ type: 'NEXT_QUESTION' })}
            onExitWorld={() => dispatch({ type: 'EXIT_WORLD' })}
            onBackToLab={() => navigatePhase('simulate')}
            onGoReflect={() => {
              stopNarration();
              dispatch({
                type: 'COMPLETE_PHASE_AND_GO',
                payload: { completed: 'practice', next: 'reflect' },
              });
            }}
          />
        )}

        {state.phase === 'reflect' && (
          <ReflectPhase
            audioEnabled={state.audioEnabled}
            xp={state.xp}
            bestStreak={state.maxStreak}
            worldScores={state.worldScores}
            unlockedBadges={state.badges}
            onCompleteReflect={() => dispatch({ type: 'COMPLETE_REFLECT' })}
            onBackToPractice={() => navigatePhase('practice')}
            onRestart={handleRestart}
          />
        )}
      </main>

      {toastBadge && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 90,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            borderRadius: 16,
            background: '#1b1140f2',
            border: '1px solid #fbbf2466',
            boxShadow: '0 12px 32px #00000088',
          }}
        >
          <span style={{ fontSize: 26 }}>{toastBadge.icon}</span>
          <div>
            <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 900, letterSpacing: 1 }}>
              BADGE UNLOCKED!
            </div>
            <div style={{ fontWeight: 800, color: '#ffffff', fontSize: 13 }}>{toastBadge.label}</div>
          </div>
        </div>
      )}
    </div>
  );
}
