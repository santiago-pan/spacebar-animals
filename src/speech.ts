// Plays pre-generated clips, falling back to the browser's own voice when a
// clip is missing (parent photos, or offline before a clip was cached).
//
// iOS Safari only plays sound started from a tap or key press. unlockAudio()
// runs inside the Start click and plays silence on the one shared <audio>
// element; after that the same element may play from timers and effects too.

import { Lang, LANGS } from "./i18n";

export interface Clip {
  url?: string;
  text: string;
  lang: Lang;
}

const SILENCE =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

let player: HTMLAudioElement | null = null;
let generation = 0; // bumps on every play() so stale callbacks do nothing

function getPlayer() {
  player = player ?? new Audio();
  return player;
}

export function unlockAudio() {
  try {
    const p = getPlayer();
    p.src = SILENCE;
    p.play().catch(() => {});
    if ("speechSynthesis" in window) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    }
  } catch {
    // Audio unsupported: the game still works silently.
  }
}

export function stopAudio() {
  generation++;
  try {
    player?.pause();
    window.speechSynthesis?.cancel();
  } catch {}
}

// Plays the clips one after another; onDone runs when all have finished
// (or straight away if sound is off).
export function play(clips: Clip[], enabled: boolean, onDone?: () => void) {
  stopAudio();
  const mine = generation;
  if (!enabled || clips.length === 0) {
    onDone?.();
    return;
  }
  const queue = [...clips];
  const next = () => {
    if (mine !== generation) return;
    const clip = queue.shift();
    if (!clip) {
      onDone?.();
      return;
    }
    if (clip.url) playUrl(clip, next, mine);
    else speak(clip, next, mine);
  };
  next();
}

function playUrl(clip: Clip, next: () => void, mine: number) {
  const p = getPlayer();
  const fallback = () => mine === generation && speak(clip, next, mine);
  p.onended = () => next();
  p.onerror = fallback;
  p.src = clip.url!;
  p.play().catch((e: DOMException) => {
    if (e.name !== "AbortError") fallback();
  });
}

function speak(clip: Clip, next: () => void, mine: number) {
  if (!("speechSynthesis" in window)) {
    next();
    return;
  }
  const u = new SpeechSynthesisUtterance(clip.text);
  u.lang = LANGS.find((l) => l.code === clip.lang)?.speech ?? "en-US";
  u.rate = 0.9;
  u.onend = () => mine === generation && next();
  u.onerror = () => mine === generation && next();
  window.speechSynthesis.speak(u);
}
