# Mothlight Matinee

A three-act wardrobe puzzle for [Games to Procrastinate To](https://procrastinate.games/).

![Pip on stage](public/cover.webp)

## Play

Each act gives you 30 seconds. Tap or click one piece in each row. A check mark earns 100 points. Keep experimenting with the alternatives until the collar cutout aligns with the left wing and the crown cutout aligns with the right. Each glowing star adds 50. Perform early or let the clock run out. The final bow shows how you did out of 1,200.

Use ↑ and ↓ for rows, ← and → for pieces, Enter to submit or continue and Escape to pause. Tab and Space operate buttons. Use the globe for English or Русский. Restart from curtain call with one tap. The next show rotates the cues. The best score, language and mute preference are saved locally when available.

## Run the packaged game

Unzip the playable archive. From the directory containing index.html run the following command and open http://127.0.0.1:4173/ in a browser.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

All game runtime content is embedded in index.html. No outside services or API keys are needed. Keep the included licenses with the build.

## Reproduce from source

Use Node.js 22.18+ and npm. The browser checks use a local Chrome or Chromium installation. Set CHROME_PATH if it is outside /usr/bin/chromium or /usr/bin/google-chrome.

```sh
npm ci
npm test
npm run build
npm run qa
npx --yes github:procrastinate-games/game-publisher#v8
```

The Vite build outputs dist/. The QA command serves that build on a temporary loopback port and writes screenshots under test-results/. For development use npm run dev. To test all three real deadlines, serve dist/ on port 4173 and run `node tests/timeout.mjs` in another terminal. To regenerate the cover after artwork changes, run `node tests/cover.mjs` after building, then rebuild.

## Assets and implementation

Original procedural theatre, character and costumes in src/entities and src/systems. Original Sound-generated 30-second instrumental waltz, encoded as MP3 with a short seam fade. Web Audio chimes. Phaser 3 with TypeScript and Vite. Cormorant Garamond and Nunito from Fontsource. See public/licenses for third-party notices.

## Distribution checks

The build includes complete EventEmitter3 and Phaser MIT notices, the Phaser template notice, and the Nunito and Cormorant Garamond OFL notices. Find all five in the licenses directory and directly in the standalone HTML under third-party-notices. The build rejects missing or changed notices and checks the embedded soundtrack. The browser tests include compact landscape targets in both languages.

[Play Mothlight Matinee](https://mothlight-matinee.procrastinate.games/)
