const { createApp, listen } = require('../server.js');

/** Starts a server with an open TV page. Add players with join(). */
async function party(browser, { address = '192.168.1.50:8040' } = {}) {
  const server = createApp({ address: async () => '192.168.1.50' });
  const base = `http://localhost:${await listen(server, [0])}`;
  const errors = [];
  const watch = (page) => page.on('pageerror', (e) => errors.push(e.message));
  const big = await browser.newContext({ viewport: { width: 1440, height: 810 } });
  const tv = await big.newPage();
  watch(tv);
  // Keep the real port out of screenshots.
  await tv.route('**/ip', (r) => r.fulfill({ body: address }));
  await tv.goto(base);

  const join = async (name) => {
    const small = await browser.newContext({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });
    const phone = await small.newPage();
    watch(phone);
    await phone.goto(`${base}/phone`);
    await phone.getByLabel('Your name').fill(name);
    await phone.getByRole('button', { name: 'Join' }).click();
    await phone.getByText("You're on the couch!").waitFor();
    return phone;
  };
  const close = async () => {
    await big.close();
    server.close();
    server.closeAllConnections();
  };
  return { tv, join, errors, close };
}

/** Starts a race with a short countdown, and returns its id for play(). */
const start = (tv, game, level, count = 10) =>
  tv.evaluate(
    ([g, l, n]) => {
      home();
      window.start(g, l, n);
      S.r.start = Date.now() + 1200;
      return S.r.id;
    },
    [game, level, count],
  );

/** Plays the current race on a phone by tapping its real buttons, with one mistake first. */
const play = (phone, round) =>
  phone.evaluate(async (round) => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const tap = (b) => b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
    const all = (s) => [...document.querySelectorAll(s)];
    while (R?.id !== round || st.x !== 'play' || Date.now() < R.t0 || !document.querySelector('#tl')) await wait(30);
    if (st.g === 'sudoku') {
      const solve = new Function(`${await (await fetch('/logic.js')).text()};return solve`)();
      const [n, h, w] = st.z;
      const answer = [];
      solve([...st.pz].map(Number), { n, h, w }, 1, answer);
      const put = (i, v) => {
        tap(all('#bd button')[i]);
        tap(document.querySelector(`[data-d="${v}"]`));
      };
      const open = answer.flatMap((_, i) => (st.pz[i] === '0' ? [i] : []));
      put(open[0], (answer[open[0]] % n) + 1);
      while (!st.mi) await wait(30);
      for (const i of open) put(i, answer[i]);
    } else {
      // Once this player is done, the phone no longer has any questions.
      const next = () => (st.x === 'play' ? at() : Infinity);
      for (let bad = true, i = next(); i < (st.qs?.length ?? 0); i = next()) {
        const [q, a] = st.qs[i];
        while (
          document.querySelector('#sum.off') ||
          (st.g === 'memory' && !/^Tap/.test(document.querySelector('#sum h1')?.textContent))
        )
          await wait(20);
        const tiles = all('.tiles button');
        const keys = all('#kp button');
        if (st.g === 'math' || st.g === 'next') {
          for (const c of `${bad ? a + 1 : a}`) tap(keys.find((b) => b.textContent === c));
          tap(keys.find((b) => b.textContent === 'Go'));
        } else if (st.g === 'scramble') {
          const used = [];
          for (const c of bad ? q : a) {
            const k = [...q].findIndex((x, j) => x === c && !used.includes(j));
            used.push(k);
            tap(keys[k]);
          }
        } else if (st.g === 'memory') {
          const cells = [...q[1]];
          if (bad) cells[0] = tiles.findIndex((_, k) => !cells.includes(k));
          for (const k of cells) tap(tiles[k]);
        } else if (st.g === 'clash') tap(keys[bad ? (a + 1) % q[3] : a]);
        else if (st.g === 'hunt') tap(tiles[bad ? st.qs[i + 1][1] : a]);
        else tap(tiles[bad ? (a + 1) % tiles.length : a]);
        await wait(40);
        bad = false;
      }
    }
  }, round);

module.exports = { party, start, play };
