import type React from "react";
import { useRef, useState } from "react";

const HOLD_MS = 2000;

// A faint gear in the corner. A tap does nothing; only holding it for two
// seconds opens the parent menu, which a toddler is very unlikely to do.
export function ParentButton({ label, onOpen }: { label: string; onOpen: () => void }) {
  const timer = useRef<number | undefined>(undefined);
  const [holding, setHolding] = useState(false);

  const start = (e: React.PointerEvent) => {
    e.stopPropagation();
    setHolding(true);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      onOpen();
    }, HOLD_MS);
  };

  const cancel = (e: React.PointerEvent) => {
    e.stopPropagation();
    window.clearTimeout(timer.current);
    setHolding(false);
  };

  return (
    <button
      className={`Parent-button${holding ? " holding" : ""}`}
      aria-label={label}
      title={label}
      tabIndex={-1}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span aria-hidden="true">⚙</span>
    </button>
  );
}
