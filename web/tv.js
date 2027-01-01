const $ = (i) => document.getElementById(i),
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/* S is saved in this browser, so refreshing the TV page mid-race loses nothing. */
let S = {
  pl: {},
  r: null,
  set: { sudoku: 'quick', len: 20 },
  mute: false,
  music: true,
  teams: false,
  tn: ['Team Blue', 'Team Red'],
  ts: [0, 0],
};
try {
  const o = JSON.parse(localStorage.locomo || 'null');
  if (o?.pl) S = { ...S, ...o, set: { ...S.set, ...o.set } };
} catch (_e) {}
for (const g in GAMES) if (!GAMES[g].levels[S.set[g]]) S.set[g] = Object.keys(GAMES[g].levels)[0];
let pick = '';
const save = () => {
  try {
    localStorage.locomo = JSON.stringify(S);
  } catch (_e) {}
};
const seen = {},
  kicked = {};
let live = true,
  okAt = Date.now();
const isBot = (p) => !!S.pl[p]?.bot,
  online = (p) => isBot(p) || Date.now() - (seen[p] || 0) < 8000,
  FACE =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#8fc4ff"/><circle cx="5" cy="4" r="2" fill="#35062c"/><circle cx="5" cy="10" r="3.5" fill="#35062c"/></svg>',
    ),
  av = (p) => `<img class="av" alt="" src="${S.pl[p]?.av || FACE}">`,
  nm = (p) => (S.pl[p] ? S.pl[p].n : 'Left the party');
const LV = (r) => GAMES[r.g].levels[r.lv],
  title = (r) => `${GAMES[r.g].name}: ${LV(r).name}`,
  rules = (r) => GAMES[r.g].rules.join(' ');

/* ---- sound ---- */
let ac;
const beep = (f, t = 0.12, d = 0, ty = 'triangle', v = 0.16) => {
  if (S.mute || ac?.state !== 'running') return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    s = ac.currentTime + d;
  o.type = ty;
  o.frequency.value = f;
  g.gain.setValueAtTime(v, s);
  g.gain.exponentialRampToValueAtTime(0.001, s + t);
  o.connect(g).connect(ac.destination);
  o.start(s);
  o.stop(s + t);
};
/* Browsers keep a page silent until someone clicks on it or presses a key. */
let woke = false;
const wake = () => {
  woke = ac?.state !== 'running';
  ac = ac || new AudioContext();
  if (woke) ac.resume();
};
addEventListener('pointerdown', wake);
addEventListener('keydown', wake);
/* Allowed straight away in some browsers, so try. */
try {
  ac = new AudioContext();
} catch (_e) {}
const mood = () => {
  const r = S.r;
  if (!live || !S.music) return null;
  if (!$('pod').hidden || r?.end) return 'party';
  if (!r) return 'lobby';
  return r.limit - (Date.now() - r.start) < 30000 ? 'rush' : 'race';
};
function playMusic() {
  const on = ac?.state === 'running';
  $('ah').hidden = on || !live || !S.music;
  if (on) Music.tick(ac, mood());
}
const tune = (a) => a.forEach((f, i) => beep(f, 0.3, i * 0.12));

/* ---- confetti ---- */
const fx = $('fx'),
  X = fx.getContext('2d');
let bits = [],
  running = 0;
function party(n) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  fx.width = innerWidth;
  fx.height = innerHeight;
  for (let i = 0; i < n; i++)
    bits.push({
      x: Math.random() * fx.width,
      y: -Math.random() * fx.height * 0.6,
      v: 2 + Math.random() * 4,
      s: 6 + Math.random() * 9,
      a: Math.random() * 6,
      c: any(['#e0115f', '#1557d6', '#0f8a43', '#fff', '#7a36f0', '#ff7a1a']),
    });
  if (!running) {
    running = 1;
    fall();
  }
}
function fall() {
  X.clearRect(0, 0, fx.width, fx.height);
  bits = bits.filter((b) => b.y < fx.height + 20);
  for (const b of bits) {
    b.y += b.v;
    b.a += 0.08;
    X.save();
    X.translate(b.x + Math.sin(b.a) * 14, b.y);
    X.rotate(b.a);
    X.fillStyle = b.c;
    X.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
    X.restore();
  }
  if (bits.length) requestAnimationFrame(fall);
  else running = 0;
}

