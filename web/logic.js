/* LoCoMo Games: the rules, with no page code. Used by the TV page (index.html). */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  any = (a) => a[rnd(0, a.length - 1)];
const mix = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* mins is the time limit. Sudoku boxes are h rows by w columns. Every other game is a list of count questions. */
const SUDOKU = {
  mini: { name: 'Mini', sub: '4×4 grid, about 1 minute', n: 4, h: 2, w: 2, give: 6, mins: 4 },
  quick: { name: 'Quick', sub: '6×6 grid, about 4 minutes', n: 6, h: 2, w: 3, give: 15, mins: 10 },
  easy: { name: 'Easy', sub: '9×9 grid, about 8 minutes', n: 9, h: 3, w: 3, give: 43, mins: 20 },
  medium: { name: 'Medium', sub: '9×9 grid, about 15 minutes', n: 9, h: 3, w: 3, give: 35, mins: 30 },
  hard: { name: 'Hard', sub: '9×9 grid, 25 minutes or more', n: 9, h: 3, w: 3, give: 28, mins: 45 },
};
const MATH = {
  easy: { name: 'Easy', sub: 'Add and subtract, up to 20', mins: 4 },
  medium: { name: 'Medium', sub: 'Times tables and two-digit sums', mins: 6 },
  hard: { name: 'Hard', sub: 'Bigger sums, division and squares', mins: 10 },
  genius: { name: 'Genius', sub: 'Percentages, missing numbers, two steps', mins: 15 },
};
const LOCK = 'A wrong answer locks you out for 2 seconds.',
  SKIP = 'Stuck? Skip it after 15 seconds, for 30 seconds on your time.';
const three = (a, b, c) => ({
  easy: { name: 'Easy', ...a },
  medium: { name: 'Medium', ...b },
  hard: { name: 'Hard', ...c },
});
const GAMES = {
  sudoku: {
    name: 'Sudoku race',
    line: 'Same puzzle for everyone. Fill it first.',
    unit: 'squares',
    levels: SUDOKU,
    rules: [
      'Fill every row, column and box without repeating a number.',
      'Everyone gets the same puzzle. Fastest wins.',
      'Each mistake adds 10 seconds.',
    ],
  },
  math: {
    name: 'Math race',
    line: 'Same sums for everyone. Get them all right first.',
    unit: 'sums',
    levels: MATH,
    rules: ['Type the answer on your phone and press Go.', LOCK, SKIP],
  },
  scramble: {
    name: 'Word scramble',
    line: 'The letters are jumbled. Find the word.',
    unit: 'words',
    rules: ['Tap the letters in the right order to spell the word.', LOCK, SKIP],
    levels: three(
      { sub: '8 four-letter words', count: 8, mins: 5 },
      { sub: '8 six-letter words', count: 8, mins: 8 },
      { sub: '8 words of 8 or 9 letters', count: 8, mins: 12 },
    ),
  },
  memory: {
    name: 'Memory tiles',
    line: 'Tiles light up, then vanish. Tap them back.',
    unit: 'patterns',
    rules: [
      'Watch which tiles light up, then tap the same ones.',
      'The patterns get longer as you go.',
      'Get one wrong and it is shown again after 2 seconds.',
    ],
    levels: three(
      { sub: '3×3 tiles, 6 patterns', count: 6, n: 3, from: 3, to: 5, mins: 4 },
      { sub: '4×4 tiles, 8 patterns', count: 8, n: 4, from: 4, to: 8, mins: 6 },
      { sub: '5×5 tiles, 8 patterns', count: 8, n: 5, from: 6, to: 11, mins: 8 },
    ),
  },
  clash: {
    name: 'Color clash',
    line: 'It says red, but it is blue. Trust your eyes.',
    unit: 'colors',
    rules: [
      'Tap the color of the ink, not the word you read.',
      'On Medium and Hard the rule can flip, so check it each time.',
      LOCK,
    ],
    levels: three(
      { sub: '4 colors, always the ink', count: 15, c: 4, mins: 3 },
      { sub: '4 colors, ink or word', count: 20, c: 4, flip: 1, mins: 4 },
      { sub: '6 colors, ink or word', count: 30, c: 6, flip: 1, mins: 6 },
    ),
  },
  hunt: {
    name: 'Number hunt',
    line: 'Tap the numbers in order, as fast as you can.',
    unit: 'numbers',
    rules: ['Find 1, then 2, then 3, all the way up.', 'Everyone has the same board.', LOCK],
    levels: three(
      { sub: '1 to 16', count: 16, mins: 3 },
      { sub: '1 to 25', count: 25, mins: 4 },
      { sub: '1 to 49', count: 49, mins: 8 },
    ),
  },
  odd: {
    name: 'Odd one out',
    line: 'One tile is different. Spot it first.',
    unit: 'boards',
    rules: ['One tile on the board is not like the others. Tap it.', LOCK, 'Everyone gets the same boards.'],
    levels: three(
      { sub: '4×4 pictures, 10 boards', count: 10, n: 4, mins: 4 },
      { sub: '6×6 faces and clocks, 10 boards', count: 10, n: 6, mins: 6 },
      { sub: '8×8 look-alike letters, 12 boards', count: 12, n: 8, mins: 8 },
    ),
  },
  next: {
    name: 'Next number',
    line: 'Crack the pattern. What comes next?',
    unit: 'patterns',
    rules: ['Work out the pattern, type the next number and press Go.', LOCK, SKIP],
    levels: three(
      { sub: 'Counting up and down, 10 patterns', count: 10, mins: 6 },
      { sub: 'Doubling and growing steps, 8 patterns', count: 8, mins: 8 },
      { sub: 'Two rules at once, 8 patterns', count: 8, mins: 12 },
    ),
  },
};
const PENALTY = 10000,
  CANSKIP = ['math', 'scramble', 'next'],
  POINTS = [10, 8, 6, 5, 4, 3, 2];

