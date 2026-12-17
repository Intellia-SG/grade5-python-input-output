import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, Play, Volume2 } from 'lucide-react';
import ConceptCard from '../shared/ConceptCard.jsx';
import CodeBlock from '../shared/CodeBlock.jsx';
import { STATIONS } from '../../data/stationContent.js';
import { stationConceptNarration, stationActivityNarration } from '../../utils/narration.js';
import { narrate, stopNarration, playClick, playSFX, playChime, playBuzz } from '../../utils/audio.js';

export default function TypeTranslatorStation({ audioEnabled, onComplete }) {
  const station = STATIONS[1];
  const [step, setStep] = useState('concept');
  const [actIdx, setActIdx] = useState(0);

  // Activity 1
  const [numTyped, setNumTyped] = useState('5');
  const [typeMode, setTypeMode] = useState('str'); // 'str' | 'mixed' | 'int'

  // Activity 2
  const [qty, setQty] = useState(3);
  const [price, setPrice] = useState('2.50');

  // Activity 3
  const [ageInput, setAgeInput] = useState('10');
  const [ageFixed, setAgeFixed] = useState(false);

  const [completedActs, setCompletedActs] = useState([false, false, false]);

  useEffect(() => {
    if (!audioEnabled) {
      stopNarration();
      return () => stopNarration();
    }
    if (step === 'concept') {
      narrate(stationConceptNarration(1), true);
    } else {
      narrate(stationActivityNarration(1, actIdx), true);
    }
    return () => stopNarration();
  }, [step, actIdx, audioEnabled]);

  const markDone = (idx) => {
    setCompletedActs((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
  };

  if (step === 'concept') {
    return (
      <ConceptCard
        title={station.concept.title}
        paragraphs={station.concept.paragraphs}
        example={station.concept.example}
        onReplayAudio={() => narrate(stationConceptNarration(1), true)}
        onContinue={() => {
          stopNarration();
          playClick(audioEnabled);
          setStep('activity');
        }}
      />
    );
  }

  const activity = station.activities[actIdx];
  const safeNumStr = /^\d+$/.test(numTyped.trim()) ? numTyped.trim() : '5';
  const parsedInt = parseInt(safeNumStr, 10);

  const act1Code =
    typeMode === 'str'
      ? `coins = input("Coins: ")  # returns "${safeNumStr}"\nprint(coins + "3")`
      : typeMode === 'mixed'
      ? `coins = input("Coins: ")  # returns "${safeNumStr}"\nprint(coins + 3)`
      : `coins = int(input("Coins: "))  # returns ${parsedInt}\nprint(coins + 3)`;

  const act1Out =
    typeMode === 'str'
      ? `Coins: ${safeNumStr}\n${safeNumStr}3   (Glued as text!)`
      : typeMode === 'mixed'
      ? `Coins: ${safeNumStr}\nTypeError: can only concatenate str (not "int") to str`
      : `Coins: ${safeNumStr}\n${parsedInt + 3}   (Real integer math!)`;

  const parsedPrice = Number.isFinite(parseFloat(price)) ? parseFloat(price) : 2.5;
  const totalCost = (qty * parsedPrice).toFixed(2);
  const parsedAge = /^\d+$/.test(ageInput.trim()) ? parseInt(ageInput.trim(), 10) : 10;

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
                setActIdx(idx);
              }}
            >
              {completedActs[idx] ? '✓ ' : ''}Activity {idx + 1}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '6px 14px', fontSize: '0.84rem', color: '#ffd54f', borderColor: 'rgba(255,213,79,0.4)' }}
          onClick={() => narrate(stationActivityNarration(1, actIdx), true)}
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

      {/* ACTIVITY 1: STRING GLUE VS REAL MATH */}
      {actIdx === 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'rgba(10, 8, 34, 0.72)', padding: 16, borderRadius: 16, border: '1px solid rgba(0,229,255,0.28)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label htmlFor="type-num" style={{ fontWeight: 800, color: '#00e5ff' }}>User types:</label>
              <input
                id="type-num"
                type="number"
                min="1"
                max="99"
                value={numTyped}
                onChange={(e) => setNumTyped(e.target.value)}
                style={{
                  width: 90,
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1.5px solid rgba(0,229,255,0.5)',
                  background: '#060517',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { id: 'str', label: '1. String Glue: coins + "3"', color: '#fbbf24' },
                { id: 'mixed', label: '2. Broken Mix: coins + 3 (No int!)', color: '#f87171' },
                { id: 'int', label: '3. Fix with int(input()): coins + 3', color: '#4ade80' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`btn ${typeMode === m.id ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ justifyContent: 'flex-start', borderColor: typeMode === m.id ? m.color : undefined }}
                  onClick={() => {
                    if (m.id === 'mixed') playBuzz(audioEnabled);
                    else if (m.id === 'int') playChime(audioEnabled);
                    else playClick(audioEnabled);
                    setTypeMode(m.id);
                    markDone(0);
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.06)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
              Memory Box: <strong style={{ color: typeMode === 'int' ? '#4ade80' : '#fbbf24' }}>
                {typeMode === 'int' ? `${parsedInt} (type: int)` : `"${safeNumStr}" (type: str)`}
              </strong>
            </div>
          </div>

          <CodeBlock title="type_lab.py" code={act1Code} output={act1Out} />
        </div>
      )}

      {/* ACTIVITY 2: SNACK SHOP PRICE CALCULATOR */}
      {actIdx === 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'rgba(10, 8, 34, 0.72)', padding: 16, borderRadius: 16, border: '1px solid rgba(0,229,255,0.28)' }}>
            <div>
              <span style={{ fontWeight: 800, color: '#00e5ff', fontSize: '0.9rem' }}>
                Quantity via `int(input())`: {qty}
              </span>
              <input
                type="range"
                min="1"
                max="10"
                value={qty}
                onChange={(e) => {
                  setQty(Number(e.target.value));
                  markDone(1);
                }}
                style={{ width: '100%', accentColor: '#00e5ff', marginTop: 6 }}
              />
            </div>

            <div>
              <span style={{ fontWeight: 800, color: '#ffd54f', fontSize: '0.9rem' }}>
                Price via `float(input())`:
              </span>
              <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                {['1.50', '2.50', '3.25', '4.75'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`btn ${price === p ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontFamily: 'var(--font-mono)' }}
                    onClick={() => {
                      playSFX('run', audioEnabled);
                      setPrice(p);
                      markDone(1);
                    }}
                  >
                    ${p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <CodeBlock
            title="snack_shop.py"
            code={`qty = int(input("How many? "))\nprice = float(input("Price each? "))\ntotal = qty * price\nprint(f"Total cost: {total:.2f}")`}
            output={`How many? ${qty}\nPrice each? ${price}\nTotal cost: ${totalCost}`}
          />
        </div>
      )}

      {/* ACTIVITY 3: FIX THE AGE BUG */}
      {actIdx === 2 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'rgba(10, 8, 34, 0.72)', padding: 16, borderRadius: 16, border: '1px solid rgba(0,229,255,0.28)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label htmlFor="age-in" style={{ fontWeight: 800, color: '#00e5ff' }}>Student Age:</label>
              <input
                id="age-in"
                type="number"
                min="5"
                max="18"
                value={ageInput}
                onChange={(e) => setAgeInput(e.target.value)}
                style={{
                  width: 85,
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1.5px solid rgba(0,229,255,0.5)',
                  background: '#060517',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn ${!ageFixed ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  playBuzz(audioEnabled);
                  setAgeFixed(false);
                }}
              >
                <Play size={14} />
                <span>Run Buggy Code</span>
              </button>
              <button
                type="button"
                className={`btn ${ageFixed ? 'btn-gold' : 'btn-secondary'}`}
                onClick={() => {
                  playChime(audioEnabled);
                  setAgeFixed(true);
                  markDone(2);
                }}
              >
                <span>✨ Wrap with int() Fix</span>
              </button>
            </div>
          </div>

          <CodeBlock
            title="birthday_bug.py"
            code={
              ageFixed
                ? `age = int(input("Age: "))\nprint("Next year:", age + 1)`
                : `age = input("Age: ")\nprint("Next year:", age + 1)  # BUG!`
            }
            output={
              ageFixed
                ? `Age: ${parsedAge}\nNext year: ${parsedAge + 1}`
                : `Age: ${parsedAge}\nTypeError: can only concatenate str (not "int") to str`
            }
          />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 12 }}>
        <span style={{ fontSize: '0.86rem', color: '#86efac', fontWeight: 800 }}>
          {completedActs.filter(Boolean).length}/3 Activities Tested
        </span>

        {actIdx < 2 ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              stopNarration();
              playClick(audioEnabled);
              setActIdx((i) => i + 1);
            }}
          >
            <span>Next Activity</span>
            <ArrowRight size={16} />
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
            <span>Complete Station B → Go to Station C</span>
          </button>
        )}
      </div>
    </div>
  );
}
