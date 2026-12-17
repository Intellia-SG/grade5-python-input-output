import React from 'react';
import { Star, RotateCcw } from 'lucide-react';
import { WORLDS } from '../../data/worlds.js';
import { calcStars } from '../../utils/scoring.js';

export default function WorldMap({ worldScores = [], currentWorld = null, onSelectWorld, onRetryWorld }) {
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', color: '#4ade80', fontSize: '1.35rem', margin: 0 }}>
            🎮 10 Python Coding Worlds (100 Unique Challenges)
          </h3>
          <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            Pick any world to practice! Score 4/10 for 1★, 6/10 for 2★, and 8/10 for 3★.
          </span>
        </div>
      </div>

      <div className="worlds-grid-10">
        {WORLDS.map((w, idx) => {
          const score = worldScores[idx];
          const stars = score != null ? calcStars(score) : 0;
          const isActive = currentWorld === idx;
          const isDone = score != null && score >= 4;

          return (
            <div
              key={w.id}
              role="button"
              tabIndex={0}
              className={`world-tile ${isDone ? 'completed-world' : ''}`}
              style={{
                borderColor: isActive ? '#00e5ff' : undefined,
                boxShadow: isActive ? '0 0 18px rgba(0,229,255,0.35)' : undefined,
              }}
              onClick={() => onSelectWorld(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectWorld(idx);
                }
              }}
            >
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', fontWeight: 800 }}>
                <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: 6, color: '#fff' }}>
                  W{w.num}
                </span>
                <span style={{ color: '#00e5ff', fontFamily: 'var(--font-mono)' }}>{w.range}</span>
              </div>

              <span style={{ fontSize: '2.3rem', lineHeight: 1.1, margin: '4px 0' }}>{w.icon}</span>

              <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}>
                {w.name}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                {w.subtitle}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 'auto', paddingTop: 4 }}>
                {[0, 1, 2].map((s) => (
                  <Star
                    key={s}
                    size={14}
                    color={s < stars ? '#ffd54f' : 'rgba(255,255,255,0.2)'}
                    fill={s < stars ? '#ffd54f' : 'none'}
                  />
                ))}
                {score != null && (
                  <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#ffd54f', marginLeft: 4 }}>
                    {score}/10
                  </span>
                )}
              </div>

              {score != null && onRetryWorld && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRetryWorld(idx);
                  }}
                  style={{
                    marginTop: 2,
                    background: 'rgba(0,229,255,0.12)',
                    border: '1px solid rgba(0,229,255,0.35)',
                    color: '#00e5ff',
                    borderRadius: 999,
                    padding: '2px 10px',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <RotateCcw size={10} />
                  <span>Replay</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