/* ---- the fun bits ---- */
const pop = (e) => {
  e.classList.remove('hi');
  void e.offsetWidth;
  e.classList.add('hi');
};
/* One live commentary line. Big news stays up for a moment before small talk can replace it. */
let sayAt = 0;
const say = (a, big) => {
  if (!big && Date.now() < sayAt) return;
  sayAt = Date.now() + (big ? 3500 : 2000);
  $('say').textContent = any(a);
  pop($('say'));
};
const REACT = ['😂', '🔥', '👏', '🤯', '😭', '🍅', '💩', '❤️'],
  lastRx = {};
function react(p, i) {
  const now = Date.now();
  if (!REACT[i] || now - (lastRx[p] || 0) < 250 || $('rx').childElementCount > 40) return;
  lastRx[p] = now;
  const d = document.createElement('div');
  d.innerHTML = `<span>${REACT[i]}</span><small>${esc(nm(p))}</small>`;
  d.style.left = `${rnd(3, 88)}%`;
  $('rx').append(d);
  setTimeout(() => d.remove(), 3200);
  beep([520, 700, 880, 990, 300, 200, 140, 760][i], 0.14, 0, 'square', 0.05);
}
const streak = {},
  flop = {};
let leader = '';
function commentary(p, ev) {
  const n = nm(p);
  for (const x of ev) {
    if (x === 'ok') {
      flop[p] = 0;
      streak[p] = (streak[p] || 0) + 1;
      const e = S.r.p[p];
      e.best = Math.max(e.best || 0, streak[p]);
      if (streak[p] % 5 === 0)
        say(
          [
            `🔥 ${n} is on fire: ${streak[p]} in a row!`,
            `🔥 ${streak[p]} straight! Somebody check ${n} for a calculator!`,
          ],
          1,
        );
    }
    if (x === 'miss') {
      streak[p] = 0;
      flop[p] = (flop[p] || 0) + 1;
      say(
        flop[p] > 2
          ? [`🫠 ${n}, blink twice if you need help`, `🙈 ${n} is just guessing now`]
          : [`😬 Ouch, ${n}!`, `🙃 ${n} went with a bold choice`, `🍌 ${n} slips on a banana peel`],
      );
    }
    if (x === 'fin')
      say(
        [
          `🏁 ${n} is done! Everyone else, panic!`,
          `🛋️ ${n} finishes and sinks back into the couch`,
          `🏁 ${n} crosses the line!`,
        ],
        1,
      );
  }
  const top = ranking(S.r)[0];
  if (top?.done && top.pid !== leader) {
    if (leader && S.pl[leader])
      say([`🚀 ${nm(top.pid)} overtakes ${nm(leader)}!`, `👑 New leader: ${nm(top.pid)}!`], 1);
    leader = top.pid;
  }
}
/* Up to three silly awards for the results screen. */
function awards(r) {
  const a = ranking(r).filter((e) => S.pl[e.pid]),
    f = a.filter((e) => e.fin),
    o = [];
  if (a.length < 2) return o;
  for (let i = 1; i < f.length; i++)
    if (f[i].fin - f[i - 1].fin < 1500) {
      o.push([
        '📸',
        'Photo finish',
        `${nm(f[i - 1].pid)} beat ${nm(f[i].pid)} by ${((f[i].fin - f[i - 1].fin) / 1000).toFixed(1)}s`,
      ]);
      break;
    }
  const m = [...a].sort((x, y) => y.miss - x.miss)[0];
  if (m.miss > 1) o.push(['🍌', 'Banana peel award', `${nm(m.pid)}, ${m.miss} mistakes`]);
  const s = [...a].sort((x, y) => (y.best || 0) - (x.best || 0))[0];
  if (s.best > 4) o.push(['🔥', 'Hot streak', `${nm(s.pid)}, ${s.best} in a row`]);
  const c = f.find((e) => !e.miss && !e.skip);
  if (c) o.push(['🧼', 'Squeaky clean', `${nm(c.pid)}, no mistakes`]);
  if (f.length === a.length && f.length > 2) o.push(['🐢', 'Scenic route', nm(f[f.length - 1].pid)]);
  return o.slice(0, 3);
}

/* ---- teams ---- */
const teamOf = (p) => (S.pl[p] ? S.pl[p].team : undefined),
  size = (t) => Object.values(S.pl).filter((p) => p.team === t).length;