/* ---- sudoku ---- */
function units({ n, h, w }) {
  const row = [],
    col = [],
    box = [];
  for (let i = 0; i < n * n; i++) {
    const r = (i / n) | 0,
      c = i % n;
    row[i] = r;
    col[i] = c;
    box[i] = ((r / h) | 0) * (n / w) + ((c / w) | 0);
  }
  return { row, col, box };
}
/* Counts solutions up to max, always filling the cell with the fewest choices. The first one found is left in out. */
function solve(g, lv, max, out) {
  const { n } = lv,
    u = units(lv),
    R = Array(n).fill(0),
    C = Array(n).fill(0),
    B = Array(n).fill(0),
    b = [...g],
    all = (1 << n) - 1;
  for (let i = 0; i < b.length; i++)
    if (b[i]) {
      const m = 1 << (b[i] - 1);
      R[u.row[i]] |= m;
      C[u.col[i]] |= m;
      B[u.box[i]] |= m;
    }
  let found = 0;
  (function go() {
    let at = -1,
      opts = 0,
      few = 99;
    for (let i = 0; i < b.length; i++)
      if (!b[i]) {
        const o = all & ~(R[u.row[i]] | C[u.col[i]] | B[u.box[i]]);
        let k = 0;
        for (let x = o; x; x &= x - 1) k++;
        if (k < few) {
          few = k;
          at = i;
          opts = o;
          if (k < 2) break;
        }
      }
    if (at < 0) {
      if (!found && out) out.push(...b);
      found++;
      return;
    }
    const ds = [];
    for (let d = 1; d <= n; d++) if ((opts >> (d - 1)) & 1) ds.push(d);
    for (const d of mix(ds)) {
      const m = 1 << (d - 1);
      b[at] = d;
      R[u.row[at]] |= m;
      C[u.col[at]] |= m;
      B[u.box[at]] |= m;
      go();
      b[at] = 0;
      R[u.row[at]] ^= m;
      C[u.col[at]] ^= m;
      B[u.box[at]] ^= m;
      if (found >= max) return;
    }
  })();
  return found;
}
function makeSudoku(key) {
  const lv = SUDOKU[key],
    N = lv.n * lv.n;
  let best = null;
  for (let t = 0; t < 12; t++) {
    const sol = [];
    solve(Array(N).fill(0), lv, 1, sol);
    const p = [...sol];
    let left = N;
    for (const i of mix([...p.keys()])) {
      if (left <= lv.give) break;
      const v = p[i];
      p[i] = 0;
      if (solve(p, lv, 2) === 1) left--;
      else p[i] = v;
    }
    if (!best || left < best.left) best = { left, puz: p.join(''), sol: sol.join('') };
    if (left <= lv.give) break;
  }
  return best;
}

