import images from "./images.json";
import phrases from "./phrases.json";
import { Lang } from "./i18n";

export type Category = "animal" | "fruit" | "other" | "mine";

interface Words {
  name: string;
  sound?: string;
  art?: string; // Spanish article: "el" / "la"
}

interface ImageInfo {
  id: number;
  category: Exclude<Category, "mine">;
  en: Words;
  es: Words;
}

export const IMAGES = images as ImageInfo[];

// One thing the game can show: a built-in drawing or one of the parent's photos.
export interface Item {
  key: string; // "24" for built-ins, "p:<id>" for photos
  src: string;
  word: string; // shown under the picture
  question: string; // shown in Find it!, e.g. "Where is the cow?"
  nameClip?: string; // pre-generated audio; missing for photos
  questionClip?: string;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function builtInItem(info: ImageInfo, lang: Lang): Item {
  const w = info[lang];
  return {
    key: String(info.id),
    src: `/images/nature/${info.id}.webp`,
    word: cap(w.name),
    question: lang === "es" ? `¿Dónde está ${w.art} ${w.name}?` : `Where is the ${w.name}?`,
    nameClip: `/audio/${lang}/${info.id}.mp3`,
    questionClip: `/audio/${lang}/q${info.id}.mp3`,
  };
}

export function photoItem(id: string, name: string, src: string, lang: Lang): Item {
  // Photo names are usually people or pets ("Grandma"), so no article.
  return {
    key: `p:${id}`,
    src,
    word: name,
    question: lang === "es" ? `¿Dónde está ${name}?` : `Where is ${name}?`,
  };
}

export type PhraseKey = keyof (typeof phrases)["en"];

export function phrase(lang: Lang, key: PhraseKey) {
  return { url: `/audio/${lang}/${key}.mp3`, text: phrases[lang][key], lang };
}

export function shuffled<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
