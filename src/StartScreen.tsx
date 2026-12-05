import { useState } from "react";
import { track } from "./analytics";
import { shareApp, useInstallPrompt } from "./browser";
import { FEEDBACK_URL } from "./config";
import { Strings } from "./i18n";
import { MoreSites } from "./MoreSites";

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
      <div className="Start-card">
        <img className="Start-hero" src="/images/nature/24.webp" alt="" />
        <h1>{s.title}</h1>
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
