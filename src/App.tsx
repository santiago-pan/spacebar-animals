import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { track } from "./analytics";
import { BrowseGame } from "./BrowseGame";
import { enterFullscreen, exitFullscreen } from "./browser";
import { UI } from "./i18n";
import { builtInItem, IMAGES, photoItem } from "./images";
import { ParentButton } from "./ParentButton";
import { ParentMenu } from "./ParentMenu";
import { usePhotos } from "./photos";
import { QuizGame } from "./QuizGame";
import { useSettings } from "./settings";
import { stopAudio, unlockAudio } from "./speech";
import { StartScreen } from "./StartScreen";

function App() {
  const [settings, update] = useSettings();
  const { photos, add, remove } = usePhotos();
  const [playing, setPlaying] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const s = UI[settings.lang];

  useEffect(() => {
    document.documentElement.lang = settings.lang;
  }, [settings.lang]);

  // The page text for parents (in index.html) is hidden during a game, so a
  // child can't scroll to it.
  useEffect(() => {
    document.body.classList.toggle("playing", playing);
  }, [playing]);

  // What the game shows: the chosen categories, plus the parent's photos.
  const items = useMemo(() => {
    const { lang, categories } = settings;
    const builtIns = IMAGES.filter((i) => categories.includes(i.category)).map((i) =>
      builtInItem(i, lang)
    );
    const mine = categories.includes("mine")
      ? photos.map((p) => photoItem(p.id, p.name, p.url, lang))
      : [];
    const all = [...builtIns, ...mine];
    return all.length ? all : IMAGES.map((i) => builtInItem(i, lang));
  }, [settings, photos]);

  const start = () => {
    unlockAudio(); // must happen inside this click for iPhone/iPad
    enterFullscreen();
    track("game_start", { mode: settings.mode, lang: settings.lang });
    setPlaying(true);
  };

  const openMenu = () => {
    stopAudio();
    setMenuOpen(true);
  };

  const leave = () => {
    stopAudio();
    exitFullscreen();
    setMenuOpen(false);
    setPlaying(false);
  };

  const Game = settings.mode === "quiz" ? QuizGame : BrowseGame;

  return (
    <div className="App">
      {playing ? (
        <>
          <Game key={settings.mode} items={items} settings={settings} paused={menuOpen} />
          <ParentButton label={s.holdForSettings} onOpen={openMenu} />
        </>
      ) : (
        <StartScreen s={s} onStart={start} onOpenSettings={() => setMenuOpen(true)} />
      )}
      {menuOpen && (
        <ParentMenu
          s={s}
          settings={settings}
          update={update}
          photos={photos}
          addPhoto={add}
          removePhoto={remove}
          onClose={() => setMenuOpen(false)}
          onLeave={playing ? leave : undefined}
        />
      )}
    </div>
  );
}

export default App;
