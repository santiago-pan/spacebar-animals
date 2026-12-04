import { useCallback, useState } from "react";
import { track } from "./analytics";
import { defaultLang, Lang } from "./i18n";
import { Category } from "./images";

export type Mode = "browse" | "quiz";

export interface Settings {
  lang: Lang;
  mode: Mode;
  categories: Category[];
  shuffle: boolean;
  sound: boolean;
  showWord: boolean;
}

const KEY = "spacebar.settings";

function defaults(): Settings {
  return {
    lang: defaultLang(),
    mode: "browse",
    categories: ["animal", "fruit", "other", "mine"],
    shuffle: false,
    sound: true,
    showWord: true,
  };
}

function load(): Settings {
  try {
    return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return defaults();
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    for (const [setting, value] of Object.entries(patch)) {
      track("settings_change", {
        setting,
        value: Array.isArray(value) ? value.join(",") : String(value),
      });
    }
  }, []);

  return [settings, update] as const;
}
