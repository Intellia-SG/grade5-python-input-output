import React, { useEffect, useState } from 'react';
import FloatingSymbols from '../FloatingSymbols';
import { STATIONS } from '../../data/stationContent';
import { narrate, stopNarration, playClick, playChime, playBuzz } from '../../utils/audio';
import { stationGuidanceNarration } from '../../utils/narration';

const SNACK_ITEMS = [
  { id: 'pizza', name: 'Pizza Slice', price: 3.5, img: '/assets/images/items/snack_pizza.jpg' },
  { id: 'juice', name: 'Mango Juice', price: 2.25, img: '/assets/images/items/snack_juice.jpg' },
  { id: 'cookie', name: 'Choco Cookie', price: 1.5, img: '/assets/images/items/snack_cookie.jpg' },
  { id: 'popcorn', name: 'Butter Popcorn', price: 2.0, img: '/assets/images/items/snack_popcorn.jpg' },
];

function KeyboardIconSvg() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <rect width="72" height="72" rx="10" fill="#120a33" />
      <rect x="8" y="20" width="56" height="32" rx="6" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="2" />
      <rect x="13" y="26" width="7" height="6" rx="1.5" fill="#7dd3fc" />
      <rect x="23" y="26" width="7" height="6" rx="1.5" fill="#7dd3fc" />
      <rect x="33" y="26" width="7" height="6" rx="1.5" fill="#7dd3fc" />
      <rect x="43" y="26" width="7" height="6" rx="1.5" fill="#7dd3fc" />
      <rect x="53" y="26" width="6" height="6" rx="1.5" fill="#c084fc" />
      <rect x="13" y="34" width="9" height="6" rx="1.5" fill="#a78bfa" />
      <rect x="25" y="34" width="7" height="6" rx="1.5" fill="#a78bfa" />
      <rect x="35" y="34" width="7" height="6" rx="1.5" fill="#a78bfa" />
      <rect x="45" y="34" width="14" height="6" rx="1.5" fill="#fbbf24" />
      <rect x="20" y="42" width="32" height="5" rx="2" fill="#38bdf8" />
    </svg>
  );
}

function MicIconSvg() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <rect width="72" height="72" rx="10" fill="#120a33" />
      <rect x="27" y="13" width="18" height="28" rx="9" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2" />
      <line x1="29" y1="22" x2="43" y2="22" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
      <line x1="29" y1="28" x2="43" y2="28" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 33C20 42 27 48 36 48C45 48 52 42 52 33" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" />
      <line x1="36" y1="48" x2="36" y2="57" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" />
      <line x1="26" y1="57" x2="46" y2="57" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const IO_DEVICES = [
  { id: 'keyboard', label: 'USB Keyboard', expected: 'input', type: 'svg', render: KeyboardIconSvg },
  { id: 'monitor', label: 'Booth Monitor', expected: 'output', type: 'img', img: '/assets/images/items/monitor_output.jpg' },
  { id: 'mic', label: 'Voice Mic', expected: 'input', type: 'svg', render: MicIconSvg },
  { id: 'printer', label: 'Receipt Printer', expected: 'output', type: 'img', img: '/assets/images/items/printer_output.jpg' },
];

