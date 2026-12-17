import React from 'react';
import FloatingSymbols from './FloatingSymbols.jsx';

export default function IntroScreen({ onStart, onSelectPhase }) {
  return (
    <div className="intro-screen">
      <FloatingSymbols />
      <div className="intro-content">
        <div className="grade-pill">✨ PYTHON PROGRAMMING · GRADE 5</div>

        <h1 className="hero-title">
          Input &amp; Output
          <br />
          <span>Explorers</span> in Python
        </h1>

        <div className="mascot-row">
          <div className="mascot">🤖</div>
          <div className="speech-bubble">Ready to become an I/O Explorer?</div>
        </div>

        <p className="hero-copy">
          Join PyBot and the Grade 5 Coding Club on a playful adventure. Learn how Python prints
          messages, captures user input, converts text into numbers, and formats awesome output.
        </p>

        <div className="journey-card">
          <div className="journey-heading">YOUR LEARNING JOURNEY</div>
          <div className="journey-flow">
            <button type="button" onClick={() => onSelectPhase('wonder')}>
              <span>🔍</span>
              <b>Wonder</b>
              <small>Talk &amp; listen</small>
            </button>
            <i>→</i>
            <button type="button" onClick={() => onSelectPhase('story')}>
              <span>📖</span>
              <b>Story</b>
              <small>Follow PyBot</small>
            </button>
            <i>→</i>
            <button type="button" onClick={() => onSelectPhase('simulate')}>
              <span>🧪</span>
              <b>Lab</b>
              <small>Try Python</small>
            </button>
            <i>→</i>
            <button type="button" onClick={() => onSelectPhase('practice')}>
              <span>🎮</span>
              <b>Practice</b>
              <small>10 worlds</small>
            </button>
            <i>→</i>
            <button type="button" onClick={() => onSelectPhase('reflect')}>
              <span>🏆</span>
              <b>Reflect</b>
              <small>Celebrate</small>
            </button>
          </div>
        </div>

        <button type="button" className="btn-primary" onClick={onStart}>
          🚀 Begin Your Quest! →
        </button>

        <div className="feature-row">
          <div>
            <span>⌨️</span>
            <b>Input &amp; Output</b>
            <small>input(), print() &amp; int()</small>
          </div>
          <div>
            <span>💻</span>
            <b>Python Lab</b>
            <small>Interactive stations</small>
          </div>
          <div>
            <span>🏆</span>
            <b>100 Challenges</b>
            <small>10 themed worlds</small>
          </div>
        </div>
      </div>
    </div>
  );
}