const seat = (p) => {
  if (S.teams && p.team === undefined) p.team = size(0) === size(1) ? rnd(0, 1) : size(0) < size(1) ? 0 : 1;
};
function shuffleTeams() {
  const a = Object.keys(S.pl),
    o = splitTeams(
      a.filter((p) => !isBot(p)),
      a.filter(isBot),
    );
  for (const p of a) S.pl[p].team = o[p];
  tune([392, 523, 659]);
  save();
  drawTot();
}
function toggleTeams() {
  S.teams = !S.teams;
  if (S.teams) {
    const a = Object.values(S.pl);
    if (a.some((p) => p.team === undefined)) return shuffleTeams();
  }
  save();
  drawTot();
}
function renameTeam(t) {
  const n = (prompt('Team name', S.tn[t]) || '').replace(/\s+/g, ' ').trim().slice(0, 18);
  if (n && n !== S.tn[1 - t]) {
    S.tn[t] = n;
    save();
    drawTot();
  }
}

/* ---- bots ---- */
const BOTNAMES = [
  'Couch Potato',
  'Sofa Loren',
  'Bean Bag Bob',
  'Remote Rita',
  'Cushion Carl',
  'Snack Attack',
  'Recliner Ron',
  'Pillow Fighter',
];
const robot = (c) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${c}"/><path d="M48 12v16" stroke="#35062c" stroke-width="5"/><circle cx="48" cy="12" r="6" fill="#e0115f"/><rect x="18" y="27" width="60" height="50" rx="13" fill="#e8ecf5" stroke="#35062c" stroke-width="5"/><circle cx="36" cy="47" r="8" fill="#35062c"/><circle cx="60" cy="47" r="8" fill="#35062c"/><circle cx="33" cy="44" r="3" fill="#fff"/><circle cx="57" cy="44" r="3" fill="#fff"/><path d="M34 64h28" stroke="#35062c" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/></svg>`,
  );
const bots = () => Object.keys(S.pl).filter(isBot),
  MAXBOTS = 6;
function addBot(kind) {
  if (bots().length >= MAXBOTS) return;
  const used = new Set(Object.values(S.pl).map((p) => p.n.toLowerCase())),
    n = any(BOTNAMES.filter((x) => !used.has(x.toLowerCase())));
  const b = (S.pl[`bot-${Date.now().toString(36)}${rnd(100, 999)}`] = {
    n,
    bot: kind,
    pts: 0,
    wins: 0,
    av: robot(any(['#ffc21a', '#3fe0d0', '#ff8fb8', '#8fc4ff', '#b79bff', '#8be08b'])),
  });
  seat(b);
  beep(330, 0.1, 0, 'square', 0.06);
  beep(494, 0.14, 0.1, 'square', 0.06);
  save();
  drawTot();
}
function playBots(now) {
  for (const p of bots())
    if (S.r.p[p]) {
      const ev = botPlay(S.r, p, S.pl[p].bot, now);
      if (ev.length) hear(p, ev);
    }
}

