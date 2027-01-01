# LoCoMo Games: instructions for Claude

Brain games for a TV, with phones as controllers. A laptop shows the TV page, and phones on the same Wi-Fi join by QR code. Plain JavaScript: a Node.js server with no runtime dependencies, and pages with no build step.

## Set up and run

1. Check that `node --version` is 22 or later. If not, ask the user to install it from https://nodejs.org, or to let you do it.
2. Run `npm start` in the background. It opens the TV page and prints both addresses. Add `-- --no-open` to keep the browser closed. Playing needs no `npm install`.
3. Tell the user both addresses, that the server stops when this session or window closes, that the browser needs one click on the TV page before music can play, and that the laptop must stay awake.

- Before starting, check whether it is already running on ports 8040 to 8050. Do not start a second copy during a game.
- Keep only one TV page open per server. A second one takes phone messages away from the first.
- If the Wi-Fi changes, nothing needs a restart. The TV page shows the new address within 10 seconds.

## Update

1. Run `git status`. If there are local changes, show them and ask before doing anything with them.
2. Run `git pull --ff-only`.
3. Restart the server, then have the user refresh the TV and phone pages.

Players, teams and points are in the TV browser's local storage (key `locomo`), so they survive an update on the same port. Never clear them or press **Reset points** unless the user asks.

## Commands

For development, run `npm ci` first.

- `npm run check`: style, lint and unit tests
- `npm run test:e2e`: plays every game at every level in Chrome, with simulated phones. It uses free ports, so it is safe during a game.
- `npm run screenshots`: refreshes the pictures in `docs/`
- `npm run format`: fixes style
- `npm run vendor`: copies the QR library and fonts from `node_modules` into `web/`. Run it after updating those packages.

## Files

- `server.js`: serves the pages and passes messages on. It knows nothing about the games.
- `web/logic.js`: the rules, with no page code: questions, scoring, bots and teams. Works in the browser and in Node.js.
- `web/tv.js`, `web/index.html`, `web/tv.css`: the TV page
- `web/music.js`: the background music, generated in the browser with no sound files. `mood()` in `tv.js` picks the tune.
- `web/phone.js`, `web/phone.html`, `web/phone.css`: the phone page
- `tests/`: unit tests. `e2e/`: browser tests.
- `web/qrcode.js` and the fonts are copies. Do not edit them.

## How it works

- Four times a second, the TV page posts every phone's state to `/h` and gets the phones' messages back. The TV page makes every decision.
- Each phone posts to `/p?id=...` and gets its state back. `stateFor()` in `tv.js` builds that state.
- During a race a phone sends moves: `[number, question or cell, answer, ms since the start]`. It resends them until the TV acknowledges them, so a lost message loses nothing. `applyMoves()` counts each number once.
- Times come from the phone's clock, so slow Wi-Fi does not cost anyone the race.
- Bots live in the TV page and go through the same `applyMoves()`.

## When changing things

- Escape anything a player typed with `esc()` before putting it in HTML. On the phone, use `textContent`.
- Other devices may load only the files in `PHONE_FILES` in `server.js`. Never send the Sudoku solution to a phone.
- Anything that can change the result of a race belongs in `web/logic.js`, with a test.
- The emoji lists `REACT` (`tv.js`) and `RX` (`phone.js`) must match. A test checks this.
- On a 375×667 phone, no game may scroll. The browser tests check this.
- To add a game, follow [CONTRIBUTING.md](CONTRIBUTING.md#add-a-game).

## Release

Update `CHANGELOG.md` and the version in `package.json`, merge that to `main` with a pull request, then push a matching `v*` tag from `main`. GitHub Actions tests it and publishes the release.
