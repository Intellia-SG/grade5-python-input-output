import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight } from 'lucide-react';
import Mascot from '../Mascot.jsx';

export default function FeedbackOverlay({ feedback, onContinue }) {
  useEffect(() => {
    if (feedback?.isCorrect) {
      try {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.6 },
        });
      } catch (e) {}
    }
  }, [feedback]);

  if (!feedback) return null;

  const { isCorrect, xpEarned, explanation, title } = feedback;

  return (
    <div className="feedback-overlay-backdrop" role="dialog" aria-modal="true">
      <div className={`feedback-modal-card ${isCorrect ? 'correct' : 'incorrect'}`}>
        <Mascot mood={isCorrect ? 'celebrating' : 'thinking'} size="large" />

        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.75rem',
            margin: 0,
            color: isCorrect ? '#4ade80' : '#fca5a5',
          }}
        >
          {title || (isCorrect ? 'Code Runs Cleanly! 🎉' : 'Bug Caught! 🔍')}
        </h3>

        {isCorrect && xpEarned > 0 && (
          <div
            style={{
              padding: '6px 18px',
              borderRadius: 9999,
              background: 'rgba(255, 213, 79, 0.2)',
              color: '#ffd54f',
              fontWeight: 800,
              fontSize: '1.05rem',
            }}
          >
            +{xpEarned} XP Earned! ⚡
          </div>
        )}

        {explanation && (
          <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.55, color: 'rgba(255,255,255,0.92)' }}>
            {explanation}
          </p>
        )}

        <button className="btn btn-gold" onClick={onContinue} style={{ minWidth: 190, marginTop: 4 }}>
          <span>Continue</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
