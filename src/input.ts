// Shared keyboard rules for the games. Toddlers mash everything, so almost
// every key counts; modifier keys and shortcuts are left alone.

import type React from "react";
import { useEffect, useRef } from "react";

const IGNORED = new Set([
  "Shift", "Control", "Alt", "AltGraph", "Meta", "OS", "Super", "Hyper", "Fn", "FnLock",
  "CapsLock", "NumLock", "ScrollLock", "Tab", "Escape", "ContextMenu", "Dead",
  "Unidentified", "Process", "",
]);

export const BACK_KEYS = new Set(["ArrowLeft", "ArrowUp", "Backspace"]);

function counts(e: KeyboardEvent) {
  return !IGNORED.has(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey;
}

// Calls onKey on key release for every key that counts, unless paused.
// Also stops those keys' default actions (page scroll, Backspace navigation,
// Firefox quick-find, pressing a focused button).
export function useGameKeys(onKey: (e: KeyboardEvent) => void, paused: boolean) {
  const handler = useRef(onKey);
  handler.current = onKey;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (!pausedRef.current && counts(e)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      if (!pausedRef.current && counts(e)) handler.current(e);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);
}

export type InputType = "keyboard" | "touch" | "mouse";

export function pointerInput(e: React.PointerEvent): InputType {
  return e.pointerType === "mouse" ? "mouse" : "touch";
}