/* ---- phones ---- */
function msg(pid, m) {
  if (isBot(pid)) return;
  seen[pid] = Date.now();
  let p = S.pl[pid];
  if (m.t === 'hi') {
    let n = String(m.n || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 16);
    if (!n) return;
    const used = (x) => Object.entries(S.pl).some(([k, o]) => k !== pid && o.n.toLowerCase() === x.toLowerCase());
    if (used(n)) {
      let i = 2;
      while (used(`${n.slice(0, 13)} ${i}`)) i++;
      n = `${n.slice(0, 13)} ${i}`;
    }
    delete kicked[pid];
    if (!p) {
      p = S.pl[pid] = { n, pts: 0, wins: 0 };
      seat(p);
      beep(660);
      beep(880, 0.12, 0.1);
    } else p.n = n;
    drawTot();
  } else if (!p) return;
  else if (m.t === 'av' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,20000}$/.test(m.d || '')) {
    p.av = m.d;
    drawTot();
  } else if (m.t === 'rx') react(pid, m.i);
  else if (m.t === 'mv' && S.r && m.r === S.r.id) {
    hear(pid, applyMoves(S.r, pid, m.m, Date.now()));
  }
}
function hear(pid, ev) {
  if (ev.length) commentary(pid, ev);
  if (ev.includes('fin')) {
    tune([523, 659, 784, 1047]);
    party(60);
  } else if (ev.includes('ok')) beep(880, 0.06, 0, 'sine', 0.05);
}
function stateFor(pid) {
  const p = S.pl[pid];
  if (!p) return { n: null, k: kicked[pid] ? 1 : 0 };
  const o = {
      n: p.n,
      a: p.av ? 1 : 0,
      pt: p.pts,
      x: 'lobby',
      ...(S.teams && p.team !== undefined ? { tc: p.team, tn: S.tn[p.team] } : {}),
    },
    r = S.r;
  if (!r) return o;
  const now = Date.now(),
    e = r.end ? r.p[pid] : entry(r, pid),
    rk = ranking(r),
    i = rk.findIndex((x) => x.pid === pid);
  const row = (x, k) => [
      `${k + 1}. ${nm(x.pid)}`,
      x.fin ? exact(x.fin) : `${x.done}/${r.total}`,
      x.pid === pid ? 1 : 0,
    ],
    lb = () => {
      const a = rk.map(row),
        b = a.slice(0, 8);
      if (i > 7) b.push(a[i]);
      return b;
    };
  if (r.end)
    return {
      ...o,
      x: 'res',
      r: r.id,
      q: e ? e.seq : 0,
      l: r.start - now,
      rk: i + 1,
      w: i < 0 ? 0 : award(rk[i], i),
      tp: r.tm && p.team !== undefined ? [r.tp[p.team], Math.sign(r.tp[p.team] - r.tp[1 - p.team])] : 0,
      lb: lb(),
    };
  Object.assign(o, { r: r.id, g: r.g, q: e.seq, l: r.start - now, lim: r.limit, rk: i + 1, of: rk.length });
  if (e.fin) return { ...o, x: 'done', ft: exact(e.fin), lb: lb() };
  Object.assign(o, { x: now < r.start ? 'count' : 'play', m: title(r), h: rules(r) });
  if (r.g !== 'sudoku') return { ...o, d: e.done, qs: r.qs };
  const b = [];
  for (let k = 0; k < r.sol.length; k++) if (e.grid[k] !== '0' && e.grid[k] !== r.sol[k]) b.push(k);
  return { ...o, z: [LV(r).n, LV(r).h, LV(r).w], pz: r.puz, c: e.grid, b, tt: r.total, mi: e.miss };
}
let busy = 0;
async function push() {
  if (busy || !live) return;
  busy = 1;
  try {
    const L = ['*\t{"n":null}'];
    for (const id of Object.keys({ ...S.pl, ...kicked }))
      if (!isBot(id) && (Date.now() - (seen[id] || 0) < 60000 || !seen[id]))
        L.push(`${id}\t${JSON.stringify(stateFor(id))}`);
    const r = await fetch('h', { method: 'POST', body: L.join('\n') });
    if (!r.ok) throw 0;
    const t = await r.text();
    okAt = Date.now();
    for (const l of t.split('\n')) {
      const i = l.indexOf('\t');
      if (i > 0) {
        let m;
        try {
          m = JSON.parse(l.slice(i + 1));
        } catch (_e) {
          continue;
        }
        msg(l.slice(0, i), m || {});
      }
    }
  } catch (_e) {}
  busy = 0;
}

/* ---- rounds ---- */
function start(g, lv, len) {
  if (!Object.keys(S.pl).length) return;
  S.r = newRound(g, lv, len, Date.now());
  S.r.tm = S.teams;
  leader = '';
  for (const k in streak) delete streak[k];
  for (const k in flop) delete flop[k];
  for (const p in S.pl) if (online(p)) entry(S.r, p);
  save();
  view();
}
function finish() {
  const r = S.r;
  if (!r || r.end) return;
  bots().forEach((p, i) => setTimeout(() => react(p, rnd(0, 7)), 900 + i * 600));
  r.end = Date.now();
  r.aw = awards(r);
  if (r.tm) {
    r.tp = teamPoints(r, teamOf);
    S.ts = S.ts.map((x, t) => x + r.tp[t]);
  }
  ranking(r).forEach((e, i) => {
    const p = S.pl[e.pid];
    if (p) {
      p.pts += award(e, i);
      if (!i && e.done) p.wins++;
    }
  });
  save();
  view();
  party(260);
  tune([523, 523, 659, 784, 1047, 1319]);
}
function home() {
  pick = '';
  S.r = null;
  save();
  view();
}