function evaluateStationB(rawInput, converter, operation) {
  let pyType = 'str';
  let pyVal = rawInput;
  let memRepr = JSON.stringify(rawInput);

  if (converter === 'int') {
    const trimmed = rawInput.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      return {
        isError: true,
        pyType: 'Error',
        memRepr: 'ValueError!',
        output: `ValueError: invalid literal for int() with base 10: ${JSON.stringify(rawInput)}`,
        summary: 'int() only accepts whole digits like 5 or -3—decimals or letters trigger a ValueError!',
      };
    }
    pyVal = Number.parseInt(trimmed, 10);
    pyType = 'int';
    memRepr = String(pyVal);
  } else if (converter === 'float') {
    const trimmed = rawInput.trim();
    if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) {
      return {
        isError: true,
        pyType: 'Error',
        memRepr: 'ValueError!',
        output: `ValueError: could not convert string to float: ${JSON.stringify(rawInput)}`,
        summary: 'float() needs a valid number like 5 or 2.5—letters cause a ValueError!',
      };
    }
    pyVal = Number.parseFloat(trimmed);
    pyType = 'float';
    memRepr = Number.isInteger(pyVal) ? `${pyVal}.0` : String(pyVal);
  }

  // Evaluate exact Python 3 operation semantics
  if (operation === 'add_int') {
    if (pyType === 'str') {
      return {
        isError: true,
        pyType,
        memRepr,
        output: 'TypeError: can only concatenate str (not "int") to str',
        summary: 'Mixing text ("str") with a number (3) crashes with TypeError! Wrap input() in int() or float() first.',
      };
    }
    const res = Number((pyVal + 3).toFixed(6));
    const display = pyType === 'float' && Number.isInteger(res) ? `${res}.0` : String(res);
    return {
      isError: false,
      pyType,
      memRepr,
      output: display,
      summary: `Real Python math succeeded! ${memRepr} + 3 = ${display} (${pyType}).`,
    };
  }

  if (operation === 'mul_2') {
    if (pyType === 'str') {
      const repeated = pyVal.repeat(2);
      return {
        isError: false,
        pyType,
        memRepr,
        output: repeated || '(empty string)',
        summary: `Python repeated the string 2 times instead of multiplying a number: ${JSON.stringify(pyVal)} * 2 -> ${JSON.stringify(repeated)}.`,
      };
    }
    const res = Number((pyVal * 2).toFixed(6));
    const display = pyType === 'float' && Number.isInteger(res) ? `${res}.0` : String(res);
    return {
      isError: false,
      pyType,
      memRepr,
      output: display,
      summary: `Real Python math succeeded! ${memRepr} * 2 = ${display} (${pyType}).`,
    };
  }

  // add_str: val + "3"
  if (pyType === 'str') {
    const glued = `${pyVal}3`;
    return {
      isError: false,
      pyType,
      memRepr,
      output: glued,
      summary: `Two strings glue side by side (concatenation): ${JSON.stringify(pyVal)} + "3" -> ${JSON.stringify(glued)}.`,
    };
  }

  return {
    isError: true,
    pyType,
    memRepr,
    output: `TypeError: unsupported operand type(s) for +: '${pyType}' and 'str'`,
    summary: `Now val is a real ${pyType} number, so adding string "3" crashes with TypeError unless both match!`,
  };
}