/* ---- maths ---- */
const sum = {
  easy: [
    () => {
      const a = rnd(2, 12),
        b = rnd(2, 8);
      return [`${a} + ${b}`, a + b];
    },
    () => {
      const a = rnd(6, 20),
        b = rnd(2, a - 1);
      return [`${a} − ${b}`, a - b];
    },
  ],
  medium: [
    () => {
      const a = rnd(3, 12),
        b = rnd(3, 12);
      return [`${a} × ${b}`, a * b];
    },
    () => {
      const a = rnd(12, 79),
        b = rnd(12, 59);
      return [`${a} + ${b}`, a + b];
    },
    () => {
      const a = rnd(31, 99),
        b = rnd(12, a - 5);
      return [`${a} − ${b}`, a - b];
    },
    () => {
      const a = rnd(3, 10),
        b = rnd(3, 10);
      return [`${a * b} ÷ ${a}`, b];
    },
  ],
  hard: [
    () => {
      const a = rnd(13, 49),
        b = rnd(3, 9);
      return [`${a} × ${b}`, a * b];
    },
    () => {
      const a = rnd(125, 799),
        b = rnd(115, 699);
      return [`${a} + ${b}`, a + b];
    },
    () => {
      const a = rnd(320, 999),
        b = rnd(115, a - 60);
      return [`${a} − ${b}`, a - b];
    },
    () => {
      const a = rnd(4, 12),
        b = rnd(12, 25);
      return [`${a * b} ÷ ${a}`, b];
    },
    () => {
      const a = rnd(11, 20);
      return [`${a}²`, a * a];
    },
  ],
  genius: [
    () => {
      const a = rnd(12, 29),
        b = rnd(11, 19);
      return [`${a} × ${b}`, a * b];
    },
    () => {
      const a = rnd(12, 25),
        b = rnd(4, 9),
        c = rnd(13, 39);
      return Math.random() < 0.5 ? [`${a} × ${b} + ${c}`, a * b + c] : [`${a} × ${b} − ${c}`, a * b - c];
    },
    () => {
      const p = any([5, 15, 20, 25, 30, 40, 60, 75]),
        b = 20 * rnd(4, 24);
      return [`${p}% of ${b}`, (p * b) / 100];
    },
    () => {
      const a = rnd(6, 14),
        b = rnd(12, 24);
      return [`? × ${a} = ${a * b}`, b];
    },
    () => {
      const a = rnd(16, 30);
      return [`${a}²`, a * a];
    },
    () => {
      const a = rnd(5, 12),
        b = rnd(6, 15),
        c = rnd(3, 9);
      return [`(${a} + ${b}) × ${c}`, (a + b) * c];
    },
  ],
};
function makeSums(key, n) {
  const out = [],
    seen = new Set(),
    kinds = sum[key];
  let bag = [];
  while (out.length < n) {
    if (!bag.length) bag = mix(kinds);
    const q = bag.pop()();
    if (!seen.has(q[0])) {
      seen.add(q[0]);
      out.push(q);
    }
  }
  return out;
}