/* ---- the podium: who is winning the whole party ---- */
function podium() {
  const a = Object.values(S.pl).sort((x, y) => y.pts - x.pts),
    place = (p) => a.findIndex((x) => x.pts === p.pts) + 1,
    top = a.filter((p) => p.pts).slice(0, 3),
    won = a.filter((p) => p.pts && p.pts === a[0].pts),
    face = (p) => `<img class="av" alt="" src="${p.av || FACE}">`,
    wins = (p) => (p.wins ? `<small>${p.wins} win${p.wins > 1 ? 's' : ''}</small>` : ''),
    names = new Intl.ListFormat('en').format(won.map((p) => p.n));
  $('ph').textContent = !won.length
    ? 'The podium is empty!'
    : won.length > 3
      ? `Congrats! A ${won.length}-way tie!`
      : `Congrats, ${names}!`;
  const [x, y] = S.ts;
  $('pt').textContent = !won.length
    ? 'Play a game and claim the top step.'
    : S.teams && x + y
      ? x === y
        ? `The teams are tied at ${x}.`
        : `${S.tn[+(y > x)]} leads, ${Math.max(x, y)} to ${Math.min(x, y)}.`
      : won.length > 1
        ? 'Too close to call. One more game?'
        : 'Ruler of the couch, keeper of the remote.';
  $('ps').innerHTML = [1, 0, 2]
    .filter((i) => top[i])
    .map(
      (i) =>
        `<div class="s${i}">${i ? '' : '<span class="crown">👑</span>'}${face(top[i])}<b>${esc(top[i].n)}</b><div class="d">${place(top[i])}<span>${top[i].pts} points</span>${wins(top[i])}</div></div>`,
    )
    .join('');
  $('pl').innerHTML = a
    .filter((p) => !top.includes(p))
    .map((p) => `<span>${place(p)}. ${face(p)}${esc(p.n)} <b>${p.pts}</b></span>`)
    .join('');
  $('pod').hidden = false;
  document.querySelector('main').inert = true;
  $('pc').focus();
  if (won.length) {
    party(260);
    tune([523, 659, 784, 1047, 784, 1047]);
  }
}
function closePodium() {
  $('pod').hidden = true;
  document.querySelector('main').inert = false;
  document.querySelector('[data-do="podium"]')?.focus();
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('pod').hidden) closePodium();
});

/* ---- drawing ---- */
const chips = (k, o) =>
    `<div class="ch" role="group">${Object.entries(o)
      .map(([v, l]) => `<button data-set="${k}" data-v="${v}" aria-pressed="${String(S.set[k]) === v}">${l}</button>`)
      .join('')}</div>`,
  names = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.name]));
const mini = (_c, a) =>
    `<div class="mg">${a.map((x) => `<i${x[0] === '*' ? ' class="h"' : ''}>${x.replace('*', '')}</i>`).join('')}</div>`,
  big = (s) => [...s].map((x) => `<b>${x}</b>`).join('');
const ART = {
    sudoku: ['#7a36f0,#8f52ff', mini(3, ['5', '', '8', '', '*7', '', '1', '', '9'])],
    math: ['#12a594,#35c4b3', big('+×−÷')],
    scramble: ['#e0115f,#f2397f', big('OWRD')],
    memory: ['#1557d6,#3474f0', mini(3, ['', '*', '', '*', '', '*', '', '*', ''])],
    clash: ['#35062c,#4d1341', '<b style="color:#4d8dff">RED</b>'],
    hunt: ['#0f8a43,#25a75c', mini(3, ['4', '*1', '8', '6', '3', '*2', '7', '5', '9'])],
    odd: ['#ff7a1a,#ff9442', mini(3, ['😀', '😀', '😀', '😀', '*🙃', '😀', '😀', '😀', '😀'])],
    next: ['#b3261e,#d3423a', '<b>2</b><b>4</b><b>8</b><b>?</b>'],
  },
  art = (g) =>
    `<div class="art" style="--c1:${ART[g][0].split(',')[0]};--c2:${ART[g][0].split(',')[1]}">${ART[g][1]}</div>`;
