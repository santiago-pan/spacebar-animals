import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "./analytics";
import { useGameKeys } from "./input";
import { builtInItem, IMAGES, Item, phrase, PhraseKey, shuffled } from "./images";
import { Settings } from "./settings";
import { Clip, play } from "./speech";
import { recordAnswer } from "./stats";

const PRAISE: PhraseKey[] = ["yes1", "yes2", "yes3"];

interface Round {
  id: number;
  target: Item;
  choices: Item[];
}

// Groups items by their word so the three choices never share a name
// (there are three different cats, for example).
function byWord(items: Item[]) {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const w = item.word.toLowerCase();
    groups.set(w, [...(groups.get(w) ?? []), item]);
  }
  return groups;
}

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function makeRound(groups: Map<string, Item[]>, prev: Round | null): Round {
  const words = [...groups.keys()];
  const prevWord = prev?.target.word.toLowerCase();
  const target = pick(words.filter((w) => w !== prevWord));
  const others = shuffled(words.filter((w) => w !== target)).slice(0, 2);
  const targetItem = pick(groups.get(target)!);
  return {
    id: (prev?.id ?? 0) + 1,
    target: targetItem,
    choices: shuffled([targetItem, ...others.map((w) => pick(groups.get(w)!))]),
  };
}

interface Props {
  items: Item[];
  settings: Settings;
  paused: boolean;
}

export function QuizGame({ items, settings, paused }: Props) {
  const { lang, sound } = settings;

  // Needs three different words; with fewer (e.g. only two photos) use everything.
  const groups = useMemo(() => {
    const g = byWord(items);
    return g.size >= 3 ? g : byWord(IMAGES.map((i) => builtInItem(i, lang)));
  }, [items, lang]);

  const [round, setRound] = useState(() => makeRound(groups, null));
  const [found, setFound] = useState(false);
  const [wrong, setWrong] = useState<{ key: string; n: number } | null>(null);
  const roundRef = useRef(round);
  roundRef.current = round;

  const firstGroups = useRef(groups);
  useEffect(() => {
    if (firstGroups.current === groups) return;
    firstGroups.current = groups;
    setRound((r) => makeRound(groups, r));
  }, [groups]);

  const questionClip = useCallback(
    (item: Item): Clip => ({ url: item.questionClip, text: item.question, lang }),
    [lang]
  );

  // Ask the question at the start of every round.
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  useEffect(() => {
    setFound(false);
    setWrong(null);
    if (!pausedRef.current) play([questionClip(round.target)], sound);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.id]);

  const foundRef = useRef(found);
  foundRef.current = found;

  // Ask again when the parent menu closes.
  const wasPaused = useRef(paused);
  useEffect(() => {
    if (wasPaused.current && !paused && !foundRef.current) {
      play([questionClip(roundRef.current.target)], sound);
    }
    wasPaused.current = paused;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const answer = (choice: Item) => {
    if (paused || foundRef.current) return;
    const { target } = roundRef.current;
    const correct = choice.key === target.key;
    recordAnswer(target.key, correct);
    track("quiz_answer", { correct });

    if (correct) {
      setFound(true);
      foundRef.current = true;
      const next = () => setRound((r) => makeRound(groups, r));
      play(
        [{ url: target.nameClip, text: target.word, lang }, phrase(lang, pick(PRAISE))],
        sound,
        () => window.setTimeout(next, sound ? 400 : 1500)
      );
    } else {
      setWrong((w) => ({ key: choice.key, n: (w?.n ?? 0) + 1 }));
      play([phrase(lang, "again"), questionClip(target)], sound);
    }
  };

  const repeat = () => !paused && !foundRef.current && play([questionClip(roundRef.current.target)], sound);

  // Keys 1, 2, 3 pick a picture; any other key repeats the question.
  useGameKeys((e) => {
    const n = Number(e.key);
    const choice = roundRef.current.choices[n - 1];
    if (choice) answer(choice);
    else repeat();
  }, paused);

  return (
    <section className="Game Quiz">
      <h2 className="Quiz-question" onPointerUp={repeat}>
        {settings.showWord ? round.target.question : "🔊"}
      </h2>
      <div className="Quiz-choices">
        {round.choices.map((c) => {
          const state =
            found && c.key === round.target.key
              ? "found"
              : found
              ? "faded"
              : wrong?.key === c.key
              ? `wrong wrong-${wrong.n % 2}`
              : "";
          return (
            <button
              key={`${round.id}-${c.key}`}
              className={`Quiz-choice ${state}`}
              onPointerUp={(e) => {
                if (e.pointerType !== "mouse" || e.button === 0) answer(c);
              }}
              tabIndex={-1}
            >
              <img alt="" src={c.src} draggable={false} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