/* ---- the other games: each question is [what the phone shows, the answer] ---- */
const WORDS = {
  easy: 'baby beef bell book cake camp chip claw cook corn crab desk dish doll drum duck farm fish flag foot fork frog gift gold hair hill honk jazz jump junk kick kite milk park pink pond roof sofa taxi tent wave wind yoga zoom'.split(
    ' ',
  ),
  medium:
    'banana bottle bucket butter cheese circus coffee cookie desert doctor donkey dragon engine family freeze galaxy guitar hammer helmet island jacket jungle kitten lizard magnet mirror monkey muffin pencil pepper picnic pillow pirate pocket potato puzzle rabbit rocket salmon school shadow summer ticket tomato turtle violin walnut window wizard yellow zombie'.split(
      ' ',
    ),
  hard: 'birthday broccoli building butterfly campfire children chocolate computer dinosaur dolphins elephant feedback festival fireworks football fountain hospital kangaroo keyboard language lemonade magazine midnight mosquito mountain mushroom necklace notebook painting pancakes passport penguins pineapple popsicle question sandwich scorpion skeleton snowball suitcase sunshine swimming telescope treasure universe volcanic windmill'.split(
    ' ',
  ),
};
const ODD = {
  easy: ['🐶🐱', '🍎🍋', '⭐🌙', '🚗🚀', '🌵🌻', '🍕🍩', '⚽🏀', '🐸🐷', '🎈🎁', '🔔🔑', '🐧🦊', '🍇🍌'],
  medium: ['😀😐', '😊😉', '🕐🕑', '🕓🕗', '😮😴', '🙂🙃', '😂😭', '🌕🌗', '🔒🔓', '🐕🐈', '😎😍', '👍👎'],
  hard: ['OQ', 'EF', 'B8', 'PR', 'MN', 'VY', 'CG', 'S5', 'Z2', 'bd', 'pq', 'un', 'I1', 'DO', 'KX', 'WV', '6b', 'ec'],
};
const run = (a, f, n = 6) => {
    const o = [a];
    while (o.length < n) o.push(f(o[o.length - 1], o.length, o));
    return o;
  },
  SEQ = {
    easy: [
      () => {
        const k = rnd(2, 9);
        return run(rnd(1, 15), (x) => x + k);
      },
      () => {
        const k = rnd(2, 7);
        return run(rnd(45, 70), (x) => x - k);
      },
      () => {
        const k = any([5, 10, 11]);
        return run(rnd(1, 30), (x) => x + k);
      },
    ],
    medium: [
      () => run(rnd(2, 7), (x) => x * 2),
      () => run(rnd(1, 3), (x) => x * 3),
      () => {
        const k = rnd(1, 3);
        return run(rnd(1, 12), (x, i) => x + i + k);
      },
      () => {
        const a = rnd(2, 5),
          b = a + rnd(2, 5);
        return run(rnd(1, 12), (x, i) => x + (i % 2 ? a : b), 7);
      },
      () => {
        const k = rnd(12, 19);
        return run(rnd(100, 140), (x) => x - k);
      },
      () => {
        const s = rnd(1, 6);
        return run(s * s, (_x, i) => (s + i) ** 2);
      },
    ],
    hard: [
      () => {
        const b = rnd(3, 8);
        return run(rnd(1, 4), (x, i, o) => (i === 1 ? b : x + o[i - 2]), 7);
      },
      () => {
        const k = rnd(1, 3);
        return run(rnd(2, 5), (x) => x * 2 + k);
      },
      () => {
        const k = rnd(2, 6);
        return run(rnd(1, 5), (x, i) => (i % 2 ? x * 2 : x + k), 7);
      },
      () => {
        const a = rnd(2, 6),
          b = rnd(2, 6),
          s = rnd(1, 9),
          t = rnd(40, 60);
        return Array.from({ length: 8 }, (_, i) => (i % 2 ? t - b * (i >> 1) : s + a * (i >> 1)));
      },
      () => {
        const s = rnd(1, 4),
          c = rnd(1, 5);
        return run(s * s + c, (_x, i) => (s + i) ** 2 + c);
      },
      () => run(rnd(1, 8), (x, i) => x + i * i),
    ],
  };
