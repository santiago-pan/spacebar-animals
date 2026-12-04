// Small wrappers around browser features: full screen, sharing, installing.

import { useEffect, useState } from "react";
import { track } from "./analytics";

// --- Full screen -----------------------------------------------------------

interface KeyboardLock {
  lock?: (keys?: string[]) => Promise<void>;
}

// Must be called from a click. In Chrome and Edge the keyboard lock also means
// Escape has to be *held* to leave full screen, so key-mashing can't exit.
export async function enterFullscreen() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
      track("fullscreen");
    }
    await (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard?.lock?.();
  } catch {
    // Not supported (e.g. iPhone Safari): the game still works.
  }
}

export async function exitFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch {}
}

// --- Sharing ---------------------------------------------------------------

export async function shareApp(title: string, text: string): Promise<"shared" | "copied" | "failed"> {
  const url = window.location.origin + "/";
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url });
      track("share", { method: "native" });
      return "shared";
    }
    await navigator.clipboard.writeText(url);
    track("share", { method: "copy" });
    return "copied";
  } catch {
    return "failed"; // includes the user closing the share sheet
  }
}

// --- Install (Chrome, Edge, Android) ---------------------------------------

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferred = e as InstallPromptEvent;
  listeners.forEach((l) => l());
});

export function useInstallPrompt() {
  const [available, setAvailable] = useState(!!deferred);
  useEffect(() => {
    const l = () => setAvailable(!!deferred);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    track("install", { outcome });
    deferred = null;
    setAvailable(false);
  };

  return available ? install : null;
}
