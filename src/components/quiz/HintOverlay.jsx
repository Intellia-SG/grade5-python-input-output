import React from 'react';
import { Lightbulb, Volume2 } from 'lucide-react';

export default function HintOverlay({ hint, visible, onHearHint, audioEnabled }) {
  if (!visible || !hint) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 12,
        padding: '12px 16px',
        borderRadius: 14,
        background: 'rgba(255, 193, 7, 0.14)',
        border: '1.5px solid rgba(255, 193, 7, 0.45)',
        textAlign: 'left',
        marginTop: 6,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <Lightbulb size={19} color="#ffd54f" style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: '0.94rem', color: '#ffffff', lineHeight: 1.5 }}>
          <strong style={{ color: '#ffd54f' }}>PyBot Hint: </strong>
          {hint}
        </div>
      </div>

      {audioEnabled && onHearHint && (
        <button
          type="button"
          onClick={onHearHint}
          title="Hear Hint"
          style={{
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            background: 'rgba(255, 213, 79, 0.2)',
            border: '1px solid rgba(255, 213, 79, 0.5)',
            borderRadius: 999,
            padding: '4px 10px',
            color: '#ffd54f',
            fontSize: '0.78rem',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          <Volume2 size={13} />
          <span>Hear</span>
        </button>
      )}
    </div>
  );
}
