import React from 'react';
import { Volume2, Lightbulb } from 'lucide-react';
import CodeBlock from '../shared/CodeBlock.jsx';
import HintOverlay from './HintOverlay.jsx';

export default function QuestionRenderer({
  question,
  selectedIdx,
  attemptCount,
  showHint,
  audioEnabled,
  onSelectOption,
  onToggleHint,
  onHearQuestion,
  onHearHint,
}) {
  if (!question) return null;

  return (
    <div
      className={attemptCount > 0 && selectedIdx == null ? 'animate-shake' : ''}
      style={{
        width: '100%',
        background: '#0c0524',
        border: '2px solid rgba(167, 139, 250, 0.32)',
        borderRadius: 22,
        padding: '22px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        position: 'relative',
      }}
    >
      {/* Top Row: Rule Badge + Audio / Hint Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div
          style={{
            background: 'linear-gradient(90deg, #facc15, #fde047)',
            color: '#0a0a2e',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '0.78rem',
            padding: '4px 14px',
            borderRadius: 999,
            letterSpacing: '0.6px',
            textTransform: 'uppercase',
          }}
        >
          ✦ {question.ruleBadge} · {question.difficulty}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={onToggleHint}
            className="btn btn-secondary"
            style={{
              padding: '5px 13px',
              fontSize: '0.82rem',
              borderColor: showHint ? '#ffd54f' : 'rgba(255,213,79,0.4)',
              color: '#ffd54f',
            }}
          >
            <Lightbulb size={15} />
            <span>{showHint ? 'Hint Shown' : '💡 Hint'}</span>
          </button>

          {audioEnabled && (
            <button
              type="button"
              onClick={onHearQuestion}
              className="btn btn-secondary"
              style={{
                padding: '5px 13px',
                fontSize: '0.82rem',
                borderColor: 'rgba(0,229,255,0.45)',
                color: '#00e5ff',
              }}
            >
              <Volume2 size={15} />
              <span>Listen</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Prompt */}
      <h3
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(1.15rem, 2.2vw, 1.48rem)',
          fontWeight: 700,
          color: '#ffffff',
          margin: 0,
          lineHeight: 1.4,
          textAlign: 'left',
        }}
      >
        {question.prompt}
      </h3>

      {/* Code Snippet */}
      {question.code && <CodeBlock code={question.code} title={`${question.id}.py`} />}

      {/* Hint Card */}
      <HintOverlay
        hint={question.hint}
        visible={showHint}
        onHearHint={onHearHint}
        audioEnabled={audioEnabled}
      />

      {/* 4 Options */}
      <div className="mcq-options-grid">
        {question.options.map((opt, idx) => {
          let extraClass = '';
          if (selectedIdx != null) {
            if (idx === question.correctIndex && (selectedIdx === question.correctIndex || attemptCount >= 2)) {
              extraClass = 'correct-opt';
            } else if (idx === selectedIdx && idx !== question.correctIndex) {
              extraClass = 'wrong-opt';
            } else {
              extraClass = 'dimmed-opt';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={selectedIdx != null}
              onClick={() => onSelectOption(idx)}
              className={`mcq-option-btn ${extraClass}`}
            >
              <span style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', fontSize: '1.1rem' }}>
                {String.fromCharCode(65 + idx)}.
              </span>
              <span style={{ fontFamily: 'var(--font-body)' }}>{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
