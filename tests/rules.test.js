// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../web/logic.js');

test('every sudoku has exactly one solution', () => {
  for (const [key, lv] of Object.entries(L.SUDOKU))
    for (let i = 0; i < 20; i++) {
      const s = L.makeSudoku(key);
      const out = [];
      assert.equal(L.solve([...s.puz].map(Number), lv, 2, out), 1);
      assert.equal(out.join(''), s.sol);
    }
});

test('every other game can be finished, and only right answers count', () => {
  for (const [g, game] of Object.entries(L.GAMES)) {
    if (g === 'sudoku') continue;
    for (const lv of Object.keys(game.levels))
      for (let i = 0; i < 100; i++) {
        const r = L.newRound(g, lv, 20, 1e6);
        let n = 0;
        const moves = r.qs.flatMap(([, a], k) => [[++n, k, 'wrong', n * 100], [++n, k, a, n * 100]]);
        L.applyMoves(r, 'p', moves, r.start + 9e5);
        assert.equal(r.p.p.done, r.total, `${g} ${lv}`);
        assert.equal(r.p.p.miss, r.total);
        assert.equal(r.p.p.fin, n * 100);
      }
  }
});

test('resent moves count once, and a sudoku mistake adds 10 seconds', () => {
  const r = L.newRound('sudoku', 'mini', 0, 1000);
  const open = [...r.puz].flatMap((v, i) => (v === '0' ? [i] : []));
  let n = 0;
  const moves = [[++n, open[0], (r.sol[open[0]] % 4) + 1, 100], ...open.map((c) => [++n, c, +r.sol[c], 200])];
  L.applyMoves(r, 'p', moves.slice(0, 3), r.start + 5000);
  L.applyMoves(r, 'p', moves, r.start + 5000);
  assert.equal(r.p.p.miss, 1);
  assert.equal(r.p.p.fin, 10200);
});

test('a skip adds 30 seconds', () => {
  const r = L.newRound('next', 'easy', 0, 1000);
  L.applyMoves(r, 'p', r.qs.map(([, a], k) => [k + 1, k, k ? a : 'skip', 500]), r.start + 5000);
  assert.equal(r.p.p.fin, 30500);
});

test('page scripts parse, and both pages agree on the emoji', () => {
  const lists = ['index', 'phone'].map((f) => {
    const html = fs.readFileSync(path.join(__dirname, `../web/${f}.html`), 'utf8');
    for (const [, js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(js);
    return html.match(/(?:REACT|RX)=(\[.*?\])/)[1];
  });
  assert.equal(lists[0], lists[1]);
});