const uniq = (n, make) => {
  const o = [],
    seen = new Set();
  while (o.length < n) {
    const q = make(o.length),
      k = JSON.stringify(q[0]);
    if (!seen.has(k)) {
      seen.add(k);
      o.push(q);
    }
  }
  return o;
};
const MAKE = {
  math: makeSums,
  scramble: (lv, n) =>
    mix(WORDS[lv])
      .slice(0, n)
      .map((w) => {
        let s;
        do s = mix([...w]).join('');
        while (s === w);
        return [s, w];
      }),
  memory: (lv, n) => {
    const { n: g, from, to } = GAMES.memory.levels[lv];
    return uniq(n, (i) => {
      const c = mix([...Array(g * g).keys()])
        .slice(0, Math.round(from + ((to - from) * i) / (n - 1)))
        .sort((a, b) => a - b);
      return [[g, c], c.join()];
    });
  },
  clash: (lv, n) => {
    const { c, flip } = GAMES.clash.levels[lv],
      o = [];
    let last = -1;
    while (o.length < n) {
      const w = rnd(0, c - 1),
        k = rnd(0, c - 1),
        f = flip && Math.random() < 0.4 ? 1 : 0,
        a = f ? w : k;
      if (w === k || a === last) continue;
      last = a;
      o.push([[f, w, k, c], a]);
    }
    return o;
  },
  hunt: (_lv, n) => mix([...Array(n).keys()]).map((p, i) => [i + 1, p]),
  odd: (lv, n) => {
    const g = GAMES.odd.levels[lv].n;
    return mix(ODD[lv])
      .slice(0, n)
      .map((s) => {
        const p = mix([...s]),
          at = rnd(0, g * g - 1);
        return [[g, p[0], p[1], at], at];
      });
  },
  next: (lv, n) => {
    let bag = [];
    return uniq(n, () => {
      if (!bag.length) bag = mix(SEQ[lv]);
      const s = bag.pop()(),
        a = s.pop();
      return [`${s.join(', ')}, ?`, a];
    });
  },
};

/* ---- a round ----
   Phones send moves [number, cell or question, value, ms since the start] and resend them until they are acknowledged. */
function newRound(g, lv, len, now) {
  const r = { id: now.toString(36), g, lv, start: now + 8000, end: 0, p: {} };
  if (g === 'sudoku') {
    const s = makeSudoku(lv);
    r.puz = s.puz;
    r.sol = s.sol;
    r.total = [...s.puz].filter((c) => c === '0').length;
    r.limit = SUDOKU[lv].mins * 6e4;
  } else {
    const L = GAMES[g].levels[lv],
      n = L.count || len;
    r.qs = MAKE[g](lv, n);
    r.total = n;
    r.limit = Math.round(L.mins * 6e4 * (L.count ? 1 : Math.max(1, len / 20)));
  }
  return r;
}
const entry = (r, pid) =>
  r.p[pid] ||
  (r.p[pid] = { seq: 0, done: 0, miss: 0, skip: 0, ms: 0, fin: 0, ...(r.g === 'sudoku' ? { grid: r.puz } : {}) });
function applyMoves(r, pid, moves, now) {
  const e = entry(r, pid),
    ev = [];
  if (r.end || now < r.start || !Array.isArray(moves)) return ev;
  for (const m of moves) {
    if (
      !Array.isArray(m) ||
      ![m[0], m[1], m[3]].every(Number.isInteger) ||
      !(Number.isInteger(m[2]) || (typeof m[2] === 'string' && m[2].length < 80)) ||
      m[0] !== e.seq + 1
    )
      continue;
    e.seq = m[0];
    if (e.fin) continue;
    const [, k, v, t] = m,
      ms = Math.max(e.ms, Math.min(t, now - r.start));
    if (r.g === 'sudoku') {
      if (!Number.isInteger(v) || k < 0 || k >= r.sol.length || v < 0 || v > SUDOKU[r.lv].n || e.grid[k] === r.sol[k])
        continue;
      e.grid = e.grid.slice(0, k) + v + e.grid.slice(k + 1);
      if (!v) continue;
      e.ms = ms;
      if (String(v) === r.sol[k]) {
        e.done++;
        ev.push('ok');
      } else {
        e.miss++;
        ev.push('miss');
      }
    } else {
      if (k !== e.done) continue;
      e.ms = ms;
      if (v === 'skip' && CANSKIP.includes(r.g)) {
        e.done++;
        e.skip++;
      } else if (v === r.qs[k][1]) {
        e.done++;
        ev.push('ok');
      } else {
        e.miss++;
        ev.push('miss');
      }
    }
    if (e.done === r.total) {
      e.fin = Math.max(1, e.ms + (r.g === 'sudoku' ? e.miss * PENALTY : e.skip * 30000));
      ev.push('fin');
    }
  }
  return ev;
}
/* Finished players by time, then everyone else by how far they got, then fewer mistakes, then who got there first. */
const ranking = (r) =>
  Object.entries(r.p)
    .map(([pid, e]) => ({ pid, ...e }))
    .sort((a, b) => (b.fin > 0) - (a.fin > 0) || a.fin - b.fin || b.done - a.done || a.miss - b.miss || a.ms - b.ms);
