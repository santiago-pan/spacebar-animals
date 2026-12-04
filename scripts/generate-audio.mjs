// One-time generator for every spoken clip in the game.
//
// For each language it reads src/images.json and src/phrases.json and asks
// ElevenLabs to say:
//   public/audio/<lang>/<id>.mp3     the name (+ sound):  "Cow! Moo!"
//   public/audio/<lang>/q<id>.mp3    the quiz question:   "Where is the cow?"
//   public/audio/<lang>/<key>.mp3    fixed phrases:       "Yes! Great job!"
// It runs on your machine only: the API key never reaches the website, which
// just plays the saved MP3 files.
//
// Setup: put ELEVENLABS_API_KEY=... in .env.local or .env (both git-ignored).
// Do NOT use a VITE_ prefix, which would copy the key into the public bundle.
// Optional: ELEVENLABS_VOICE_ID=... to pick another voice.
//
// Usage:
//   npm run audio                  generate missing or changed clips, all languages
//   npm run audio -- es            only Spanish
//   npm run audio -- --force       regenerate everything
//   npm run audio -- es q24 24     regenerate only these clips

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(join(root, file));
  } catch {
    // File missing: try the next one, then the environment.
  }
}

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
  console.error("ELEVENLABS_API_KEY is missing. Add it to .env.local or .env.");
  process.exit(1);
}
const voiceId = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM"; // "Rachel"

// Short single words can be mistaken for another language, so Spanish uses a
// model that accepts an explicit language code.
const MODELS = {
  en: { model_id: "eleven_multilingual_v2" },
  es: { model_id: "eleven_turbo_v2_5", language_code: "es" },
};
const LANGS = Object.keys(MODELS);

const args = process.argv.slice(2);
const force = args.includes("--force");
const langs = args.filter((a) => LANGS.includes(a));
const onlyKeys = new Set(args.filter((a) => !LANGS.includes(a) && !a.startsWith("--")));

const images = JSON.parse(readFileSync(join(root, "src", "images.json"), "utf8"));
const phrases = JSON.parse(readFileSync(join(root, "src", "phrases.json"), "utf8"));

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const TEXTS = {
  en: {
    name: ({ name, sound }) => (sound ? `${cap(name)}! ${sound}` : `${cap(name)}!`),
    question: ({ name }) => `Where is the ${name}?`,
  },
  es: {
    name: ({ name, sound }) => (sound ? `¡${cap(name)}! ${sound}` : `¡${cap(name)}!`),
    question: ({ name, art }) => `¿Dónde está ${art} ${name}?`,
  },
};

function clipsFor(lang) {
  const clips = [];
  for (const image of images) {
    const words = image[lang];
    clips.push({ key: String(image.id), text: TEXTS[lang].name(words) });
    clips.push({ key: `q${image.id}`, text: TEXTS[lang].question(words) });
  }
  for (const [key, text] of Object.entries(phrases[lang])) {
    clips.push({ key, text });
  }
  return clips;
}

async function speak(lang, text) {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_64`,
    {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        ...MODELS[lang],
        voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.4 },
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

let made = 0;
let skipped = 0;
for (const lang of langs.length ? langs : LANGS) {
  const outDir = join(root, "public", "audio", lang);
  const indexPath = join(outDir, "index.json"); // clip key -> text that was spoken
  mkdirSync(outDir, { recursive: true });
  const index = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, "utf8")) : {};

  for (const { key, text } of clipsFor(lang)) {
    if (onlyKeys.size && !onlyKeys.has(key)) continue;
    const file = join(outDir, `${key}.mp3`);
    const upToDate = existsSync(file) && index[key] === text;
    if (upToDate && !force && !onlyKeys.size) {
      skipped++;
      continue;
    }
    process.stdout.write(`${lang}/${key}: ${text} ... `);
    writeFileSync(file, await speak(lang, text));
    index[key] = text;
    writeFileSync(indexPath, JSON.stringify(index, null, 2) + "\n");
    made++;
    console.log("ok");
  }
}
console.log(`Done: ${made} generated, ${skipped} already up to date.`);
