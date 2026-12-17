/* =========================================================================
   STRICT NON-OVERLAPPING AUDIO ENGINE (ElevenLabs Static Assets + Web Audio SFX)
   - Only one narration stream can ever run at any time.
   - All active Audio instances are tracked and stopped synchronously on skip/mute/unmount.
   - Zero browser speechSynthesis fallback (ensures consistent Alice voice only).
   ========================================================================= */
import { audioMap } from './audioMap.js';

// Cancel any leftover browser speech synthesis just in case
if (typeof window !== 'undefined' && window.speechSynthesis) {
  try {
    window.speechSynthesis.cancel();
  } catch (e) {}
}

let queueEpoch = 0;
let activeQueueId = 0;
const activeAudioElements = new Set();

export const assetUrl = (p) => {
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  return `${base}${String(p).replace(/^\//, '')}`;
};

export const say = (text) => ({ text, style: 'statement' });
export const ask = (text) => ({ text, style: 'question' });
export const cheer = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct = (text) => ({ text, style: 'instruction' });

/**
 * Immediately stops ALL active or pending narration audio.
 * Safe to call synchronously on every phase skip, slide switch, hint click, or unmount.
 */
export function stopNarration() {
  queueEpoch += 1;
  activeQueueId = 0;

  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }

  for (const audio of Array.from(activeAudioElements)) {
    try {
      const stopResolve = audio._stopResolve;
      audio.onended = null;
      audio.onerror = null;
      audio._stopResolve = null;
      audio.pause();
      audio.currentTime = 0;
      if (typeof audio.removeAttribute === 'function') audio.removeAttribute('src');
      if (typeof audio.load === 'function') audio.load();
      if (stopResolve) stopResolve();
    } catch (e) {}
    activeAudioElements.delete(audio);
  }
}

let audioCtx = null;
function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio() {
  getAudioContext();
}

export function playSFX(type = 'click', enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.055);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === 'correct') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.075);
        gain.gain.setValueAtTime(0.11, now + i * 0.075);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.075);
        osc.stop(now + i * 0.075 + 0.24);
      });
    } else if (type === 'wrong') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(165, now + 0.17);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'run') {
      [440, 587.33].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0.07, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.13);
      });
    }
  } catch (e) {}
}

export const playClick = (enabled = true) => playSFX('click', enabled);
export const playChime = (enabled = true) => playSFX('correct', enabled);
export const playBuzz = (enabled = true) => playSFX('wrong', enabled);

export function getAudioUrl(text) {
  if (!text || typeof text !== 'string') return null;
  if (audioMap && audioMap[text]) {
    return assetUrl(audioMap[text]);
  }
  return null;
}

function playAudioClip(url, myId) {
  return new Promise((resolve) => {
    if (activeQueueId !== myId) {
      resolve();
      return;
    }

    const audio = new Audio(url);
    activeAudioElements.add(audio);

    const cleanup = () => {
      audio.onended = null;
      audio.onerror = null;
      audio._stopResolve = null;
      activeAudioElements.delete(audio);
      resolve();
    };

    audio._stopResolve = cleanup;
    audio.onended = cleanup;
    audio.onerror = cleanup;

    const playResult = audio.play();
    if (playResult && typeof playResult.catch === 'function') {
      playResult.catch(() => {
        cleanup();
      });
    }
  });
}

/**
 * Plays an array of narration segments sequentially.
 * Guarantees zero overlap: stops everything first, checks queue ID before & after every async step.
 */
export async function narrate(segments, enabled = true) {
  stopNarration();
  if (!enabled || !segments) return;

  const segList = Array.isArray(segments) ? segments : [segments];
  if (segList.length === 0) return;

  const myId = ++queueEpoch;
  activeQueueId = myId;

  for (let i = 0; i < segList.length; i++) {
    if (activeQueueId !== myId) break;
    const seg = segList[i];
    if (!seg || !seg.text) continue;

    const url = getAudioUrl(seg.text);
    if (activeQueueId !== myId) break;

    if (url) {
      await playAudioClip(url, myId);
    }
  }
}
