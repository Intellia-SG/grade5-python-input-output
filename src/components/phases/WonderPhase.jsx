import React, { useEffect, useState } from 'react';
import FloatingSymbols from '../FloatingSymbols';
import { narrate, stopNarration, playClick, playChime } from '../../utils/audio';
import { wonderNarration } from '../../utils/narration';

const WONDER_ITEMS = [
  { id: 'pizza', label: 'Pizza Slice', kind: 'Snack Input', img: '/assets/images/items/snack_pizza.jpg', code: 'item = "Pizza"' },
  { id: 'juice', label: 'Mango Juice', kind: 'Snack Input', img: '/assets/images/items/snack_juice.jpg', code: 'item = "Juice"' },
  { id: 'monitor', label: 'Booth Monitor', kind: 'print() Output', img: '/assets/images/items/monitor_output.jpg', code: 'print(item)' },
  { id: 'printer', label: 'Receipt Printer', kind: 'print() Output', img: '/assets/images/items/printer_output.jpg', code: 'print(coins)' },
];

const PREDICTIONS = [
  { id: 'str_crash', label: 'A. input() returns text "5", so "5" + 2 crashes' },
  { id: 'need_quotes', label: 'B. Python refuses to add numbers on Mondays' },
  { id: 'wrong_print', label: 'C. print() forgot how to count past 5' },
];

export default function WonderPhase({ audioEnabled, wonderVote, onVote, onNext }) {
  const [selectedItem, setSelectedItem] = useState(WONDER_ITEMS[0]);

  useEffect(() => {
    stopNarration();
    if (audioEnabled) {
      narrate(wonderNarration(), audioEnabled);
    }
    return () => stopNarration();
  }, [audioEnabled]);

  const handlePickItem = (item) => {
    playClick(audioEnabled);
    setSelectedItem(item);
  };

  const handlePickVote = (id) => {
    playChime(audioEnabled);
    onVote?.(id);
  };

  const handleContinue = () => {
    stopNarration();
    playClick(audioEnabled);
    onNext();
  };

  return (
    <section className="phase-shell">
      <FloatingSymbols />
      <div className="glass-card phase-card wonder-card">
        <div className="phase-band wonder-band" />
        <div className="eyebrow violet">✨ PHASE 1 · WONDER</div>
        <h1 className="phase-title">
          Why Does Typing <span>5</span> Into Python Crash?!
        </h1>

        <div className="wonder-visual">
          <div>
            <div style={{ fontSize: 11, fontWeight: 900, color: '#cbd5e1', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8 }}>
              Click an item to inspect I/O flow:
            </div>
            <div className="io-pick-grid">
              {WONDER_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`io-image-card ${selectedItem.id === item.id ? 'active' : ''}`}
                  onClick={() => handlePickItem(item)}
                >
                  <img src={item.img} alt={item.label} />
                  <b>{item.label}</b>
                  <small>{item.kind}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="challenge-stat">
            <span style={{ fontSize: 11, fontWeight: 900, color: '#7dd3fc', letterSpacing: 1, textTransform: 'uppercase' }}>
              SnackBot Mystery Terminal · {selectedItem.label}
            </span>
            <strong>&quot;5&quot; + 2 &rarr; TypeError!</strong>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: '#fde68a', background: '#110829', border: '1px solid #ffffff20', borderRadius: 10, padding: '8px 11px' }}>
              &gt;&gt;&gt; {selectedItem.code}<br />
              &gt;&gt;&gt; coins = input(&quot;Coins: &quot;) # user types 5<br />
              &gt;&gt;&gt; print(coins + 2) &rarr; Crash!
            </div>
            <div className="stat-divider" />
            <div className="mini-facts">
              <div>💡 Why did <code>input()</code> turn typed 5 into <code>&quot;5&quot;</code>?</div>
              <div>🖥️ How do <code>input()</code> and <code>print()</code> pass data between screen &amp; user?</div>
              <div>🔢 How can Leo add coins safely without crashing SnackBot?</div>
            </div>
          </div>
        </div>

        <p className="lead-copy">
          Leo built SnackBot for the Science Fair, but his code calls every student <code>&quot;Alex&quot;</code>! When Maya types <code>5</code> into <code>input()</code> and adds <code>2</code>, Python freezes with an error. Click an I/O card above, then pick your hypothesis!
        </p>

        <div className="question-callout" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>🤔</span>
            <span>
              <b>Spark Question:</b> Why does typing <code>5</code> into <code>input()</code> crash when you run <code>coins + 2</code>?
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PREDICTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={wonderVote === p.id ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '7px 13px', fontSize: 12 }}
                onClick={() => handlePickVote(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="phase-footer" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              stopNarration();
              narrate(wonderNarration(), true);
            }}
          >
            🔊 Replay voice
          </button>
          <button type="button" className="btn-primary" onClick={handleContinue}>
            Meet Leo, Maya &amp; PyBot &rarr;
          </button>
        </div>
      </div>
    </section>
  );
}
