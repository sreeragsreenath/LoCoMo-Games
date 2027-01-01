# Contributing

Pull up a cushion! Bug reports, new words, new games and wild ideas are all welcome. For something big, open an issue first so nobody builds the same thing twice.

## Get going

You need [Node.js](https://nodejs.org) 22 or later, and Chrome for the browser tests.

1. Fork the repository, clone your fork and create a branch.
2. Run `npm ci`, then `npm start`.
3. Edit a file and refresh the page. There is no build step.
4. To play alone, add a few bots on the TV page and open `http://localhost:8040/phone` in a second window.
5. Run `npm run format`, `npm run check` and `npm run test:e2e`.
6. Open a pull request. Screenshots help a lot if something looks different.

[CLAUDE.md](CLAUDE.md) explains how the code fits together. It is just as useful for people.

## Easy first contributions

- **Words:** add to `WORDS` in `web/logic.js`. Pick words with only one possible spelling from their letters: "lemon" is out, because of "melon".
- **Look-alike pairs:** add to `ODD`.
- **Number patterns:** add to `SEQ`.
- **Commentary and awards:** see `commentary()` and `awards()` in `web/tv.js`. Cheeky is good, mean is not.

## Add a game

Most games are a list of questions that everyone answers in the same order.

1. In `web/logic.js`, add an entry to `GAMES` with a name, a line, rules and levels.
2. Add a function to `MAKE` that returns `count` questions, each as `[what the phone shows, the answer]`.
3. Add seconds per answer to `PACE`, so bots can play it.
4. In `web/phone.js`, add a function to `V` that draws one question and calls `answer(value)`.
5. In `web/tv.js`, add a picture to `ART`.
6. In `e2e/helpers.js`, teach `play()` to answer it. The tests then play every level for you.

## Ground rules

- Keep the server free of runtime dependencies, and the game playable without the internet.
- Use only pictures, sounds and fonts whose license allows it, and credit them in the README.
- Keep it friendly for a mixed group of all ages.
- Follow the [code of conduct](CODE_OF_CONDUCT.md).

By contributing, you agree that your work is shared under the [MIT license](LICENSE).
