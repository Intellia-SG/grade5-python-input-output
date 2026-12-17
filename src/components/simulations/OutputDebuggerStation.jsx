import React, { useState, useEffect } from 'react';
import { CheckCircle2, Volume2 } from 'lucide-react';
import ConceptCard from '../shared/ConceptCard.jsx';
import CodeBlock from '../shared/CodeBlock.jsx';
import { STATIONS } from '../../data/stationContent.js';
import { stationConceptNarration, stationActivityNarration } from '../../utils/narration.js';
import { narrate, stopNarration, playClick, playChime, playBuzz } from '../../utils/audio.js';

const CHALLENGES = [
  {
    code: `points = int(input())  # user types 6\nprint(f"Score: {points * 2}")`,
    options: ['Score: 66', 'Score: 12', 'Score: {points * 2}', 'TypeError'],
    correct: 'Score: 12',
    feedback: 'int(input()) converts "6" to 6, and {points * 2} inside the f-string computes 12!',
  },
  {
    code: `# Fix the bug so age math works:\nage = input("Age: ")\nprint(age + 1)`,
    options: [
      'age = int(input("Age: "))',
      'age = print(input("Age: "))',
      'print("age" + 1)',
      'input(int("Age: "))',
    ],
    correct: 'age = int(input("Age: "))',
    feedback: 'Wrapping input("Age: ") inside int(...) converts the typed text into a whole number!',
  },
  {
    code: `print("Py", "Bot", sep="-", end="!")\nprint("Go")`,
    options: ['Py-Bot!Go', 'Py Bot\n!Go', 'Py-Bot\nGo!', 'PyBot!Go'],
    correct: 'Py-Bot!Go',
    feedback: 'sep="-" puts a hyphen between Py and Bot, and end="!" replaces the newline so Go prints right after !.',
  },
];

export default function OutputDebuggerStation({ audioEnabled, onComplete }) {
  const station = STATIONS[2];
  const [step, setStep] = useState('concept');
  const [actIdx, setActIdx] = useState(0);
  const [solved, setSolved] = useState([false, false, false]);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!audioEnabled) {
      stopNarration();
      return () => stopNarration();
    }
    if (step === 'concept') {
      narrate(stationConceptNarration(2), true);
    } else {
      narrate(stationActivityNarration(2, actIdx), true);
    }
    return () => stopNarration();
  }, [step, actIdx, audioEnabled]);

  if (step === 'concept') {
    return (
      <ConceptCard
        title={station.concept.title}
        paragraphs={station.concept.paragraphs}
        example={station.concept.example}
        onReplayAudio={() => narrate(stationConceptNarration(2), true)}
        onContinue={() => {
          stopNarration();
          playClick(audioEnabled);
          setStep('activity');
        }}
      />
    );
  }

  const activity = station.activities[actIdx];
  const ch = CHALLENGES[actIdx];

  const handlePick = (opt) => {
    const ok = opt === ch.correct;
    if (ok) {
      playChime(audioEnabled);
      setSolved((prev) => {
        const next = [...prev];
        next[actIdx] = true;
        return next;
      });
      setFeedback({ ok: true, msg: `Correct! ${ch.feedback}` });
    } else {
      playBuzz(audioEnabled);
      setFeedback({ ok: false, msg: 'Not quite! Trace each line and check types, sep, and end carefully.' });
    }
  };

  return (
    <div className="glass-card" style={{ padding: 22, borderRadius: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {station.activities.map((a, idx) => (
            <button
              key={a.id}
              type="button"
              className={`btn ${actIdx === idx ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
              onClick={() => {
                stopNarration();
                playClick(audioEnabled);
                setFeedback(null);
                setActIdx(idx);
              }}
            >
              {solved[idx] ? '✓ ' : ''}Challenge {idx + 1}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '6px 14px', fontSize: '0.84rem', color: '#ffd54f', borderColor: 'rgba(255,213,79,0.4)' }}
          onClick={() => narrate(stationActivityNarration(2, actIdx), true)}
        >
          <Volume2 size={15} />
          <span>Hear Guidance</span>
        </button>
      </div>

      <div>
        <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', margin: '0 0 6px', fontSize: '1.35rem' }}>
          {activity.title}
        </h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.98rem' }}>{activity.guidance}</p>
      </div>

      <CodeBlock title={`trace_${actIdx + 1}.py`} code={ch.code} />

      <div className="mcq-options-grid">
        {ch.options.map((opt) => (
          <button
            key={opt}
            type="button"
            className={`mcq-option-btn ${feedback?.ok && opt === ch.correct ? 'correct-opt' : ''}`}
            style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem' }}
            onClick={() => handlePick(opt)}
          >
            {opt}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: feedback.ok ? 'rgba(16,185,129,0.16)' : 'rgba(239,68,68,0.16)',
            border: `1px solid ${feedback.ok ? '#34d399' : '#f87171'}`,
            color: feedback.ok ? '#86efac' : '#fca5a5',
            fontWeight: 800,
          }}
        >
          {feedback.msg}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 12 }}>
        <span style={{ fontSize: '0.86rem', color: '#86efac', fontWeight: 800 }}>
          {solved.filter(Boolean).length}/3 Challenges Solved
        </span>

        {actIdx < 2 ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              stopNarration();
              playClick(audioEnabled);
              setFeedback(null);
              setActIdx((i) => i + 1);
            }}
          >
            <span>Next Challenge →</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => {
              stopNarration();
              playChime(audioEnabled);
              onComplete();
            }}
          >
            <CheckCircle2 size={16} />
            <span>Finish Lab → Enter 10 Game Worlds</span>
          </button>
        )}
      </div>
    </div>
  );
}