/* ---- teams ---- */
/* Splits people evenly first, then bots, so the two teams never differ by more than one player. Returns {id: 0 or 1}. */
function splitTeams(people, bots) {
  const o = {};
  let t = rnd(0, 1);
  for (const p of [...mix(people), ...mix(bots)]) {
    o[p] = t;
    t = 1 - t;
  }
  return o;
}
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0),
  team = (r, of, t) =>
    ranking(r)
      .map((e, i) => ({ e, i }))
      .filter(({ e }) => of(e.pid) === t);
/* A team scores ten times its players' average points, so a smaller team is not at a disadvantage. */
const teamPoints = (r, of) => [0, 1].map((t) => Math.round(10 * mean(team(r, of, t).map(({ e, i }) => award(e, i)))));
const teamProgress = (r, of) =>
  [0, 1].map((t) => Math.round(100 * mean(team(r, of, t).map(({ e }) => e.done / r.total))));
/* ---- bots: seconds per answer for a clever one, by game and level ---- */
const BOTS = {
  sleepy: { name: 'Sleepy', slow: 1.7, oops: 0.16 },
  clever: { name: 'Clever', slow: 1, oops: 0.08 },
  beast: { name: 'Beast', slow: 0.55, oops: 0.03 },
};
const PACE = {
  sudoku: { mini: 4, quick: 7, easy: 11, medium: 16, hard: 22 },
  math: { easy: 3, medium: 5.5, hard: 11, genius: 18 },
  scramble: { easy: 5, medium: 12, hard: 24 },
  memory: { easy: 3.5, medium: 5, hard: 8 },
  clash: { easy: 1.3, medium: 1.7, hard: 1.9 },
  hunt: { easy: 1.2, medium: 1.6, hard: 2.4 },
  odd: { easy: 2, medium: 3.5, hard: 6 },
  next: { easy: 5, medium: 9, hard: 18 },
};
/* Plays every answer that is due by now, so a bot keeps its pace even if the page was asleep. */
function botPlay(r, pid, kind, now) {
  const b = BOTS[kind],
    e = entry(r, pid),
    ev = [],
    wait = () => PACE[r.g][r.lv] * b.slow * 1000 * (0.6 + Math.random() * 0.8);
  if (!b || r.end) return ev;
  if (!e.next) e.next = r.start + 600 + wait();
  while (!e.fin && e.next <= now) {
    const t = e.next - r.start,
      bad = Math.random() < b.oops;
    let k = e.done,
      v;
    if (r.g === 'sudoku') {
      k = any([...r.sol].flatMap((c, i) => (c === e.grid[i] ? [] : [i])));
      v = bad ? (+r.sol[k] % SUDOKU[r.lv].n) + 1 : +r.sol[k];
    } else v = bad ? 'oops' : r.qs[k][1];
    ev.push(...applyMoves(r, pid, [[e.seq + 1, k, v, Math.round(t)]], now));
    e.next += wait() + (bad ? 2000 : 0);
  }
  return ev;
}
const award = (e, i) => (e.done ? POINTS[i] || 1 : 0);
const clock = (ms) => {
    const s = Math.max(0, ms) / 1000,
      m = Math.floor(s / 60);
    return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  },
  exact = (ms) => {
    const t = Math.floor(ms / 100);
    return `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}.${t % 10}`;
  };
if (typeof module !== 'undefined')
  module.exports = {
    splitTeams,
    teamPoints,
    teamProgress,
    BOTS,
    PACE,
    botPlay,
    GAMES,
    MAKE,
    WORDS,
    CANSKIP,
    SUDOKU,
    MATH,
    solve,
    makeSudoku,
    makeSums,
    newRound,
    entry,
    applyMoves,
    ranking,
    award,
    clock,
    exact,
  };
