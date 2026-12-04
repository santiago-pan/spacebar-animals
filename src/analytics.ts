// Thin wrapper around the gtag snippet loaded in public/index.html.
// Silently does nothing if GA is blocked (ad blockers) or not loaded.

type GtagParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params?: GtagParams) => void;
  }
}

export function track(name: string, params?: GtagParams) {
  try {
    window.gtag?.("event", name, params);
  } catch {
    // Analytics must never break the game.
  }
}
