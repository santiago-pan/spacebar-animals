<div align="center">

<img src="public/icons/icon-192.png" width="96" alt="" />

# Spacebar Game

**A first-words game for toddlers.** Press any key or tap the screen to see the next animal, fruit or object, and hear its name.

[**▶ Play it at spacebar.pancarneiro.com**](https://spacebar.pancarneiro.com/)

English · Español · Free · No ads · No sign-up · Works offline

</div>

<p align="center">
  <img src="docs/screenshots/picture.png" width="62%" alt="The game showing a cow with the word Cow underneath" />
  &nbsp;
  <img src="docs/screenshots/phone-es.png" width="22%" alt="The game on a phone in Spanish, showing a lion with the word León" />
</p>

## Why

I made this game for my 2-year-old son. Toddlers love bashing the keyboard, so the
game turns every key into the next picture and says its name out loud. It started
as a single spacebar and a folder of pictures. It now has voices, a second language
and a little quiz, and other families use it every month.

## Features

- **Any key or tap moves on.** Letters, space, Enter, a click or a tap all show the next
  picture. Backspace or the left arrow goes back. Shift, Cmd, Escape and shortcuts are ignored.
- **Spoken names and sounds:** "Cow! Moo!", "¡Pato! ¡Cuac cuac!". Each of the 109 pictures has
  a recorded clip in English and in Spanish.
- **Find it! quiz.** The game asks "Where is the lion?" and the child taps one of three pictures.
  A right answer gets a cheer, a wrong one gets a gentle "Try again!".
- **Your own photos.** Add pictures of grandma, the dog or favourite toys and give them a name.
  They are stored only in the browser on that device and never uploaded.
- **Toddler-proof.** The game goes full screen on Start (in Chrome and Edge, Escape must be
  *held* to leave). There is no text selection, zoom or pull-to-refresh.
- **Parent settings behind a hold.** The faint ⚙ in the corner opens only after a 2-second
  hold: language, quiz mode, which pictures to show, shuffle, sound, written word and progress.
- **Installable and offline.** Add it to the home screen. Pictures are stored on install and
  voice clips as they play.

<p align="center">
  <img src="docs/screenshots/quiz.png" width="49%" alt="Find it! quiz asking Where is the tropical fish? with three picture cards" />
  <img src="docs/screenshots/parent-menu.png" width="49%" alt="Parent settings with game mode, language, picture categories and options" />
</p>

## Privacy

- No accounts, no ads, nothing to buy.
- Settings, progress and your photos stay in the browser on your device.
- The website uses Google Analytics to count visits and see which features are used (for
  example, how many pictures a session gets through). No names or photos are ever sent.

## Development

Built with React, TypeScript and Vite. Requires Node 20 or newer.

```bash
npm install
npm start          # dev server on http://localhost:3000
npm run build      # type-check and build into build/
npm run preview    # serve the production build locally
```

### Changing the words

- Every picture's name, animal sound and Spanish article (`el`/`la`) is in
  [`src/images.json`](src/images.json).
- Quiz praise phrases ("Well done!") are in [`src/phrases.json`](src/phrases.json).
- Interface text for both languages is in [`src/i18n.ts`](src/i18n.ts).
- The text for parents and search engines below the start screen is plain HTML in
  [`index.html`](index.html) (English) and [`es/index.html`](es/index.html) (Spanish). The
  lists of pictures in it are filled in from `src/images.json` when the site is built.

### Voice clips

The clips in `public/audio/<lang>/` were made once with [ElevenLabs](https://elevenlabs.io/).
The website only plays the saved MP3 files and never calls the API. To change or add clips,
put your key in `.env` or `.env.local` (both git-ignored):

```bash
ELEVENLABS_API_KEY=your-key-here
```

Then run:

```bash
npm run audio            # creates only clips that are missing or whose text changed
npm run audio -- es      # one language
npm run audio -- es 24   # one clip
```

Parent photos have no recorded clip, so the game uses the device's own voice for them.

### Project layout

| Path | What it is |
|---|---|
| `index.html`, `es/index.html` | The English and Spanish pages: search and share tags, and the text for parents |
| `src/App.tsx` | Screens, the list of pictures to show, start/leave |
| `src/BrowseGame.tsx` | Picture-by-picture mode |
| `src/QuizGame.tsx` | Find it! mode |
| `src/ParentMenu.tsx`, `src/ParentButton.tsx` | Parent settings and the hold-to-open gear |
| `src/speech.ts` | Audio playback, with the device voice as a fallback |
| `src/photos.ts` | Parent photos in IndexedDB |
| `scripts/generate-audio.mjs` | Makes the voice clips with ElevenLabs |
| `public/images/nature/` | The 109 pictures (WebP) |

### Deploying

The live site is a static build on S3 behind CloudFront: `npm run deploy` builds, syncs
`build/` to the bucket and invalidates the cache. A small CloudFront Function,
[`infra/cloudfront-index.js`](infra/cloudfront-index.js), serves `es/index.html` for `/es/`.
Any static host works; just serve `build/` and make folders serve their `index.html`.

## Credits and licence

- Code: [MIT](LICENSE).
- Pictures: [OpenMoji](https://openmoji.org/), the open-source emoji and icon project,
  licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Voices: generated with [ElevenLabs](https://elevenlabs.io/).
- Font: [Fredoka](https://fonts.google.com/specimen/Fredoka), licensed under the
  [SIL Open Font License](https://openfontlicense.org/). The look matches the other
  [One Pan Family Games](https://games.onepanfamily.com/).
