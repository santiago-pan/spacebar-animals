import { useId } from "react";
import { track } from "./analytics";
import { Strings } from "./i18n";

// Other sites by the same author, shown to parents on the start screen and in
// the parent menu (never during the game). The UTM tag lets those sites see
// how many visitors came from here.
const SITES = [
  { id: "games", url: "https://games.onepanfamily.com/", icon: "🎮", color: "#4c9aff" },
  { id: "edu", url: "https://learnwithedu.com/", icon: "🧠", color: "#e64980" },
] as const;

const withUtm = (url: string) => `${url}?utm_source=spacebar&utm_medium=referral`;

interface Props {
  s: Strings;
  variant?: "dark" | "light";
}

export function MoreSites({ s, variant = "dark" }: Props) {
  const titleId = useId();
  return (
    <section className={`More More-${variant}`} aria-labelledby={titleId}>
      <h2 id={titleId} className="More-title">
        {s.moreTitle}
      </h2>
      <ul className="More-list">
        {SITES.map((site) => (
          <li key={site.id}>
            <a
              className="More-card"
              href={withUtm(site.url)}
              target="_blank"
              rel="noopener"
              onClick={() => track("more_sites_click", { site: site.id })}
            >
              <span className="More-icon" style={{ background: site.color }} aria-hidden="true">
                {site.icon}
              </span>
              <span className="More-text">
                <strong>{s.more[site.id].name}</strong>
                <small>{s.more[site.id].desc}</small>
              </span>
              <span className="More-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
