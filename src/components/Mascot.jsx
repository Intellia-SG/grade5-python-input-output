import React from 'react';

export default function Mascot({ mood = 'idle', size = 'medium', className = '' }) {
  const sizePx = size === 'large' ? 112 : size === 'medium' ? 76 : 48;

  return (
    <div
      className={`mascot-robot mascot-mood-${mood} ${className}`}
      style={{ width: sizePx, height: sizePx, flexShrink: 0 }}
      title={`PyBot (${mood})`}
    >
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pybotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00e5ff" />
            <stop offset="55%" stopColor="#3f51b5" />
            <stop offset="100%" stopColor="#7c5cbf" />
          </linearGradient>
          <filter id="pybotGlow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Antenna */}
        <line x1="50" y1="22" x2="50" y2="10" stroke="#ffd54f" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="50" cy="8" r="5" fill="#ffd54f" stroke="#ffffff" strokeWidth="1.5" />

        {/* Ears / Side ports */}
        <rect x="8" y="42" width="8" height="22" rx="4" fill="#ffd54f" />
        <rect x="84" y="42" width="8" height="22" rx="4" fill="#ffd54f" />

        {/* Rounded Robot Head */}
        <rect
          x="16"
          y="22"
          width="68"
          height="64"
          rx="18"
          fill="url(#pybotGrad)"
          filter="url(#pybotGlow)"
          stroke="#ffffff"
          strokeWidth="2.5"
        />

        {/* Visor Screen */}
        <rect x="24" y="34" width="52" height="36" rx="10" fill="#090822" stroke="#00e5ff" strokeWidth="1.8" />

        {/* Eyes based on mood */}
        {mood === 'happy' || mood === 'celebrating' ? (
          <>
            <path d="M 33 49 Q 39 41 45 49" stroke="#00e676" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M 55 49 Q 61 41 67 49" stroke="#00e676" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          </>
        ) : mood === 'thinking' || mood === 'curious' ? (
          <>
            <circle cx="39" cy="48" r="4" fill="#ffd54f" />
            <text x="60" y="53" fill="#ffd54f" fontSize="15" fontWeight="900" textAnchor="middle">?</text>
          </>
        ) : (
          <>
            <circle cx="39" cy="48" r="4" fill="#00e5ff" />
            <circle cx="61" cy="48" r="4" fill="#00e5ff" />
          </>
        )}

        {/* Console Prompt Mouth */}
        {mood === 'celebrating' || mood === 'happy' ? (
          <path d="M 40 59 Q 50 67 60 59" stroke="#ffd54f" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        ) : mood === 'thinking' ? (
          <line x1="42" y1="60" x2="58" y2="59" stroke="#ffd54f" strokeWidth="2.4" strokeLinecap="round" />
        ) : (
          <text x="50" y="63" fill="#00e676" fontSize="10" fontWeight="900" fontFamily="monospace" textAnchor="middle">
            &gt;_
          </text>
        )}

        {/* Bottom badge */}
        <rect x="34" y="75" width="32" height="6" rx="3" fill="rgba(255,255,255,0.28)" />
      </svg>
    </div>
  );
}