function drawGames() {
  const g = GAMES[pick];
  $('gs').hidden = !!g;
  $('pk').hidden = !g;
  $('tt').textContent = g ? g.name : '';
  $('tt').hidden = !g;
  $('lg').hidden = !!g;
  $('su').hidden = $('bd').hidden = false;
  if (g)
    $('pk').innerHTML =
      `${art(pick)}<div class="in"><ul>${g.rules.map((x) => `<li>${x}</li>`).join('')}</ul><h2>Difficulty</h2>${chips(pick, names(g.levels))}<p class="sb">${g.levels[S.set[pick]].sub}</p>${pick === 'math' ? chips('len', { 10: '10 sums', 20: '20 sums', 30: '30 sums' }) : ''}<div class="row"><button class="st" data-go="${pick}">Start</button><button class="q" data-pick="">All games</button></div></div>`;
  else
    $('gs').innerHTML = Object.entries(GAMES)
      .map(
        ([k, x]) =>
          `<button class="card gm" data-pick="${k}">${art(k)}<span class="in"><span class="d">${x.name}</span><span>${x.line}</span></span></button>`,
      )
      .join('');
  drawTot();
}
let totK = '';
function drawTot() {
  const a = Object.entries(S.pl).sort((x, y) => y[1].pts - x[1].pts),
    pill = ([p, o], i) =>
      `<span class="${online(p) ? '' : 'off'}">${av(p)}${i === 0 && o.pts ? '🏆 ' : ''}${S.teams ? `<button class="sw" data-sw="${esc(p)}" title="Switch team">${esc(o.n)}</button>` : esc(o.n)} ${o.bot ? `<button class="lv" data-lv="${esc(p)}" title="Change level">${BOTS[o.bot].name}</button>` : ''}<b>${o.pts}</b><button data-kick="${esc(p)}" aria-label="Remove ${esc(o.n)}">✖</button></span>`,
    box = (t) =>
      `<div class="tb t${t}"><div class="top"><button class="tn d" data-tn="${t}" title="Rename">${esc(S.tn[t])}</button><span class="d">${S.ts[t]}</span></div><div class="ps">${a.map((x, i) => (x[1].team === t ? pill(x, i) : '')).join('')}</div></div>`,
    h = !a.length
      ? '<p>The couch is empty! Scan the code and grab the best seat, or add a bot.</p>'
      : S.teams
        ? box(0) + box(1)
        : a.map(pill).join('');
  if (h !== totK) {
    totK = h;
    $('tot').innerHTML = h;
    $('tot').className = S.teams && a.length ? 'two' : '';
  }
  $('tm').textContent = S.teams ? 'Teams: on' : 'Teams: off';
  $('sh').hidden = !S.teams;
  document.querySelectorAll('[data-bot]').forEach((b) => (b.disabled = bots().length >= MAXBOTS));
  document.querySelectorAll('[data-go]').forEach((b) => {
    b.disabled = !a.length;
    b.title = a.length ? '' : 'Someone needs to join first, or add a bot';
  });
}
const gridHtml = (r, sol) => {
  const { n, h, w } = LV(r);
  return `<div id="bg" style="grid-template:repeat(${n},1fr)/repeat(${n},1fr);font-size:min(${30 / n}vh,${20 / n}vw)">${[...(sol ? r.sol : r.puz)].map((v, i) => `<i class="${r.puz[i] !== '0' ? 'gv' : ''}${((i % n) + 1) % w === 0 && i % n < n - 1 ? ' br' : ''}${(((i / n) | 0) + 1) % h === 0 && ((i / n) | 0) < n - 1 ? ' bb' : ''}">${v === '0' ? '' : v}</i>`).join('')}</div>`;
};
function view() {
  const r = S.r;
  $('hub').hidden = !!r;
  $('race').hidden = $('ctl').hidden = !r;
  $('cnt').hidden = true;
  $('lb').innerHTML = '';
  rowsEl = {};
  if (!r) {
    drawGames();
    return;
  }
  $('tt').textContent = title(r);
  $('tt').hidden = false;
  $('lg').hidden = $('su').hidden = $('bd').hidden = true;
  $('race').className = r.g === 'sudoku' ? '' : 'solo';
  $('lt').textContent = r.end ? 'Final result' : 'Live leaderboard';
  if (r.end) {
    const w = ranking(r)[0],
      ok = w?.done;
    $('side').innerHTML =
      (ok
        ? `<div id="win" class="d"><img class="t" src="trophy.webp" alt="">${av(w.pid)}<span>${esc(nm(w.pid))} wins!</span></div>`
        : '<h2>Nobody scored</h2>') +
      (r.g === 'sudoku'
        ? gridHtml(r, 1)
        : ok
          ? `<p>${w.fin ? `${r.total} ${GAMES[r.g].unit} in ${exact(w.fin)}, or ${(w.fin / 1000 / r.total).toFixed(1)} seconds each` : `${w.done} of ${r.total} right`}</p>`
          : '');
  } else
    $('side').innerHTML =
      `<div class="d" id="ck"></div><p id="cs"></p>${r.g === 'sudoku' ? gridHtml(r) : `<p>${r.total} ${GAMES[r.g].unit} to finish</p>`}`;
  $('ctl').innerHTML = r.end
    ? '<button data-do="again">Play again</button><button class="q" data-do="home">All games and levels</button><button class="q" data-do="podium">🏆 Leaderboard</button>' +
      (r.aw || []).map(([e, t, x]) => `<span class="aw">${e} <b>${t}:</b> ${esc(x)}</span>`).join('')
    : '<button data-do="end">End round now</button><button class="q" data-do="home">Cancel round</button>';
  $('ch').textContent = title(r);
  $('cp').textContent = rules(r);
  lastN = 0;
  $('say').textContent = '';
  if (r.end)
    say(
      [
        ranking(r).some((e) => e.done)
          ? r.tm && r.tp[0] !== r.tp[1]
            ? `🎉 ${S.tn[+(r.tp[1] > r.tp[0])]} takes it!`
            : `🛋️ The couch salutes ${nm(ranking(r)[0].pid)}!`
          : '🦗 Crickets...',
      ],
      1,
    );
  tick();
}
let rowsEl = {},
  lastN = 0;
