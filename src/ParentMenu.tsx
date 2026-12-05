import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "./analytics";
import { shareApp } from "./browser";
import { FEEDBACK_URL } from "./config";
import { Lang, LANGS, Strings } from "./i18n";
import { builtInItem, Category, IMAGES } from "./images";
import { PhotoWithUrl } from "./photos";
import { Mode, Settings } from "./settings";
import { MoreSites } from "./MoreSites";
import { loadStats, resetStats } from "./stats";

interface Props {
  s: Strings;
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  photos: PhotoWithUrl[];
  addPhoto: (name: string, file: File) => Promise<void>;
  removePhoto: (id: string) => Promise<void>;
  onClose: () => void;
  onLeave?: () => void;
}

export function ParentMenu(props: Props) {
  const { s, settings, update, onClose, onLeave } = props;

  const toggleCategory = (c: Category) => {
    const has = settings.categories.includes(c);
    update({ categories: has ? settings.categories.filter((x) => x !== c) : [...settings.categories, c] });
  };

  const categories: [Category, string][] = [
    ["animal", s.catAnimal],
    ["fruit", s.catFruit],
    ["other", s.catOther],
    ["mine", `${s.catMine} (${props.photos.length})`],
  ];

  return (
    <div className="Menu" role="dialog" aria-modal="true" aria-label={s.menuTitle}>
      <div className="Menu-card">
        <header className="Menu-header">
          <h2>{s.menuTitle}</h2>
          <button className="Primary-button" onClick={onClose}>
            {s.done}
          </button>
        </header>

        <fieldset>
          <legend>{s.game}</legend>
          {(
            [
              ["browse", s.modeBrowse, s.modeBrowseHint],
              ["quiz", s.modeQuiz, s.modeQuizHint],
            ] as [Mode, string, string][]
          ).map(([mode, label, hint]) => (
            <label key={mode} className="Choice">
              <input
                type="radio"
                name="mode"
                checked={settings.mode === mode}
                onChange={() => update({ mode })}
              />
              <span>
                <strong>{label}</strong> <small>{hint}</small>
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>{s.language}</legend>
          <div className="Segmented">
            {LANGS.map((l) => (
              <button
                key={l.code}
                className={settings.lang === l.code ? "active" : ""}
                onClick={() => update({ lang: l.code })}
              >
                {l.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{s.categories}</legend>
          {categories.map(([c, label]) => (
            <label key={c} className="Choice">
              <input
                type="checkbox"
                checked={settings.categories.includes(c)}
                onChange={() => toggleCategory(c)}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>{s.options}</legend>
          {(
            [
              ["shuffle", s.shuffle],
              ["sound", s.sound],
              ["showWord", s.showWord],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="Choice">
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={() => update({ [key]: !settings[key] })}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        <PhotoSection {...props} />
        <ProgressSection s={s} lang={settings.lang} photos={props.photos} />
        <MoreSites s={s} variant="light" />

        <footer className="Menu-footer">
          <ShareButton s={s} />
          {FEEDBACK_URL && (
            <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" onClick={() => track("feedback_click")}>
              {s.feedback}
            </a>
          )}
          {onLeave && (
            <button className="Link-button" onClick={onLeave}>
              {s.leave}
            </button>
          )}
          <a href="https://openmoji.org/" target="_blank" rel="noopener noreferrer">
            {s.credits}
          </a>
        </footer>
      </div>
    </div>
  );
}

function PhotoSection({ s, photos, addPhoto, removePhoto }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const reset = () => {
    setFile(null);
    setName("");
    if (fileInput.current) fileInput.current.value = "";
  };

  const save = async () => {
    if (!file || !name.trim()) return;
    setBusy(true);
    try {
      await addPhoto(name, file);
      track("photo_added");
      reset();
    } finally {
      setBusy(false);
    }
  };

  return (
    <fieldset>
      <legend>{s.myPhotos}</legend>
      <p className="Hint">{s.photosHint}</p>
      {photos.length === 0 && <p className="Hint">{s.noPhotos}</p>}
      <ul className="Photos">
        {photos.map((p) => (
          <li key={p.id}>
            <img src={p.url} alt="" />
            <span>{p.name}</span>
            <button className="Link-button" onClick={() => removePhoto(p.id)}>
              {s.remove}
            </button>
          </li>
        ))}
      </ul>
      <div className="Photo-form">
        <label className="Secondary-button">
          {s.addPhoto}
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        {file && (
          <div className="Photo-new">
            <img src={preview} alt="" />
            <input
              type="text"
              value={name}
              placeholder={s.photoName}
              aria-label={s.photoName}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && save()}
              autoFocus
            />
            <button className="Primary-button" disabled={!name.trim() || busy} onClick={save}>
              {s.save}
            </button>
            <button className="Link-button" onClick={reset}>
              {s.cancel}
            </button>
          </div>
        )}
      </div>
    </fieldset>
  );
}

function ProgressSection({ s, lang, photos }: { s: Strings; lang: Lang; photos: PhotoWithUrl[] }) {
  const [stats, setStats] = useState(loadStats);

  const wordFor = (key: string) => {
    if (key.startsWith("p:")) return photos.find((p) => `p:${p.id}` === key)?.name;
    const info = IMAGES.find((i) => String(i.id) === key);
    return info && builtInItem(info, lang).word;
  };

  const seen = IMAGES.filter((i) => stats.seen[String(i.id)]).length;
  const answers = Object.values(stats.quiz);
  const right = answers.reduce((n, [r]) => n + r, 0);
  const total = answers.reduce((n, [r, w]) => n + r + w, 0);
  const practice = Object.entries(stats.quiz)
    .filter(([, [r, w]]) => w > r)
    .sort(([, [r1, w1]], [, [r2, w2]]) => w2 - r2 - (w1 - r1))
    .map(([key]) => wordFor(key))
    .filter(Boolean)
    .filter((w, i, all) => all.indexOf(w) === i)
    .slice(0, 6);

  const reset = () => {
    if (window.confirm(s.confirmReset)) {
      resetStats();
      setStats(loadStats());
    }
  };

  return (
    <fieldset>
      <legend>{s.progress}</legend>
      <p>{s.seenOf(seen, IMAGES.length)}</p>
      <progress max={IMAGES.length} value={seen} />
      <p>{s.quizScore(right, total)}</p>
      {practice.length > 0 && (
        <p>
          {s.practice} <strong>{practice.join(", ")}</strong>
        </p>
      )}
      <button className="Link-button" onClick={reset}>
        {s.reset}
      </button>
    </fieldset>
  );
}

function ShareButton({ s }: { s: Strings }) {
  const [note, setNote] = useState("");
  const share = async () => {
    if ((await shareApp(s.title, s.tagline)) === "copied") {
      setNote(s.linkCopied);
      window.setTimeout(() => setNote(""), 2500);
    }
  };
  return (
    <button className="Link-button" onClick={share}>
      {note || s.share}
    </button>
  );
}
