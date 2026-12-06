import { useState } from "react";
import { track } from "./analytics";
import { shareApp, useInstallPrompt } from "./browser";
import { FEEDBACK_URL } from "./config";
import { Strings } from "./i18n";
import { MoreSites } from "./MoreSites";

// Elephant, duck, cow, lion, banana.
const PARADE = [62, 88, 24, 83, 6];

interface Props {
  s: Strings;
  onStart: () => void;
  onOpenSettings: () => void;
}

export function StartScreen({ s, onStart, onOpenSettings }: Props) {
  const install = useInstallPrompt();
  const [shareNote, setShareNote] = useState("");

  const share = async () => {
    if ((await shareApp(s.title, s.tagline)) === "copied") {
      setShareNote(s.linkCopied);
      window.setTimeout(() => setShareNote(""), 2500);
    }
  };

  return (
    <main className="Start">
      <a
        className="Round-button"
        href="https://games.onepanfamily.com/?utm_source=spacebar&utm_medium=referral"
        aria-label={s.homeLabel}
        title={s.homeLabel}
        onClick={() => track("more_sites_click", { site: "games_home_button" })}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
      <div className="Start-card">
        <div className="Parade" aria-hidden="true">
          {PARADE.map((id) => (
            <img key={id} className={id === 24 ? "big" : undefined} src={`/images/nature/${id}.webp`} alt="" />
          ))}
        </div>
        <h1>{s.title}</h1>
        <div className="Pills">
          {s.pills.map((p, i) => (
            <span key={p} className="Pill">
              {i === 0 && <span className="dot" />}
              {p}
            </span>
          ))}
        </div>
        <p className="Start-tagline">{s.tagline}</p>
        <button className="Start-button" onClick={onStart} autoFocus>
          {s.start}
        </button>
        <div className="Start-actions">
          <button className="Link-button" onClick={onOpenSettings}>
            {s.parentSettings}
          </button>
          {install && (
            <button className="Link-button" onClick={install}>
              {s.install}
            </button>
          )}
          <button className="Link-button" onClick={share}>
            {shareNote || s.share}
          </button>
        </div>
      </div>
      <MoreSites s={s} />
      <footer className="Start-footer">
        {FEEDBACK_URL && (
          <a
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("feedback_click")}
          >
            {s.feedback}
          </a>
        )}
        <a href="https://openmoji.org/" target="_blank" rel="noopener noreferrer">
          {s.credits}
        </a>
      </footer>
    </main>
  );
}