/* Once every connected person is done, nobody has to sit and watch the bots. With only bots playing, they all finish. */
const roundOver = (e) => {
  const all = e.filter(([p]) => online(p)),
    people = all.filter(([p]) => !isBot(p));
  return (people.length ? people : all).every(([, x]) => x.fin);
};
let tsK = '';
function drawTs(r) {
  $('ts').hidden = !r.tm;
  if (!r.tm) return;
  const v = r.end ? r.tp : teamProgress(r, teamOf),
    h = S.tn
      .map(
        (n, t) =>
          `<div class="t${t}" style="--w:${r.end ? 100 : v[t]}%"><span>${r.end && v[t] > v[1 - t] ? '🏆 ' : ''}${esc(n)}</span><span>${r.end ? `+${v[t]}` : `${v[t]}% done`}</span></div>`,
      )
      .join('');
  if (h !== tsK || !$('ts').childElementCount) {
    tsK = h;
    $('ts').innerHTML = h;
  }
}
function drawLb() {
  drawTs(S.r);
  const r = S.r,
    a = ranking(r),
    box = $('lb'),
    H = Math.min(78, Math.max(34, (box.clientHeight || 400) / Math.max(a.length, 1)));
  box.style.minHeight = `${Math.max(340, a.length * 34)}px`;
  for (const k in rowsEl)
    if (!a.some((e) => e.pid === k)) {
      rowsEl[k].remove();
      delete rowsEl[k];
    }
  a.forEach((e, i) => {
    let n = rowsEl[e.pid];
    if (!n) {
      n = rowsEl[e.pid] = document.createElement('div');
      n.innerHTML =
        '<span class="d rk"></span><span class="nm"></span><div class="tr"><i></i></div><div class="rt"></div>';
      n.querySelector('i').innerHTML = av(e.pid);
      box.append(n);
    }
    const im = n.querySelector('img'),
      src = (S.pl[e.pid] && S.pl[e.pid].av) || FACE;
    if (im.getAttribute('src') !== src) im.src = src;
    n.className =
      'ln' +
      (S.teams && teamOf(e.pid) !== undefined ? ` a${teamOf(e.pid)}` : e.fin ? ' fin' : '') +
      (online(e.pid) || r.end ? '' : ' off');
    n.style.height = `${H}px`;
    n.style.fontSize = `${Math.min(1, H / 46)}em`;
    n.style.transform = `translateY(${i * H}px)`;
    n.children[0].textContent = i + 1;
    n.children[1].textContent = nm(e.pid);
    n.querySelector('.tr i').style.width = `${(e.done / r.total) * 100}%`;
    const miss = e.miss ? `${e.miss} mistake${e.miss > 1 ? 's' : ''}` : '',
      pts = r.end ? `+${award(e, i)} points` : '';
    const t = `${e.fin ? exact(e.fin) : `${e.done}/${r.total}`}<small>${[pts, miss, e.skip ? `${e.skip} skipped` : ''].filter(Boolean).join(', ')}</small>`;
    if (n.dataset.t !== t) {
      n.dataset.t = t;
      n.children[3].innerHTML = t;
    }
  });
}
function tick() {
  $('warn').hidden = Date.now() - okAt < 4000;
  const r = S.r;
  if (!r) {
    drawTot();
    return;
  }
  const now = Date.now();
  if (!r.end) {
    if (now < r.start) {
      const n = Math.ceil((r.start - now) / 1000);
      $('cnt').hidden = false;
      $('cn').textContent = n;
      if (n !== lastN) {
        lastN = n;
        pop($('cn'));
        if (n < 4) beep(440, 0.15);
      }
    } else {
      playBots(now);
      if (!$('cnt').hidden) {
        $('cnt').hidden = true;
        if (lastN) beep(880, 0.5);
      }
      const e = Object.entries(r.p),
        left = r.limit - (now - r.start),
        f = e.filter((x) => x[1].fin).length;
      $('ck').textContent = clock(now - r.start);
      $('ck').className = `d${left < 30000 ? ' low' : ''}`;
      $('cs').textContent = `${f} of ${e.length} finished. ${clock(left)} left.`;
      if (left < -1500 || (f && roundOver(e))) {
        finish();
        return;
      }
    }
  }
  drawLb();
}

