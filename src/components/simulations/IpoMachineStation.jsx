import React, { useState, useEffect } from 'react';
import { Play, ArrowRight, Volume2, CheckCircle2 } from 'lucide-react';
import ConceptCard from '../shared/ConceptCard.jsx';
import CodeBlock from '../shared/CodeBlock.jsx';
import { STATIONS } from '../../data/stationContent.js';
import { stationConceptNarration, stationActivityNarration } from '../../utils/narration.js';
import { narrate, stopNarration, playClick, playSFX, playChime } from '../../utils/audio.js';

export default function IpoMachineStation({ audioEnabled, onComplete }) {
  const station = STATIONS[0];
  const [step, setStep] = useState('concept'); // 'concept' | 'activity'
  const [actIdx, setActIdx] = useState(0);

  // Activity 1 state
  const [userName, setUserName] = useState('Maya');
  const [ranAct1, setRanAct1] = useState(false);

  // Activity 2 state
  const [colorVal, setColorVal] = useState('neon blue');
  const [animalVal, setAnimalVal] = useState('dolphin');
  const [ranAct2, setRanAct2] = useState(false);

  // Activity 3 state
  const [sepVal, setSepVal] = useState(' | ');
  const [endVal, setEndVal] = useState('!');
  const [ranAct3, setRanAct3] = useState(false);

  const [completedActs, setCompletedActs] = useState([false, false, false]);

  useEffect(() => {
    if (!audioEnabled) {
      stopNarration();
      return () => stopNarration();
    }
    if (step === 'concept') {
      narrate(stationConceptNarration(0), true);
    } else {
      narrate(stationActivityNarration(0, actIdx), true);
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
        onReplayAudio={() => narrate(stationConceptNarration(0), true)}
        onContinue={() => {
          stopNarration();
          playClick(audioEnabled);
          setStep('activity');
        }}
      />
    );
  }

  const activity = station.activities[actIdx];

  return (
    <div className="glass-card" style={{ padding: 22, borderRadius: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Activity Tabs + Hear Guidance */}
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
          onClick={() => narrate(stationActivityNarration(0, actIdx), true)}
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

      {/* ACTIVITY 1: GREETING MACHINE */}
      {actIdx === 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'rgba(10, 8, 34, 0.72)', padding: 16, borderRadius: 16, border: '1px solid rgba(0,229,255,0.28)' }}>
            <label htmlFor="ipo-name" style={{ fontWeight: 800, color: '#00e5ff', fontSize: '0.9rem' }}>
              ⌨️ Simulated Keyboard Input:
            </label>
            <input
              id="ipo-name"
              type="text"
              maxLength={20}
              value={userName}
              onChange={(e) => {
                setUserName(e.target.value);
                setRanAct1(false);
              }}
              placeholder="Enter a name..."
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                border: '1.5px solid rgba(0,229,255,0.5)',
                background: '#060517',
                color: '#fff',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(192,132,252,0.12)', padding: '10px 14px', borderRadius: 12, border: '1px solid rgba(192,132,252,0.35)' }}>
              <span style={{ fontWeight: 800, color: '#e9d5ff' }}>📦 Memory Box `name`:</span>
              <code style={{ color: '#4ade80', fontFamily: 'var(--font-mono)', fontWeight: 800 }}>
                {ranAct1 ? `"${userName || 'Coder'}"` : '(waiting for Run...)'}
              </code>
            </div>

            <button
              type="button"
              className="btn btn-gold"
              onClick={() => {
                playSFX('run', audioEnabled);
                setRanAct1(true);
                markDone(0);
              }}
            >
              <Play size={16} />
              <span>Run Python</span>
            </button>
          </div>

          <CodeBlock
            title="greeting_machine.py"
            code={`name = input("Your name? ")\nprint("Hello,", name, "welcome to Python!")`}
            output={
              ranAct1
                ? `Your name? ${userName || 'Coder'}\nHello, ${userName || 'Coder'} welcome to Python!`
                : 'Click "Run Python" to see the live output...'
            }
          />
        </div>
      )}

      {/* ACTIVITY 2: TWO-INPUT STORY BUILDER */}
      {actIdx === 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'rgba(10, 8, 34, 0.72)', padding: 16, borderRadius: 16, border: '1px solid rgba(0,229,255,0.28)' }}>
            <label style={{ fontWeight: 800, color: '#00e5ff', fontSize: '0.88rem' }}>
              Input 1 (`color`):
              <input
                type="text"
                maxLength={16}
                value={colorVal}
                onChange={(e) => { setColorVal(e.target.value); setRanAct2(false); }}
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1.5px solid rgba(0,229,255,0.45)',
                  background: '#060517',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                }}
              />
            </label>

            <label style={{ fontWeight: 800, color: '#ffd54f', fontSize: '0.88rem' }}>
              Input 2 (`animal`):
              <input
                type="text"
                maxLength={16}
                value={animalVal}
                onChange={(e) => { setAnimalVal(e.target.value); setRanAct2(false); }}
                style={{
                  display: 'block',
                  width: '100%',
                  marginTop: 4,
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1.5px solid rgba(255,213,79,0.45)',
                  background: '#060517',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                }}
              />
            </label>

            <button
              type="button"
              className="btn btn-gold"
              onClick={() => {
                playSFX('run', audioEnabled);
                setRanAct2(true);
                markDone(1);
              }}
            >
              <Play size={16} />
              <span>Run Story Maker</span>
            </button>
          </div>

          <CodeBlock
            title="madlibs.py"
            code={`color = input("Pick a color: ")\nanimal = input("Pick an animal: ")\nprint(f"A {color} {animal} loves Python!")`}
            output={
              ranAct2
                ? `Pick a color: ${colorVal || 'blue'}\nPick an animal: ${animalVal || 'panda'}\nA ${colorVal || 'blue'} ${animalVal || 'panda'} loves Python!`
                : 'Enter both inputs and click "Run Story Maker"...'
            }
          />
        </div>
      )}

      {/* ACTIVITY 3: SEP & END STUDIO */}
      {actIdx === 2 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'rgba(10, 8, 34, 0.72)', padding: 16, borderRadius: 16, border: '1px solid rgba(0,229,255,0.28)' }}>
            <div>
              <div style={{ fontWeight: 800, color: '#00e5ff', fontSize: '0.88rem', marginBottom: 6 }}>
                Choose separator (`sep`):
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[' ', '-', ' | ', ', '].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`btn ${sepVal === opt ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontSize: '0.84rem', fontFamily: 'var(--font-mono)' }}
                    onClick={() => {
                      playClick(audioEnabled);
                      setSepVal(opt);
                      setRanAct3(true);
                      markDone(2);
                    }}
                  >
                    {JSON.stringify(opt)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 800, color: '#ffd54f', fontSize: '0.88rem', marginBottom: 6 }}>
                Choose ending (`end`):
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['\n', ' ', '!', ' -> '].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`btn ${endVal === opt ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '6px 12px', fontSize: '0.84rem', fontFamily: 'var(--font-mono)' }}
                    onClick={() => {
                      playClick(audioEnabled);
                      setEndVal(opt);
                      setRanAct3(true);
                      markDone(2);
                    }}
                  >
                    {opt === '\n' ? '"\\n"' : JSON.stringify(opt)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <CodeBlock
            title="sep_end_lab.py"
            code={`print("Chips", "Juice", sep=${JSON.stringify(sepVal)}, end=${endVal === '\n' ? '"\\n"' : JSON.stringify(endVal)})\nprint("Ready")`}
            output={`Chips${sepVal}Juice${endVal}Ready`}
          />
        </div>
      )}

      {/* Bottom Next/Complete Row */}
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
            <span>Complete Station A → Go to Station B</span>
          </button>
        )}
      </div>
    </div>
  );
}
