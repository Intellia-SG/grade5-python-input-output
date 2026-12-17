# Input & Output Explorers — Grade 5 Python Programming

Interactive educational web module for Grade 5 students covering Python `print()`, `input()`, variables, string concatenation, `int()` / `float()` type conversion, f-strings, `sep` & `end`, escape sequences (`\n`, `\t`, `\"`), and debugging I/O errors.

## Features
- **5-Phase Learner Journey**: `Intro` → `01 Wonder` → `02 Story` (7 anime-illustrated slides) → `03 Lab` (3 interactive Python I/O stations) → `04 Practice` (10 themed worlds × 10 unique questions = **100 unique questions + 100 hints**) → `05 Reflect` (Scoreboard, Toolkit, Reflection Journal & Celebration).
- **Pre-Generated ElevenLabs Narration (Alice, `Xb7hH8MSUJpSbSDYk0k2`)**: Static `.mp3` audio files in `public/assets/audio/` mapped via `src/utils/audioMap.js` for Intro, Wonder, Story, Simulation Concept & Activity Guidance, all 100 Practice questions, all 100 Hints, and Reflect/Celebration.
- **Zero-Overlap & On-Screen-Only Playback**: `src/utils/audio.js` enforces monotonic queue cancellation and disposes active `Audio` elements on every phase skip, slide change, station/activity switch, hint click, mute toggle, or unmount.

## Commands
- `npm run dev` — Start local development server
- `npm run build` — Production build (`dist/`)
- `npm test` — Run unit & anti-overlap audio tests
- `npm run check-parity` — Verify 100% 1:1 parity across `narration.js`, `questions.js`, `audioMap.js`, and disk `.mp3` files
- `npm run generate-audio` — Generate missing `.mp3` files via ElevenLabs (`ELEVENLABS_API_KEY` in `.env.local`)
- `npm run clean-audio` — Remove orphaned `.mp3` files
- `python scripts/verify_questions.py` — Verify Python 3 snippets against Python 3 runtime
