import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  introNarration,
  wonderNarration,
  getStoryNarration,
  stationGuidanceNarration,
  stationConceptNarration,
  questionNarration,
  hintNarration,
  reflectNarration,
  celebrationNarration,
} from '../src/utils/narration.js';
import { STORY_PANELS } from '../src/data/storyContent.js';
import { STATIONS } from '../src/data/stationContent.js';
import { ALL_QUESTIONS } from '../src/data/questions.js';
import { audioMap } from '../src/utils/audioMap.js';
import { PHRASES } from './generate_audio.js';

const phraseSet = new Set(PHRASES.map((p) => p.text));
assert.equal(phraseSet.size, PHRASES.length, 'PHRASES contains duplicate text strings');

// Verify question bank integrity: 100 unique questions, 10 per world, unique prompts & hints
assert.equal(ALL_QUESTIONS.length, 100, `Expected 100 questions, got ${ALL_QUESTIONS.length}`);

const qIds = new Set();
const qPrompts = new Set();
const qHints = new Set();
const worldCounts = Array(10).fill(0);

for (const q of ALL_QUESTIONS) {
  assert.ok(!qIds.has(q.id), `Duplicate question ID: ${q.id}`);
  qIds.add(q.id);

  assert.ok(!qPrompts.has(q.prompt), `Duplicate question prompt: ${q.prompt}`);
  qPrompts.add(q.prompt);

  assert.ok(!qHints.has(q.hint), `Duplicate question hint: ${q.hint}`);
  qHints.add(q.hint);

  assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
  assert.equal(new Set(q.options).size, 4, `Question ${q.id} has duplicate options`);
  assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, `Invalid correctIndex on ${q.id}`);
  assert.ok(q.worldId >= 0 && q.worldId < 10, `Invalid worldId on ${q.id}`);
  worldCounts[q.worldId]++;
}

for (let w = 0; w < 10; w++) {
  assert.equal(worldCounts[w], 10, `World ${w + 1} expected 10 questions, got ${worldCounts[w]}`);
}

const allSegments = [
  ...introNarration(),
  ...wonderNarration(),
  ...STORY_PANELS.flatMap((_, i) => getStoryNarration(i)),
  ...STATIONS.flatMap((_, i) => [
    ...stationGuidanceNarration(i),
    ...stationConceptNarration(i),
  ]),
  ...ALL_QUESTIONS.flatMap((q) => [...questionNarration(q), ...hintNarration(q)]),
  ...reflectNarration(),
  ...celebrationNarration(),
];

for (const seg of allSegments) {
  assert.ok(phraseSet.has(seg.text), `Missing from PHRASES: "${seg.text}"`);
}

if (Object.keys(audioMap).length > 0) {
  for (const seg of allSegments) {
    const rel = audioMap[seg.text];
    assert.ok(rel, `Missing from audioMap.js: "${seg.text}"`);
    const full = path.resolve('public', rel);
    assert.ok(fs.existsSync(full), `Missing MP3 file on disk: ${full}`);
    assert.ok(fs.statSync(full).size > 500, `MP3 file appears corrupt/empty: ${full}`);
  }
  console.log(`Audio parity & disk check PASSED: ${allSegments.length} segments verified with .mp3 files.`);
} else {
  console.log(`Phrase structure parity PASSED: ${allSegments.length} segments (audioMap not generated yet).`);
}
