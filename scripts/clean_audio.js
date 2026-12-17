import fs from 'node:fs';
import path from 'node:path';
import { audioMap } from '../src/utils/audioMap.js';

const AUDIO_DIR = 'public/assets/audio';

if (!fs.existsSync(AUDIO_DIR)) {
  console.log('No audio directory found; nothing to clean.');
  process.exit(0);
}

const validFiles = new Set(Object.values(audioMap).map((p) => path.basename(p)));
const files = fs.readdirSync(AUDIO_DIR).filter((f) => f.endsWith('.mp3'));

let removed = 0;
for (const file of files) {
  if (!validFiles.has(file)) {
    fs.unlinkSync(path.join(AUDIO_DIR, file));
    removed++;
  }
}

console.log(`Cleaned ${removed} orphaned audio files.`);
