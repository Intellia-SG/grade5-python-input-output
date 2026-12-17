import React from 'react';
import { ArrowRight, BookOpen, Volume2 } from 'lucide-react';
import Mascot from '../Mascot.jsx';
import CodeBlock from './CodeBlock.jsx';

export default function ConceptCard({ title, paragraphs = [], example, onContinue, onReplayAudio }) {
  return (
    <div
      className="glass-card"
      style={{
        padding: 24,
        borderRadius: 20,
        border: '1px solid rgba(0, 229, 255, 0.32)',
        background: 'rgba(18, 16, 56, 0.9)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BookOpen size={22} color="#ffd54f" />
          <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffd54f', fontSize: '1.35rem', margin: 0 }}>
            {title}
          </h3>
        </div>

        {onReplayAudio && (
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '6px 14px', fontSize: '0.84rem', color: '#ffd54f', borderColor: 'rgba(255,213,79,0.4)' }}
            onClick={onReplayAudio}
          >
            <Volume2 size={15} />
            <span>Hear Guidance</span>
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {paragraphs.map((p, i) => (
          <p key={i} style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '1.05rem' }}>
            {p}
          </p>
        ))}
      </div>

      {example && (
        <div
          style={{
            background: 'rgba(0, 229, 255, 0.08)',
            border: '1px solid rgba(0, 229, 255, 0.25)',
            borderRadius: 14,
            padding: 16,
          }}
        >
          <div style={{ fontWeight: 800, color: '#00e5ff', marginBottom: 8 }}>
            Worked Example: {example.problem}
          </div>
          <CodeBlock code={example.steps.join('\n')} title="example_notes.py" />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Mascot mood="happy" size="small" />
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            Read the rule first, then test it live in the lab!
          </span>
        </div>

        <button className="btn btn-gold" onClick={onContinue}>
          <span>Launch Interactive Lab</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
