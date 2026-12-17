import React from 'react';

export default function CodeBlock({ code, title = 'snackbot.py', output = null }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
      <div className="code-window">
        <div className="code-window-bar">
          <div className="code-dots">
            <span className="code-dot" style={{ background: '#ef5350' }} />
            <span className="code-dot" style={{ background: '#fbbf24' }} />
            <span className="code-dot" style={{ background: '#4ade80' }} />
          </div>
          <span>{title}</span>
          <span style={{ color: '#00e5ff' }}>Python 3</span>
        </div>
        <pre className="code-body">{code}</pre>
      </div>

      {output !== null && output !== undefined && (
        <div className="console-window">
          <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800, marginBottom: 4 }}>
            CONSOLE OUTPUT
          </div>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'var(--font-mono)' }}>{output}</pre>
        </div>
      )}
    </div>
  );
}