export default function SimulatePhase({ audioEnabled, onComplete, onBack }) {
  const [stationIdx, setStationIdx] = useState(0);
  const [showSteps, setShowSteps] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [completedStations, setCompletedStations] = useState({});

  // Station A state
  const [selectedSnack, setSelectedSnack] = useState(SNACK_ITEMS[0]);
  const [guestName, setGuestName] = useState('Maya');
  const [sepValue, setSepValue] = useState(' | ');
  const [snackQty, setSnackQty] = useState('2');

  // Station B state
  const [rawInput, setRawInput] = useState('5');
  const [converter, setConverter] = useState('str');
  const [operation, setOperation] = useState('add_int');

  // Station C state
  const [deviceGuesses, setDeviceGuesses] = useState({
    keyboard: null,
    monitor: null,
    mic: null,
    printer: null,
  });
  const [unitPrice, setUnitPrice] = useState('2.50');
  const [itemCount, setItemCount] = useState('3');
  const [endChar, setEndChar] = useState('!');

  const station = STATIONS[stationIdx];

  useEffect(() => {
    stopNarration();
    setFeedback(null);
    if (audioEnabled) {
      narrate(stationGuidanceNarration(stationIdx), audioEnabled);
    }
    return () => stopNarration();
  }, [stationIdx, audioEnabled]);

  const handleSelectStation = (idx) => {
    stopNarration();
    playClick(audioEnabled);
    setStationIdx(idx);
    setShowSteps(false);
    setFeedback(null);
  };

  const handleReset = () => {
    playClick(audioEnabled);
    setFeedback(null);
    if (stationIdx === 0) {
      setSelectedSnack(SNACK_ITEMS[0]);
      setGuestName('Maya');
      setSepValue(' | ');
      setSnackQty('2');
    } else if (stationIdx === 1) {
      setRawInput('5');
      setConverter('str');
      setOperation('add_int');
    } else {
      setDeviceGuesses({ keyboard: null, monitor: null, mic: null, printer: null });
      setUnitPrice('2.50');
      setItemCount('3');
      setEndChar('!');
    }
  };

  const markStationDone = (idx) => {
    setCompletedStations((prev) => ({ ...prev, [idx]: true }));
  };

  const handleCheck = () => {
    stopNarration();
    if (stationIdx === 0) {
      if (!guestName.trim()) {
        playBuzz(audioEnabled);
        setFeedback({
          ok: false,
          title: 'Type a visitor name first!',
          body: 'When input() gets empty text, guest becomes "". Try entering a name like Maya or Leo.',
        });
        return;
      }
      playChime(audioEnabled);
      markStationDone(0);
      setFeedback({
        ok: true,
        title: 'Station A Complete! SnackBot IPO Flow Verified!',
        body: `input() saved "${guestName.trim()}", int() read ${snackQty}, and print() joined your ${selectedSnack.name} order using sep=${JSON.stringify(sepValue)}.`,
      });
    } else if (stationIdx === 1) {
      const sim = evaluateStationB(rawInput, converter, operation);
      playChime(audioEnabled);
      markStationDone(1);
      setFeedback({
        ok: true,
        title: sim.isError ? 'Crash Observed! Great Detective Work!' : 'Real Python Evaluation Verified!',
        body: sim.summary,
      });
    } else {
      const allSorted = IO_DEVICES.every((d) => deviceGuesses[d.id] === d.expected);
      const anyMissing = IO_DEVICES.some((d) => !deviceGuesses[d.id]);
      if (anyMissing) {
        playBuzz(audioEnabled);
        setFeedback({
          ok: false,
          title: 'Sort all 4 hardware cards first!',
          body: 'Pick Input (into Python) or Output (from Python) on every card above before checking.',
        });
        return;
      }
      if (!allSorted) {
        const wrong = IO_DEVICES.filter((d) => deviceGuesses[d.id] !== d.expected)
          .map((d) => d.label)
          .join(', ');
        playBuzz(audioEnabled);
        setFeedback({
          ok: false,
          title: 'Almost! Double-check data direction.',
          body: `Check ${wrong}: ask whether information goes INTO the computer (input()) or OUT to the human (print()).`,
        });
        return;
      }
      playChime(audioEnabled);
      markStationDone(2);
      setFeedback({
        ok: true,
        title: 'Station C Complete! All I/O Devices & Formatter Verified!',
        body: 'Keyboard & Voice Mic send Input into Python; Monitor & Printer display Output to people!',
      });
    }
  };

  // Station A live console
  const safeGuest = guestName.trim() || 'Friend';
  const stationACode = [
    `guest = input("Your name: ")          # user types ${JSON.stringify(safeGuest)}`,
    `snack = ${JSON.stringify(selectedSnack.name)}`,
    `qty = int(input("How many? "))        # user types ${snackQty}`,
    `print("Order", guest, f"{qty}x {snack}", sep=${JSON.stringify(sepValue)}, end="!")`,
  ].join('\n');
  const stationAOutput = [
    `Your name: ${safeGuest}`,
    `How many? ${snackQty}`,
    ['Order', safeGuest, `${snackQty}x ${selectedSnack.name}`].join(sepValue) + '!',
  ].join('\n');

  // Station B live console
  const bEval = evaluateStationB(rawInput, converter, operation);
  const bAssignLine =
    converter === 'str'
      ? 'val = input("Enter number: ")'
      : `val = ${converter}(input("Enter number: "))`;
  const bPrintLine =
    operation === 'add_int'
      ? 'print(val + 3)'
      : operation === 'mul_2'
      ? 'print(val * 2)'
      : 'print(val + "3")';
  const stationBCode = `${bAssignLine}  # user types ${JSON.stringify(rawInput)}\n# Memory box -> val = ${bEval.memRepr} (${bEval.pyType})\n${bPrintLine}`;

  // Station C live console
  const parsedPrice = Number.parseFloat(unitPrice) || 0;
  const parsedQty = Number.parseInt(itemCount, 10) || 1;
  const totalCost = (parsedPrice * parsedQty).toFixed(2);
  const realEndDisplay = endChar === '\\n' ? '\n' : endChar;
  const stationCCode = [
    `qty = ${parsedQty}`,
    `price = ${parsedPrice.toFixed(2)}`,
    'print(f"Total: ${qty * price:.2f}", end=' + (endChar === '\\n' ? '"\\\\n"' : JSON.stringify(endChar)) + ')',
    'print("Next order!")',
  ].join('\n');
  const stationCOutput = `Total: $${totalCost}${realEndDisplay}Next order!`;

  return (
    <section className="phase-shell">
      <FloatingSymbols />
      <div className="glass-card phase-card wide simulate-card">
        <div className="phase-band simulate-band" />
        <div className="eyebrow cyan">🧪 PHASE 3 · PYTHON I/O LAB</div>

        <div className="station-layout">
          <aside className="station-list" aria-label="Lab stations">
            {STATIONS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                className={`station-tab ${stationIdx === idx ? 'selected' : ''}`}
                onClick={() => handleSelectStation(idx)}
              >
                <span>{st.icon}</span>
                <div>
                  <b>{st.name}</b>
                  <small>
                    {st.tag} {completedStations[idx] ? '✅' : ''}
                  </small>
                </div>
                <span className="tab-number">{idx + 1}</span>
              </button>
            ))}
          </aside>

          <div className="station-work">
            <div className="station-heading">
              <div className="station-heading-left">
                <span className="station-icon">{station.icon}</span>
                <div>
                  <small>{station.tag}</small>
                  <h3>{station.name}</h3>
                </div>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  stopNarration();
                  narrate(stationGuidanceNarration(stationIdx), true);
                }}
              >
                🔊 Hear guidance
              </button>
            </div>

            <p className="station-description">{station.guidance}</p>

            {/* Station A Workspace */}
            {stationIdx === 0 && (
              <>
                <div className="selectable-items-grid" role="group" aria-label="SnackBot menu items">
                  {SNACK_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`selectable-item-btn ${selectedSnack.id === item.id ? 'selected' : ''}`}
                      onClick={() => {
                        playClick(audioEnabled);
                        setSelectedSnack(item);
                        setFeedback(null);
                      }}
                    >
                      <img src={item.img} alt={item.name} />
                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>

                <div className="lab-controls">
                  <label>
                    Visitor Name (input())
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Type a name..."
                    />
                  </label>
                  <label>
                    Quantity
                    <select value={snackQty} onChange={(e) => setSnackQty(e.target.value)}>
                      {['1', '2', '3', '4', '5'].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Separator (sep=)
                    <select value={sepValue} onChange={(e) => setSepValue(e.target.value)}>
                      <option value=" | ">&quot; | &quot; (pipe)</option>
                      <option value=" -> ">&quot; -&gt; &quot; (arrow)</option>
                      <option value=", ">&quot;, &quot; (comma space)</option>
                      <option value=" ">&quot; &quot; (default space)</option>
                      <option value="">&quot;&quot; (no space)</option>
                    </select>
                  </label>
                </div>

                <div className="python-console">
                  <div className="console-top">
                    <span>●</span><span>●</span><span>●</span>
                    <b>SNACKBOT PYTHON 3 CONSOLE</b>
                  </div>
                  <pre className="console-code">{stationACode}</pre>
                  <div className="console-result">{stationAOutput}</div>
                </div>
              </>
            )}

            {/* Station B Workspace */}
            {stationIdx === 1 && (
              <>
                <div className="lab-controls">
                  <label>
                    Typed at Keyboard (input())
                    <input
                      type="text"
                      value={rawInput}
                      onChange={(e) => {
                        setRawInput(e.target.value);
                        setFeedback(null);
                      }}
                      placeholder="e.g. 5 or 2.5 or hello"
                    />
                  </label>
                  <label>
                    Converter Wrapper
                    <select
                      value={converter}
                      onChange={(e) => {
                        playClick(audioEnabled);
                        setConverter(e.target.value);
                        setFeedback(null);
                      }}
                    >
                      <option value="str">Raw input() &rarr; str (text)</option>
                      <option value="int">int(input()) &rarr; whole number</option>
                      <option value="float">float(input()) &rarr; decimal</option>
                    </select>
                  </label>
                  <label>
                    Math / Text Operation
                    <select
                      value={operation}
                      onChange={(e) => {
                        playClick(audioEnabled);
                        setOperation(e.target.value);
                        setFeedback(null);
                      }}
                    >
                      <option value="add_int">val + 3 (add int 3)</option>
                      <option value="mul_2">val * 2 (multiply by 2)</option>
                      <option value="add_str">val + &quot;3&quot; (add string &quot;3&quot;)</option>
                    </select>
                  </label>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 900, color: '#94a3b8' }}>Quick inputs:</span>
                  {['5', '2.5', 'hello', '0'].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '5px 11px', fontSize: 11 }}
                      onClick={() => {
                        playClick(audioEnabled);
                        setRawInput(sample);
                        setFeedback(null);
                      }}
                    >
                      {sample}
                    </button>
                  ))}
                  <span
                    style={{
                      marginLeft: 'auto',
                      fontSize: 11,
                      fontWeight: 900,
                      color: bEval.isError ? '#fca5a5' : '#86efac',
                      background: '#1e1449',
                      border: '1px solid #38bdf844',
                      padding: '5px 11px',
                      borderRadius: 999,
                    }}
                  >
                    Memory Type: {bEval.pyType} ({bEval.memRepr})
                  </span>
                </div>

                <div className="python-console">
                  <div className="console-top">
                    <span>●</span><span>●</span><span>●</span>
                    <b>TYPE CONVERTER MEMORY TRACE</b>
                  </div>
                  <pre className="console-code">{stationBCode}</pre>
                  <div className={`console-result ${bEval.isError ? 'error' : ''}`}>
                    {bEval.output}
                  </div>
                </div>
              </>
            )}

            {/* Station C Workspace */}
            {stationIdx === 2 && (
              <>
                <div className="selectable-items-grid" role="group" aria-label="Hardware Input or Output sorter">
                  {IO_DEVICES.map((dev) => {
                    const guess = deviceGuesses[dev.id];
                    const SvgIcon = dev.render;
                    return (
                      <div
                        key={dev.id}
                        className={`selectable-item-btn ${guess ? 'selected' : ''}`}
                        style={{ justifyContent: 'space-between', cursor: 'default' }}
                      >
                        {dev.type === 'img' ? (
                          <img src={dev.img} alt={dev.label} />
                        ) : (
                          <SvgIcon />
                        )}
                        <span>{dev.label}</span>
                        <div style={{ display: 'flex', gap: 5, width: '100%' }}>
                          <button
                            type="button"
                            className={guess === 'input' ? 'btn-primary' : 'btn-secondary'}
                            style={{ flex: 1, padding: '5px 4px', fontSize: 10 }}
                            onClick={() => {
                              playClick(audioEnabled);
                              setDeviceGuesses((g) => ({ ...g, [dev.id]: 'input' }));
                              setFeedback(null);
                            }}
                          >
                            Input
                          </button>
                          <button
                            type="button"
                            className={guess === 'output' ? 'btn-primary' : 'btn-secondary'}
                            style={{ flex: 1, padding: '5px 4px', fontSize: 10 }}
                            onClick={() => {
                              playClick(audioEnabled);
                              setDeviceGuesses((g) => ({ ...g, [dev.id]: 'output' }));
                              setFeedback(null);
                            }}
                          >
                            Output
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="lab-controls">
                  <label>
                    Quantity (qty)
                    <select value={itemCount} onChange={(e) => setItemCount(e.target.value)}>
                      {['1', '2', '3', '4', '5'].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Price (float)
                    <select value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)}>
                      <option value="1.50">1.50</option>
                      <option value="2.50">2.50</option>
                      <option value="3.75">3.75</option>
                    </select>
                  </label>
                  <label>
                    First print end=
                    <select value={endChar} onChange={(e) => setEndChar(e.target.value)}>
                      <option value="!">&quot;!&quot; (stay on same line)</option>
                      <option value=" | ">&quot; | &quot; (stay with pipe)</option>
                      <option value={'\\n'}>&quot;\n&quot; (default new line)</option>
                    </select>
                  </label>
                </div>

                <div className="python-console">
                  <div className="console-top">
                    <span>●</span><span>●</span><span>●</span>
                    <b>F-STRING &amp; END= FORMATTER</b>
                  </div>
                  <pre className="console-code">{stationCCode}</pre>
                  <div className="console-result">{stationCOutput}</div>
                </div>
              </>
            )}

            <div className="station-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  playClick(audioEnabled);
                  setShowSteps((s) => !s);
                }}
              >
                {showSteps ? 'Hide step plan' : 'Show step plan'}
              </button>
              <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
                <button type="button" className="btn-secondary" onClick={handleReset}>
                  ↻ Reset
                </button>
                <button type="button" className="btn-primary" onClick={handleCheck}>
                  Check my experiment &rarr;
                </button>
              </div>
            </div>

            {showSteps && (
              <div className="worked-steps">
                {station.steps.map((stepText, idx) => (
                  <div key={idx}>
                    <span>{idx + 1}</span>
                    <div>{stepText}</div>
                  </div>
                ))}
                <div style={{ marginTop: 4, color: '#bae6fd', fontSize: 12 }}>
                  <b>Why it works:</b> {station.why}
                </div>
              </div>
            )}

            {feedback && (
              <div className={`feedback-panel ${feedback.ok ? 'correct' : 'retry'}`}>
                <span className="feedback-emoji">{feedback.ok ? '🚀' : '🛠️'}</span>
                <div>
                  <b>{feedback.title}</b>
                  <p>{feedback.body}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="phase-footer">
          <span>
            Try all 3 Lab stations! Completed: {Object.keys(completedStations).length} / {STATIONS.length}
          </span>
          <div className="footer-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                stopNarration();
                playClick(audioEnabled);
                onBack?.();
              }}
            >
              &larr; Story
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                stopNarration();
                playClick(audioEnabled);
                onComplete?.();
              }}
            >
              Enter the 10 Practice Worlds &rarr;
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
