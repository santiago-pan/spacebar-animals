// Progress kept on this device only (localStorage), shown in the parent menu.

export interface Stats {
  seen: Record<string, number>; // item key -> times shown
  quiz: Record<string, [right: number, wrong: number]>;
}

const KEY = "spacebar.stats";

export function loadStats(): Stats {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return { seen: s.seen ?? {}, quiz: s.quiz ?? {} };
  } catch {
    return { seen: {}, quiz: {} };
  }
}

function save(stats: Stats) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {}
}

export function recordSeen(key: string) {
  const s = loadStats();
  s.seen[key] = (s.seen[key] ?? 0) + 1;
  save(s);
}

export function recordAnswer(key: string, correct: boolean) {
  const s = loadStats();
  const [right, wrong] = s.quiz[key] ?? [0, 0];
  s.quiz[key] = correct ? [right + 1, wrong] : [right, wrong + 1];
  save(s);
}

export function resetStats() {
  save({ seen: {}, quiz: {} });
}