/* Flicks through the games like a slot machine, then opens one. */
let spin = 0;
function lucky() {
  if (spin || S.r) return;
  spin = 1;
  pick = '';
  drawGames();
  const c = [...document.querySelectorAll('[data-pick]')],
    end = rnd(12, 19);
  let i = 0;
  (function go() {
    if (S.r || pick || !c[0].isConnected) {
      spin = 0;
      return;
    }
    c.forEach((x, k) => x.classList.toggle('lk', k === i % c.length));
    beep(400 + i * 25, 0.06);
    if (i++ < end) setTimeout(go, 50 + i * i * 0.8);
    else
      setTimeout(() => {
        spin = 0;
        if (!S.r && !pick) {
          pick = c[end % c.length].dataset.pick;
          drawGames();
          tune([523, 659, 784]);
        }
      }, 500);
  })();
}
document.onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.pick !== undefined) {
    pick = d.pick;
    drawGames();
  } else if (d.set) {
    S.set[d.set] = d.set === 'len' ? +d.v : d.v;
    save();
    drawGames();
    const n = document.querySelector(`[data-set="${d.set}"][data-v="${d.v}"]`);
    if (n) n.focus();
  } else if (d.go) start(d.go, S.set[d.go], S.set.len);
  else if (d.do === 'end') finish();
  else if (d.do === 'podium') podium();
  else if (d.do === 'close') closePodium();
  else if (d.do === 'home') home();
  else if (d.do === 'again') start(S.r.g, S.r.lv, S.r.total);
  else if (d.bot) addBot(d.bot);
  else if (d.lv) {
    const k = Object.keys(BOTS),
      o = S.pl[d.lv];
    o.bot = k[(k.indexOf(o.bot) + 1) % k.length];
    save();
    drawTot();
  } else if (d.sw) {
    const o = S.pl[d.sw];
    o.team = 1 - o.team;
    save();
    drawTot();
  } else if (d.tn) renameTeam(+d.tn);
  else if (b.id === 'tm') toggleTeams();
  else if (b.id === 'sh') shuffleTeams();
  else if (d.kick) {
    const b = isBot(d.kick);
    if (b || confirm(`Remove ${nm(d.kick)} and their points?`)) {
      delete S.pl[d.kick];
      if (!b) kicked[d.kick] = 1;
      save();
      drawTot();
    }
  } else if (b.id === 'rz') {
    if (confirm('Set everyone back to 0 points?')) {
      for (const p in S.pl) {
        S.pl[p].pts = 0;
        S.pl[p].wins = 0;
      }
      S.ts = [0, 0];
      save();
      drawTot();
    }
  } else if (b.id === 'su') lucky();
  else if (d.snd) {
    const on = d.snd === 'music' ? S.music : !S.mute;
    // The very first click only starts the sound that the browser was holding back.
    if (on && woke) return;
    if (d.snd === 'music') S.music = !on;
    else S.mute = on;
    save();
    mute();
  } else if (b.id === 'fs') {
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  }
};
/* Music and sound effects each have their own button. */
function mute() {
  for (const b of document.querySelectorAll('[data-snd]'))
    b.textContent =
      b.dataset.snd === 'music' ? `🎵 Music: ${S.music ? 'on' : 'off'}` : `🔊 Sounds: ${S.mute ? 'off' : 'on'}`;
  playMusic();
}
function addr() {
  fetch('ip')
    .then((r) => r.text())
    .then((u) => {
      u = `http://${u}`;
      if ($('url').textContent === u) return;
      $('url').textContent = u;
      const q = qrcode(0, 'M');
      q.addData(u);
      q.make();
      $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 12, scalable: true });
    })
    .catch(() => {});
}
/* Only one TV page may be in charge, or the two would split the phones' messages. The newest one wins. */
const bc = new BroadcastChannel('locomo');
bc.postMessage('mine');
bc.onmessage = () => {
  live = false;
  $('msg').hidden = false;
  $('msg').innerHTML =
    '<h2>The TV screen is open in another tab</h2><button onclick="location.reload()">Use this one instead</button>';
};
mute();
addr();
setInterval(addr, 10000);
view();
setInterval(() => {
  if (live) push();
}, 250);
setInterval(() => {
  if (live) tick();
}, 200);
setInterval(() => {
  if (live) save();
}, 1000);
setInterval(playMusic, 80);
