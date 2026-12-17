# Product Requirements Document (PRD)
## PyQuest — User Input & Output in Python | Grade 5 Python Programming

### 1. Executive Summary
**PyQuest — The Smart Snack Machine Mystery** is an interactive, simulation-driven educational web module for **Grade 5 students (ages 10–11)** learning **Python User Input and Output** (`print()`, `input()`, variables, string vs integer conversion with `int()`/`float()`, f-strings, `sep`/`end`, escape sequences `\n`/`\t`, and debugging common I/O errors).

The module preserves the cosmic midnight-indigo visual design language, 5-phase learning journey, and ElevenLabs Alice audio narration architecture from the reference modules (`Grade-8-probability-problem-solving` and `Circumference for Grade 6`).

### 2. Learner Journey (5 Core Phases + Intro)
```
INTRO → 01 WONDER → 02 STORY → 03 SIMULATE → 04 PRACTICE (10 Worlds × 10 Questions) → 05 REFLECT
```
- **Intro Screen**: Grade 5 Python badge, PyBot mascot greeting, 5-phase journey overview cards (all navigable), primary CTA (`Begin Your Coding Quest!`), and feature highlights (`100 Unique Questions`, `3 Live Python Labs`, `8 Badges & XP Streak`).
- **01 Wonder**: Leo's Smart SnackBot problem — comparing hardcoded output vs `input()`, plus an interactive prediction vote on what `"5" + 2` does in Python.
- **02 Story**: 6 sequential panels with dual view (`Story Scene` SVG art & `Python Flow Model` diagram), key Python takeaways, mascot guidance, and Wonder Vote resolution on Panel 6.
- **03 Simulate (CPA Progression)**:
  - **Station A (Concrete)**: *IPO Console Machine* — interactive keyboard input → variable box → live Python console output (`Hello, name!`, 2-input story builder, `sep` & `end` studio).
  - **Station B (Pictorial)**: *Type Translator Lab* — visually unboxes `"5"` (string) vs `5` (`int`) and `2.5` (`float`), showing string concatenation (`"5" + "3" = "53"`) vs `TypeError` vs `int(input())` math (`5 + 3 = 8`).
  - **Station C (Abstract)**: *I/O Trace & Code Forge* — step-by-step output prediction and missing-line debugging challenges with hints.
- **04 Practice (10 Worlds × 10 Unique Questions = 100 Questions)**:
  - 10 themed Python coding worlds (`Q1–Q100`), progressively covering `print()`, quotes/commas, `input()`, string rules, `int()`/`float()`, f-strings, `sep`/`end`, escape chars (`\n`, `\t`), debugging, and master multi-line I/O tracing.
  - Every question has unique code/prompt, 4 options, a dedicated Hint (with pre-generated `.mp3`), and worked explanation.
- **05 Reflect**: Scoreboard (`Total XP`, `Stars / 30`, `Best Streak`, `W1–W10` grid), unlocked Coding Badges, Reflection Journal prompt to PyBot, and Celebration Certificate.

### 3. Audio & Anti-Overlap Requirements (Strict)
- **Voice**: ElevenLabs Alice (`Xb7hH8MSUJpSbSDYk0k2`), model `eleven_multilingual_v2`.
- **Full Static Pre-Generation**: Static `.mp3` files generated for Wonder, Story panels, Simulation concepts & activity guidance, all **100 Practice questions**, and all **100 Hints**, plus feedback lines, using a Python-aware pronunciation normalizer (`spokenText.js`).
- **Zero Overlap**: Only one narration stream can ever run. Starting any new clip, switching phases/slides/stations/questions, clicking Hint, muting, or unmounting synchronously stops and disposes active audio and cancels queued segments.
- **On-Screen Only**: Only the currently mounted visible view narrates; skipped phases, skipped slides, or inactive stations never play audio.
