# Technical Requirements Document (TRD)
## PyQuest — Grade 5 Python User Input & Output

### 1. Technology Stack
- **Frontend**: React 18.2, Vite 5, Tailwind CSS 3.4, `lucide-react`, `canvas-confetti`
- **Fonts**: `Fredoka`, `Nunito`, `JetBrains Mono`
- **State Management**: `useReducer` in `src/App.jsx` with `localStorage` persistence (`intellia_grade5_python_io_v1`)
- **Audio Playback**: HTML5 `Audio` + Web Audio API SFX (`playSFX`), static `.mp3` assets mapped in `src/utils/audioMap.js`, zero browser `speechSynthesis` fallback

### 2. Anti-Overlap & On-Screen-Only Audio Architecture (`src/utils/audio.js`)
- Monotonic `queueEpoch` token + active `Audio` instance tracking (`activeAudioElements` `Set`).
- `stopNarration()`: increments `queueEpoch`, pauses and resets `src` on every tracked `Audio` element, clears timers/listeners.
- Every phase, slide, simulation station/activity, and question component calls `narrate(...)` inside `useEffect` and **always** returns `() => stopNarration()` on cleanup.
- Navigation triggers (`onSelectPhase`, `onHome`, `onNext`, `onPrev`, `onSelectWorld`, `onNextQuestion`, `onHint`, `onToggleAudio`) invoke `stopNarration()` synchronously before state transitions so skipped phases/slides never trigger late playback.

### 3. Python Pronunciation Pipeline (`src/utils/spokenText.js` + `scripts/generate_audio.js`)
- Pre-generates offline `.mp3` files into `public/assets/audio/` via ElevenLabs API (`ELEVENLABS_API_KEY` stored in `.env.local`, excluded from Vite bundle and `.gitignore`).
- `toSpokenText()` translates Python syntax tokens into kid-friendly natural speech before sending to ElevenLabs:
  - Conceptual mentions like `print()` / `input()` / `int()` / `float()` / `str()` read smoothly (`"the print function"`, `"input"`, `"int"`, etc. depending on context).
  - Code examples like `print("Hi", 5)` read arguments and punctuation clearly (`print open parenthesis quote Hi quote, comma, 5, close parenthesis`).
  - Escape sequences (`\n`, `\t`), f-strings (`f"..."`), `sep="-"`, `end=" "`, operators (`+`, `*`, `=`, `==`) read cleanly without awkward TTS glitches.
- `scripts/check_parity.js` enforces 100% 1:1 coverage between `narration.js`, `questions.js` (100 questions + 100 hints), `stationContent.js`, `storyContent.js`, and `audioMap.js`.
- `scripts/verify_questions.py` verifies every runnable Python question snippet against Python 3.12!
