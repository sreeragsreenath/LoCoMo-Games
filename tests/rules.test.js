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
        const moves = r.qs.flatMap(([, a], k) => [
          [++n, k, 'wrong', n * 100],
          [++n, k, a, n * 100],
        ]);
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
  L.applyMoves(
    r,
    'p',
    r.qs.map(([, a], k) => [k + 1, k, k ? a : 'skip', 500]),
    r.start + 5000,
  );
  assert.equal(r.p.p.fin, 30500);
});

test('both pages agree on the emoji', () => {
  const list = (f) =>
    fs.readFileSync(path.join(__dirname, `../web/${f}.js`), 'utf8').match(/(?:REACT|RX) = (\[.*?\])/)[1];
  assert.equal(list('tv'), list('phone'));
});

test('bots finish every game inside the time limit, and better bots are faster', () => {
  for (const [g, game] of Object.entries(L.GAMES))
    for (const lv of Object.keys(game.levels)) {
      const avg = {};
      for (const kind of Object.keys(L.BOTS)) {
        let sum = 0;
        for (let i = 0; i < 15; i++) {
          const r = L.newRound(g, lv, 20, 1e6);
          assert.deepEqual(L.botPlay(r, 'b', kind, r.start), []);
          L.botPlay(r, 'b', kind, r.start + r.limit * 3);
          assert.equal(r.p.b.done, r.total, `${g} ${lv} ${kind}`);
          sum += r.p.b.fin / 15;
        }
        avg[kind] = sum;
        assert.ok(sum < limitOf(g, lv), `${g} ${lv} ${kind} takes ${Math.round(sum / 1000)}s`);
      }
      assert.ok(avg.beast < avg.clever && avg.clever < avg.sleepy, `${g} ${lv}`);
    }
});
const limitOf = (g, lv) => L.newRound(g, lv, 20, 1e6).limit;

test('teams are even, with people spread before bots, and scored on their average', () => {
  for (let i = 0; i < 50; i++) {
    const o = L.splitTeams(['a', 'b', 'c'], ['x', 'y', 'z', 'w']);
    const size = (ids) => ids.filter((p) => o[p] === 0).length;
    assert.ok([1, 2].includes(size(['a', 'b', 'c'])));
    assert.ok([3, 4].includes(size(Object.keys(o))));
  }
  const r = L.newRound('hunt', 'easy', 0, 1000);
  const all = r.qs.map(([, a], k) => [k + 1, k, a, 1000 * (k + 1)]);
  L.applyMoves(r, 'a', all, r.start + 9e4); // 1st: 10 points
  L.applyMoves(r, 'b', all.slice(0, 8), r.start + 9e4); // 2nd: 8 points
  L.applyMoves(r, 'c', all.slice(0, 4), r.start + 9e4); // 3rd: 6 points
  const of = (p) => (p === 'a' ? 0 : 1);
  assert.deepEqual(L.teamPoints(r, of), [100, 70]);
  assert.deepEqual(L.teamProgress(r, of), [100, 38]);
  assert.deepEqual(
    L.teamPoints(r, () => 0),
    [80, 0],
  );
});

test('every tune has complete bars and only notes that speakers can play', () => {
  const { MOODS, musicStep } = require('../web/music.js');
  for (const [mood, m] of Object.entries(MOODS)) {
    for (const line of [m.kick, m.snare, m.hat, m.bass, ...m.lead]) assert.equal(line.length, 16, mood);
    const heard = new Set();
    for (let i = 0; i < 16 * 12; i++)
      for (const [kind, note, len] of musicStep(mood, i)) {
        heard.add(kind);
        assert.ok(len > 0);
        if (!['kick', 'snare', 'hat'].includes(kind)) assert.ok(note >= 28 && note <= 100, `${mood} ${kind} ${note}`);
      }
    assert.equal(heard.size, 6, mood);
  }
});
