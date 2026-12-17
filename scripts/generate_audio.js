import fs from 'node:fs';
import path from 'node:path';
import { toSpokenText } from '../src/utils/spokenText.js';
import { VOICE_ID, MODEL_ID, VOICE_SETTINGS } from '../src/utils/voiceConfig.js';
import { STORY_PANELS } from '../src/data/storyContent.js';
import { STATIONS } from '../src/data/stationContent.js';
import { ALL_QUESTIONS } from '../src/data/questions.js';
import { audioMap as existingAudioMap } from '../src/utils/audioMap.js';

function loadEnvLocal() {
  const envPath = path.resolve('.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim();
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

export const PHRASES = [
  // Intro
  {
    category: 'intro',
    text: 'Welcome to Input and Output Explorers! Discover how Python listens with input() and talks back with print()!',
    style: 'statement',
  },

  // Wonder
  {
    category: 'wonder',
    text: 'Leo built SnackBot for the Science Fair, but his program calls every visitor Alex! Even stranger, when Maya types 5 into input() and Leo runs coins + 2, Python crashes!',
    style: 'thinking',
  },
  {
    category: 'wonder',
    text: 'Why does typing 5 into input() crash when you add 2? Pick a prediction below!',
    style: 'question',
  },

  // Story panels (7 slides)
  ...STORY_PANELS.flatMap((panel, pIdx) =>
    panel.paragraphs.map((p, idx) => ({
      category: `story_${pIdx + 1}`,
      text: p,
      style: idx === panel.paragraphs.length - 1 ? 'emphasis' : 'statement',
    }))
  ),

  // Simulation stations: primary guidance + concept paragraphs + instruction
  ...STATIONS.flatMap((st, sIdx) => [
    {
      category: `sim_s${sIdx + 1}_guidance`,
      text: st.guidance,
      style: 'instruction',
    },
    ...st.concept.paragraphs.map((p, i) => ({
      category: `sim_s${sIdx + 1}_concept`,
      text: p,
      style: i === st.concept.paragraphs.length - 1 ? 'emphasis' : 'statement',
    })),
    {
      category: `sim_s${sIdx + 1}_inst`,
      text: st.concept.instruction,
      style: 'instruction',
    },
  ]),

  // All 100 Practice Questions (10 worlds x 10 unique questions)
  ...ALL_QUESTIONS.map((q) => ({
    category: `${q.id}_q`,
    text: q.prompt,
    style: 'question',
  })),

  // All 100 Practice Hints (10 worlds x 10 unique hints)
  ...ALL_QUESTIONS.map((q) => ({
    category: `${q.id}_hint`,
    text: q.hint,
    style: 'thinking',
  })),

  // Reflect & Celebration
  {
    category: 'reflect',
    text: 'Awesome work completing Input and Output Explorers! Write in your own words how print() and input() work together, and why int() matters for math.',
    style: 'thinking',
  },
  {
    category: 'celebrate',
    text: 'Congratulations! You mastered Python user input and output!',
    style: 'celebration',
  },
];

const OUT_DIR = 'public/assets/audio';

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .slice(0, 48)
    .replace(/_+$/, '');

async function generateOne(apiKey, spoken, style) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: spoken,
      model_id: MODEL_ID,
      voice_settings: VOICE_SETTINGS[style] || VOICE_SETTINGS.statement,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const err = new Error(`ElevenLabs ${res.status}: ${body}`);
    err.status = res.status;
    throw err;
  }
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  loadEnvLocal();

  const dryRun = process.argv.includes('--dry-run');
  if (dryRun) {
    let totalChars = 0;
    for (const [i, item] of PHRASES.entries()) {
      const spoken = toSpokenText(item.text);
      totalChars += spoken.length;
      if (process.argv.includes('--print-all')) {
        console.log(`[${i}] (${item.category}) ${item.text}\n   -> ${spoken}`);
      }
    }
    console.log(`Dry run OK: ${PHRASES.length} phrases, ${totalChars} total spoken characters.`);
    return;
  }

  const API_KEY = (process.env.ELEVENLABS_API_KEY || process.env.VITE_ELEVENLABS_API_KEY || '').trim();
  if (!API_KEY) {
    console.error('Missing ELEVENLABS_API_KEY in .env.local or environment.');
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const map = {};
  let created = 0;
  let reused = 0;

  for (let i = 0; i < PHRASES.length; i++) {
    const { category, text, style } = PHRASES[i];

    // Reuse previously generated MP3 when exact phrase text matches existing audioMap entry
    const prevRel = existingAudioMap?.[text];
    const prevFull = prevRel ? path.resolve('public', prevRel) : null;
    if (prevFull && fs.existsSync(prevFull) && fs.statSync(prevFull).size > 500) {
      map[text] = prevRel;
      reused++;
    } else {
      const file = `${category}_${slug(text)}_${i}.mp3`;
      const out = path.join(OUT_DIR, file);
      const spoken = toSpokenText(text);
      const existsValid = fs.existsSync(out) && fs.statSync(out).size > 500;

      if (!existsValid) {
        let attempt = 0;
        while (attempt < 3) {
          try {
            const buf = await generateOne(API_KEY, spoken, style);
            fs.writeFileSync(out, buf);
            created++;
            break;
          } catch (err) {
            attempt++;
            if (err.status === 429 && attempt < 3) {
              await new Promise((r) => setTimeout(r, 2000 * attempt));
              continue;
            }
            throw err;
          }
        }
        await new Promise((r) => setTimeout(r, 250));
      } else {
        reused++;
      }

      map[text] = `assets/audio/${file}`;
    }

    if ((i + 1) % 25 === 0 || i === PHRASES.length - 1) {
      console.log(`Progress: ${i + 1}/${PHRASES.length} (created: ${created}, reused: ${reused})`);
    }
  }

  fs.writeFileSync(
    'src/utils/audioMap.js',
    `// AUTO-GENERATED by scripts/generate_audio.js — do not edit manually\nexport const audioMap = ${JSON.stringify(map, null, 2)};\n`
  );
  console.log(`Done! Wrote src/utils/audioMap.js with ${Object.keys(map).length} entries.`);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('generate_audio.js')) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
