import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "./analytics";
import { InputType, BACK_KEYS, pointerInput, useGameKeys } from "./input";
import { Item, shuffled } from "./images";
import { Settings } from "./settings";
import { play } from "./speech";
import { recordSeen } from "./stats";

// Send an "images_viewed" event when the child has advanced this many times.
const VIEW_MILESTONES = [5, 10, 25, 50, 100, 200];

interface Props {
  items: Item[];
  settings: Settings;
  paused: boolean;
}

export function BrowseGame({ items, settings, paused }: Props) {
  const arrange = useCallback(
    (list: Item[]) => (settings.shuffle ? shuffled(list) : list),
    [settings.shuffle]
  );
  const [view, setViewState] = useState(() => ({ order: arrange(items), pos: 0 }));
  // The ref is updated straight away so two keys pressed in the same instant
  // both count, instead of both reading the position before React re-renders.
  const viewRef = useRef(view);
  const setView = (v: { order: Item[]; pos: number }) => {
    viewRef.current = v;
    setViewState(v);
  };

  // Start over when the parent changes categories, language, photos or order.
  const inputs = useRef({ items, arrange });
  useEffect(() => {
    if (inputs.current.items === items && inputs.current.arrange === arrange) return;
    inputs.current = { items, arrange };
    setView({ order: arrange(items), pos: 0 });
  }, [items, arrange]);

  const item = view.order[view.pos];

  // Say the name whenever the picture changes.
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  useEffect(() => {
    if (pausedRef.current || !item) return;
    play([{ url: item.nameClip, text: item.word, lang: settings.lang }], settings.sound);
    recordSeen(item.key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  // Say it again when the parent menu closes (the language may have changed).
  const wasPaused = useRef(paused);
  useEffect(() => {
    if (wasPaused.current && !paused && item) {
      play([{ url: item.nameClip, text: item.word, lang: settings.lang }], settings.sound);
    }
    wasPaused.current = paused;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  // Preload the pictures so the next one appears instantly.
  useEffect(() => {
    items.forEach((i) => {
      new Image().src = i.src;
    });
  }, [items]);

  // --- Analytics ---
  const advances = useRef(0);
  const loops = useRef(0);
  const inputsSeen = useRef(new Set<InputType>());
  const noteInput = (input: InputType) => {
    if (!inputsSeen.current.has(input)) {
      inputsSeen.current.add(input);
      track("input_type", { input });
    }
  };

  const forward = (input: InputType) => {
    noteInput(input);
    const { order, pos } = viewRef.current;
    if (pos + 1 >= order.length) {
      loops.current += 1;
      track("loop_completed", { loops: loops.current });
      setView({ order: arrange(items), pos: 0 }); // reshuffles if shuffle is on
    } else {
      setView({ order, pos: pos + 1 });
    }
    advances.current += 1;
    if (VIEW_MILESTONES.includes(advances.current)) {
      track("images_viewed", { count: advances.current });
    }
  };

  const back = () => {
    noteInput("keyboard");
    const { order, pos } = viewRef.current;
    if (pos > 0) setView({ order, pos: pos - 1 });
  };

  useGameKeys((e) => (BACK_KEYS.has(e.key) ? back() : forward("keyboard")), paused);

  const onPointerUp = (e: React.PointerEvent) => {
    if (paused || (e.pointerType === "mouse" && e.button !== 0)) return;
    forward(pointerInput(e));
  };

  if (!item) return null;
  return (
    <section className="Game" onPointerUp={onPointerUp}>
      <figure className="Picture">
        <img key={item.key} alt={item.word} src={item.src} draggable={false} />
        {settings.showWord && <figcaption className="Picture-word">{item.word}</figcaption>}
      </figure>
    </section>
  );
}
