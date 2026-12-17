import assert from 'node:assert/strict';
import { toSpokenText } from '../src/utils/spokenText.js';
import { calcStars, calcXP, getCoderRank } from '../src/utils/scoring.js';
import { checkNewBadges } from '../src/utils/badgeEngine.js';
import { audioMap } from '../src/utils/audioMap.js';
import { narrate, stopNarration } from '../src/utils/audio.js';

// 1. Pronunciation tests
assert.equal(
  toSpokenText('Why does Leo\'s print("Hi") work?'),
  "Why does Leo's print open parenthesis quote Hi quote close parenthesis work?"
);
assert.equal(
  toSpokenText("What does It's coding time! show?"),
  "What does It's coding time! show?"
);
assert.ok(toSpokenText('print("A", "B", sep="-")').includes('sep equals quote hyphen quote'));
assert.ok(toSpokenText('print("Hi\\nBye")').includes('backslash n'));
assert.ok(toSpokenText('print(f"Hi {name}!")').includes('f-string quote Hi curly braces name! quote'));
assert.ok(toSpokenText('Causes a TypeError').includes('Type Error'));
assert.ok(!toSpokenText("user's typing").includes('single quote'));
assert.ok(!toSpokenText('Decimal numbers (floats)').includes('open parenthesis'));

// 2. Scoring tests
assert.equal(calcStars(3), 0);
assert.equal(calcStars(4), 1);
assert.equal(calcStars(6), 2);
assert.equal(calcStars(8), 3);
assert.equal(calcXP(1, false, 0), 15);
assert.equal(calcXP(2, true, 0), 5);
assert.equal(getCoderRank(1200), 'Grand Python Architect 👑');

// 3. Badge tests
const unlocked = checkNewBadges({
  badges: [],
  wonderVote: 'str_crash',
  phaseComplete: { story: true, simulate: true },
  worldScores: [8, null, null, null, 6, null, null, null, 5, null],
  maxStreak: 5,
});
assert.ok(unlocked.includes('wonder_spark'));
assert.ok(unlocked.includes('story_scholar'));
assert.ok(unlocked.includes('lab_scientist'));
assert.ok(unlocked.includes('first_world'));
assert.ok(unlocked.includes('streak_5'));
assert.ok(unlocked.includes('type_master'));
assert.ok(unlocked.includes('bug_hunter'));
assert.ok(!unlocked.includes('io_champion'));

// 4. Anti-overlap & skip-cancellation audio engine tests (using mocked HTML5 Audio)
const createdAudios = [];
class MockAudio {
  constructor(src) {
    this.src = src;
    this.currentTime = 0;
    this.paused = true;
    this.playing = false;
    this.onended = null;
    this.onerror = null;
    createdAudios.push(this);
  }
  play() {
    this.paused = false;
    this.playing = true;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
    this.playing = false;
  }
  removeAttribute() {
    this.src = '';
  }
  load() {}
  end() {
    this.playing = false;
    this.paused = true;
    this.onended?.();
  }
}

globalThis.Audio = MockAudio;
audioMap['__test_a__'] = 'assets/audio/a.mp3';
audioMap['__test_b__'] = 'assets/audio/b.mp3';
audioMap['__test_c__'] = 'assets/audio/c.mp3';

try {
  // Test A: starting a second narration cancels the first without playing queued segment B
  const p1 = narrate([{ text: '__test_a__' }, { text: '__test_b__' }], true);
  await Promise.resolve();
  assert.equal(createdAudios.filter((a) => a.playing).length, 1);
  assert.ok(createdAudios[0].src.includes('a.mp3'));

  const p2 = narrate([{ text: '__test_c__' }], true);
  await Promise.resolve();
  // First audio must be paused immediately, only C should be playing
  assert.equal(createdAudios[0].playing, false);
  const playingNow = createdAudios.filter((a) => a.playing);
  assert.equal(playingNow.length, 1);
  assert.ok(playingNow[0].src.includes('c.mp3'));

  // Finish C and wait for both narrate loops to resolve; B must NEVER have been created
  playingNow[0].end();
  await Promise.all([p1, p2]);
  assert.equal(createdAudios.some((a) => a.src.includes('b.mp3')), false);

  // Test B: stopNarration() stops active audio and disabled narrate() plays nothing
  const p3 = narrate([{ text: '__test_a__' }], true);
  await Promise.resolve();
  assert.equal(createdAudios.filter((a) => a.playing).length, 1);
  stopNarration();
  assert.equal(createdAudios.filter((a) => a.playing).length, 0);
  await p3;

  const countBeforeMuted = createdAudios.length;
  await narrate([{ text: '__test_a__' }], false);
  assert.equal(createdAudios.length, countBeforeMuted);
} finally {
  delete audioMap['__test_a__'];
  delete audioMap['__test_b__'];
  delete audioMap['__test_c__'];
}

console.log('Unit + Anti-Overlap Audio tests PASSED!');
