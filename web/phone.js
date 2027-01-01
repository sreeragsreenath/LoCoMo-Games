const $ = (i) => document.getElementById(i),
  M = $('m');
let id,
  name = '',
  q = [],
  st = {},
  key = '',
  fails = 0,
  ed = 0,
  hello = 0,
  joining = 0,
  R = null;
try {
  id = localStorage.pid;
  name = localStorage.pname || '';
} catch (_e) {}
if (!id) {
  id = `p${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  try {
    localStorage.pid = id;
  } catch (_e) {}
}
/* profile pictures: a cropped selfie or a drawn face, 96px, kept on this device */
function avFace() {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const x = c.getContext('2d'),
    R = Math.random,
    P = (a) => a[(R() * a.length) | 0],
    el = (a, b, r, s, f) => {
      x.fillStyle = f;
      x.beginPath();
      x.ellipse(a, b, r, s, 0, 0, 7);
      x.fill();
    };
  x.fillStyle = P(['#ffc21a', '#3fe0d0', '#ff8fb8', '#8fc4ff', '#b79bff', '#8be08b', '#ff9f5a']);
  x.fillRect(0, 0, 96, 96);
  const sk = P(['#ffdcc0', '#f3c19a', '#d99e6e', '#b57a4c', '#8a5633', '#5e3a22']),
    h = P(['#1b1216', '#3b2314', '#7a4320', '#d99a2b', '#c8401f', '#e0e0ea', '#e0115f', '#4b2bd0']),
    st = (R() * 5) | 0,
    top = P(['#e0115f', '#1557d6', '#0f8a43', '#ff7a1a', '#35062c']);
  if (st === 1) el(48, 56, 31, 34, h);
  if (st === 2) {
    el(20, 62, 12, 24, h);
    el(76, 62, 12, 24, h);
  }
  el(48, 104, 36, 26, top);
  x.fillStyle = sk;
  x.fillRect(40, 66, 16, 16);
  el(48, 48, 24, 27, sk);
  el(24, 50, 5, 7, sk);
  el(72, 50, 5, 7, sk);
  x.fillStyle = h;
  x.beginPath();
  if (st === 4) {
    for (let i = 0; i < 7; i++) el(26 + i * 7.4, 26 - Math.sin((i / 6) * 3.14) * 9, 9, 9, h);
  } else {
    x.arc(48, 42, 25, Math.PI, 0);
    x.quadraticCurveTo(60 + R() * 10, 26 + R() * 8, 48, 31);
    x.quadraticCurveTo(34, 34, 23, 42);
    x.fill();
  }
  const e = (R() * 4) | 0;
  if (e === 0) {
    x.strokeStyle = '#201018';
    x.lineWidth = 3;
    for (const a of [38, 58]) {
      x.beginPath();
      x.arc(a, 51, 4.5, Math.PI, 0);
      x.stroke();
    }
  } else
    for (const a of [38, 58]) {
      el(a, 49, 4.6, 5.4, '#fff');
      el(a + 1, 50, 2.6, 3.2, '#201018');
    }
  if (e === 2) {
    x.strokeStyle = '#201018';
    x.lineWidth = 2.6;
    for (const a of [38, 58]) {
      x.beginPath();
      x.arc(a, 49, 8.5, 0, 7);
      x.stroke();
    }
    x.beginPath();
    x.moveTo(46.5, 49);
    x.lineTo(49.5, 49);
    x.stroke();
  }
  if (e === 3) {
    x.fillStyle = '#201018';
    x.fillRect(27, 43, 19, 12);
    x.fillRect(50, 43, 19, 12);
    x.fillRect(40, 44, 16, 4);
  }
  x.fillStyle = x.strokeStyle = '#8a1f2f';
  x.lineWidth = 3;
  x.beginPath();
  if (R() < 0.5) {
    x.arc(48, 59, 8, 0, Math.PI);
    x.fill();
  } else {
    x.arc(48, 57, 9, 0.25, Math.PI - 0.25);
    x.stroke();
  }
  const t = (R() * 4) | 0;
  if (t === 0) {
    x.fillStyle = top;
    x.beginPath();
    x.moveTo(30, 25);
    x.lineTo(50, -2);
    x.lineTo(68, 25);
    x.fill();
    el(50, 3, 5, 5, '#fff');
  }
  if (t === 1) {
    x.fillStyle = '#ffc21a';
    x.strokeStyle = '#8a5a00';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(28, 25);
    x.lineTo(26, 6);
    x.lineTo(38, 15);
    x.lineTo(48, 2);
    x.lineTo(58, 15);
    x.lineTo(70, 6);
    x.lineTo(68, 25);
    x.closePath();
    x.fill();
    x.stroke();
  }
  return c.toDataURL('image/jpeg', 0.85);
}
function avPhoto(f, ok, no) {
  const u = URL.createObjectURL(f),
    i = new Image();
  i.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const s = Math.min(i.naturalWidth, i.naturalHeight),
      x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.translate(96, 0);
    x.scale(-1, 1); /* mirror the selfie */
    x.drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2.4, s, s, 0, 0, 96, 96);
    URL.revokeObjectURL(u);
    ok(c.toDataURL('image/jpeg', 0.82));
  };
  i.onerror = () => {
    URL.revokeObjectURL(u);
    no();
  };
  i.src = u;
}
let pic = '';
try {
  pic = localStorage.ppic || '';
} catch (_e) {}
if (!pic) pic = avFace();
const keepPic = () => {
  try {
    localStorage.ppic = pic;
  } catch (_e) {}
};
keepPic();
const keepName = (v) => {
    name = v;
    try {
      localStorage.pname = v;
    } catch (_e) {}
  },
  buzz = (p) => {
    try {
      navigator.vibrate?.(p);
    } catch (_e) {}
  };
const setPic = (d) => {
  pic = d;
  keepPic();
  document.querySelectorAll('.mypic').forEach((i) => (i.src = d));
  if (st.n) send({ t: 'av', d });
};
$('f').onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) avPhoto(f, setPic, () => M.append(el('p', 'That picture did not open. Try another.')));
};
const el = (t, x, c, f) => {
  const e = document.createElement(t);
  if (x !== undefined) e.textContent = x;
  if (c) e.className = c;
  if (f) e.onclick = f;
  return e;
};
/* game keys react on touch, not on release, so fast typing feels instant */
const tap = (b, f) => {
  b.onpointerdown = (e) => {
    if (e.button) return;
    e.preventDefault();
    f();
  };
  b.onclick = (e) => {
    if (!e.detail) f();
  };
  return b;
};
const picBox = () => {
  const d = el('div'),
    i = el('img', undefined, 'pic mypic');
  i.src = pic;
  i.alt = 'Your picture';
  const t = el('div', undefined, 'two');
  t.append(
    el('button', 'Take a selfie', '', () => $('f').click()),
    el('button', 'New face', '', () => setPic(avFace())),
  );
  d.append(i, t);
  return d;
};
const mascot = () => $('mt').content.firstElementChild.cloneNode(true);
/* emoji to throw at the TV: the order matches REACT in index.html */
const RX = ['😂', '🔥', '👏', '🤯', '😭', '🍅', '💩', '❤️'];
let rxAt = 0;
const rxBar = () => {
  const w = el('div'),
    b = el('div', undefined, 'rx');
  RX.forEach((x, i) => {
    const k = tap(el('button', x), () => {
      if (Date.now() - rxAt < 260) return;
      rxAt = Date.now();
      buzz(15);
      send({ t: 'rx', i });
    });
    k.setAttribute('aria-label', `Throw ${x}`);
    b.append(k);
  });
  w.append(el('p', 'Throw something at the TV'), b);
  return w;
};
const mmss = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  },
  nth = (n) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');
const send = (o) => {
  q.push(o);
  poll();
};
let on = 0,
  again = 0;
async function poll() {
  if (on) {
    again = 1;
    return;
  }
  on = 1;
  again = 0;
  let o = q.shift();
  if (!o && st.n === null && name && !hello && !st.k) {
    hello = 1;
    o = { t: 'hi', n: name };
  }
  if (!o && R) {
    const m = R.mv.filter((x) => x[0] > R.ack).slice(0, 100);
    if (m.length) o = { t: 'mv', r: R.id, m };
  }
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 4000);
  try {
    const r = await fetch(`/p?id=${id}`, { method: 'POST', body: JSON.stringify(o || {}), signal: c.signal });
    st = await r.json();
    fails = 0;
  } catch (_e) {
    fails++;
    if (o && o.t !== 'mv') q.unshift(o);
  }
  clearTimeout(t);
  on = 0;
  if (st.r) {
    if (!R || R.id !== st.r) {
      R = { id: st.r, ack: st.q, seq: st.q, mv: [], t0: Infinity, nt: {}, sel: -1, lock: 0, buf: '' };
      key = '';
    }
    R.ack = st.q;
    R.mv = R.mv.filter((x) => x[0] > R.ack);
    if (!fails) R.t0 = Math.min(R.t0, Date.now() + st.l);
  } else if (st.x) R = null;
  draw();
  if ((again || q.length) && !fails) setTimeout(poll, 60);
}
const move = (k, v) => {
  R.mv.push([++R.seq, k, v, Math.max(0, Date.now() - R.t0)]);
  poll();
};
const screen = (k, mid, f) => {
  if (key === k) return;
  key = k;
  M.className = mid ? 'mid' : '';
  M.replaceChildren(...f());
  M.scrollTop = 0;
};
function head() {
  document.body.className = st.n && st.tc !== undefined ? `t${st.tc}` : '';
  const k = st.n ? st.n + (st.tn ? ` · ${st.tn}` : '') : '';
  if ($('h1').dataset.k !== k) {
    $('h1').dataset.k = k;
    $('h1').textContent = '';
    if (k) {
      const i = el('img', undefined, 'mypic');
      i.src = pic;
      i.alt = '';
      $('h1').append(i);
    }
    $('h1').append(k || 'LoCoMo Games');
  }
  $('h2').textContent = !st.n
    ? ''
    : (st.x === 'play' || st.x === 'done') && st.rk
      ? `${nth(st.rk)} of ${st.of}`
      : `${st.pt || 0} points`;
}
function board(rows) {
  const o = el('ol');
  for (const [a, b, me] of rows) {
    const l = el('li', undefined, me ? 'me' : '');
    l.append(el('span', a), el('span', b));
    o.append(l);
  }
  return o;
}
function form() {
  const i = el('input');
  i.maxLength = 16;
  i.placeholder = 'Your name';
  i.setAttribute('aria-label', 'Your name');
  i.value = name;
  i.autocomplete = 'off';
  const f = () => {
    const v = i.value.replace(/\s+/g, ' ').trim();
    if (!v) {
      i.focus();
      return;
    }
    keepName(v);
    ed = 0;
    joining = Date.now();
    send({ t: 'hi', n: v });
    send({ t: 'av', d: pic });
  };
  i.onkeydown = (e) => {
    if (e.key === 'Enter') f();
  };
  return [
    ...(ed ? [] : [mascot()]),
    el('h1', ed ? 'Change your name' : 'Grab a seat!'),
    ...(ed ? [] : [picBox()]),
    i,
    el('button', ed ? 'Save' : 'Join', 'c', f),
    ...(ed
      ? [
          el('button', 'Cancel', '', () => {
            ed = 0;
            draw();
          }),
        ]
      : []),
  ];
}
function draw() {
  if (fails > 4) {
    screen('lost', 1, () => [
      el('h1', 'Lost the party'),
      el('p', 'Check that you are on the same Wi-Fi as the TV computer.'),
    ]);
    return;
  }
  head();
  if (st.n === undefined) {
    screen('tv', 1, () => [el('p', 'Waiting for the TV screen...')]);
    return;
  }
  if (!st.n || ed) {
    if (!st.n && (joining > Date.now() - 3000 || (hello === 1 && !st.k && name && (hello = 2)))) {
      screen('join', 1, () => [el('p', 'Joining...')]);
      return;
    }
    screen(`form${ed}`, 1, form);
    return;
  }
  if (!st.a && Date.now() - sent > 3000) {
    sent = Date.now();
    q.push({ t: 'av', d: pic });
  }
  if (st.x === 'lobby') {
    screen(`lobby${st.n}`, 1, () => [
      el('h1', "You're on the couch!"),
      el('p', 'Eyes on the TV. The next race starts soon.'),
      rxBar(),
      picBox(),
      el('button', 'Change my name', '', () => {
        ed = 1;
        draw();
      }),
    ]);
    return;
  }
  if (R && (st.x === 'count' || st.x === 'play')) {
    if (Date.now() < R.t0) {
      screen(`count${R.id}`, 1, () => {
        const b = el('div', '', 'big');
        b.id = 'cd';
        return [el('h1', st.m), el('p', st.h), b];
      });
      count();
    } else play();
    return;
  }
  if (st.x === 'done') {
    screen(`done${R.id}`, 1, () => {
      buzz([60, 50, 60, 50, 250]);
      const p = el('p');
      p.id = 'dp';
      const o = el('div');
      o.id = 'dl';
      return [el('h1', 'Finished! 🏁'), p, o, rxBar()];
    });
    $('dp').textContent = `Your time: ${st.ft}. You are ${nth(st.rk)} so far.`;
    $('dl').replaceChildren(board(st.lb));
    return;
  }
  if (st.x === 'res') {
    screen(`res${st.r}`, 1, () => {
      if (st.rk === 1) buzz([80, 60, 80, 60, 300]);
      return [
        el('h1', !st.rk ? 'Round over' : st.rk === 1 ? 'You won! 🏆' : `You came ${nth(st.rk)}`),
        el('p', st.rk ? `+${st.w} point${st.w === 1 ? '' : 's'}` : 'You joined too late for that one.'),
        ...(st.tp
          ? [
              el(
                'p',
                `${st.tp[1] > 0 ? '🎉 Your team won' : st.tp[1] < 0 ? 'Your team lost this one' : 'The teams tied'}: +${st.tp[0]} for ${st.tn}`,
              ),
            ]
          : []),
        board(st.lb),
        rxBar(),
      ];
    });
  }
}
let sent = 0;
function count() {
  const c = $('cd');
  if (!c) return;
  const n = Math.ceil((R.t0 - Date.now()) / 1000);
  if (c.textContent !== String(n)) {
    c.textContent = n;
    if (n < 4) buzz(40);
  }
}
function play() {
  if (st.g === 'sudoku') sudoku();
  else quiz();
  $('tl').textContent = `${mmss(st.lim - (Date.now() - R.t0))} left`;
}
const bar = () => {
  const b = el('div', undefined, 'bar'),
    a = el('span'),
    c = el('span');
  a.id = 'pr';
  c.id = 'tl';
  b.append(a, c);
  const t = el('div', undefined, 'trk'),
    i = el('i');
  i.id = 'pi';
  t.append(i);
  return [b, t];
};
/* ---- question games: every game draws one question in #sum and its keys in #kp ---- */
const SKIP = ['math', 'scramble', 'next'],
  INK = [
    ['Red', '#d3202f'],
    ['Blue', '#1557d6'],
    ['Green', '#0f8a43'],
    ['Yellow', '#ffc21a'],
    ['Purple', '#8a3ffc'],
    ['White', '#ffffff'],
  ];
const at = () => {
  let d = st.d;
  for (const m of R.mv) if (m[0] > R.ack && m[1] === d && (m[2] === st.qs[d][1] || m[2] === 'skip')) d++;
  return d;
};
function answer(v) {
  if (!R || Date.now() < R.lock) return;
  const i = at();
  if (i >= st.qs.length) return;
  const skip = v === 'skip',
    ok = skip || v === st.qs[i][1],
    id = R.id;
  move(i, v);
  const s = $('sum');
  s.classList.remove('ok', 'no');
  void s.offsetWidth;
  s.classList.add(ok ? 'ok' : 'no');
  buzz(ok ? 25 : 180);
  if (!ok) {
    R.lock = Date.now() + 2000;
    $('kp').classList.add('off');
    s.classList.add('off');
  }
  setTimeout(
    () => {
      if (!$('sum') || !R || R.id !== id) return;
      $('sum').classList.remove('ok', 'no', 'off');
      if (!ok) {
        $('kp').classList.remove('off');
        show(at());
      }
    },
    ok ? 160 : 2000,
  );
  if (ok) quiz();
  else if ($('a')) $('a').textContent = 'Wrong';
}
function show(i) {
  R.buf = '';
  R.pick = [];
  clearTimeout(R.tm);
  const s = $('sum');
  s.replaceChildren();
  if (i >= st.qs.length) {
    s.append(el('h1', 'All done!'));
    $('kp').replaceChildren();
    return;
  }
  V[st.g](st.qs[i][0], s, $('kp'), i);
}
function quiz() {
  const k = `quiz${R.id}`;
  if (key !== k) R.qi = -1;
  screen(k, 0, () => {
    const s = el('div'),
      p = el('div'),
      x = el('button', 'Skip (+30 seconds)', 'skip', () => {
        if (Date.now() > R.lock) answer('skip');
      });
    s.id = 'sum';
    p.id = 'kp';
    x.id = 'sk';
    x.hidden = true;
    return [...bar(), s, p, x];
  });
  const i = at(),
    n = st.qs.length;
  if (R.qi !== i) {
    R.qi = i;
    R.qt = Date.now();
    show(i);
  }
  $('pr').textContent = `${i} of ${n} done`;
  $('pi').style.width = `${(i / n) * 100}%`;
  $('sk').hidden = !SKIP.includes(st.g);
  $('sk').style.visibility = i >= n || Date.now() - R.qt < 15000 ? 'hidden' : '';
}
function press(k) {
  if (!R || !$('a') || Date.now() < R.lock) return;
  if (k === 'del') R.buf = R.buf.slice(0, -1);
  else if (k === 'go') {
    if (R.buf) answer(+R.buf);
    return;
  } else if (R.buf.length < 5) R.buf += k;
  $('a').textContent = R.buf;
}
const tiles = (n, f, draw) => {
  const g = el('div', undefined, 'tiles');
  g.style.gridTemplateColumns = `repeat(${n},1fr)`;
  g.style.setProperty('--n', n);
  for (let i = 0; i < n * n; i++) {
    const b = tap(el('button'), () => f(i, b));
    draw(b, i);
    g.append(b);
  }
  return g;
};
const keypad = (q, s, p) => {
  const t = el('div', q),
    a = el('div');
  t.id = 'q';
  a.id = 'a';
  if (q.length > 14) t.style.fontSize = '27px';
  s.append(t, a);
  if (p.childElementCount) return;
  p.className = 'pad';
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go']) {
    const b = tap(el('button', k === 'del' ? '⌫' : k === 'go' ? 'Go' : k, k === 'go' ? 'go' : ''), () => press(k));
    if (k === 'del') b.setAttribute('aria-label', 'Delete');
    p.append(b);
  }
};
function spell(c) {
  const n = st.qs[at()];
  if (!n || Date.now() < R.lock) return;
  const L = [...n[0]];
  if (c < 0) R.pick.pop();
  else if (c < L.length && !R.pick.includes(c)) R.pick.push(c);
  [...$('slots').children].forEach(
    (x, i) => (x.textContent = R.pick[i] === undefined ? '' : L[R.pick[i]].toUpperCase()),
  );
  [...$('kp').querySelectorAll('[data-c]')].forEach((b) => b.classList.toggle('used', R.pick.includes(+b.dataset.c)));
  if (R.pick.length === L.length) answer(R.pick.map((i) => L[i]).join(''));
}
const V = {
  math: keypad,
  next: keypad,
  scramble(q, s, p) {
    const w = el('div');
    w.id = 'slots';
    for (const _c of q) w.append(el('i'));
    s.append(el('p', 'Spell the word'), w);
    p.className = 'lets';
    p.replaceChildren(
      ...[...q].map((c, i) => {
        const b = tap(el('button', c.toUpperCase()), () => spell(i));
        b.dataset.c = i;
        return b;
      }),
    );
    const d = tap(el('button', '⌫'), () => spell(-1));
    d.setAttribute('aria-label', 'Delete');
    p.append(d);
  },
  memory([n, c], s) {
    const h = el('h1', 'Watch...');
    let on = 0;
    const g = tiles(
      n,
      (i, b) => {
        if (!on || Date.now() < R.lock) return;
        const k = R.pick.indexOf(i);
        k < 0 ? R.pick.push(i) : R.pick.splice(k, 1);
        b.classList.toggle('lit', k < 0);
        h.textContent = `Tap ${c.length - R.pick.length} more`;
        if (R.pick.length === c.length) answer([...R.pick].sort((a, b) => a - b).join());
      },
      (b, i) => {
        b.classList.toggle('lit', c.includes(i));
        b.setAttribute('aria-label', `Tile ${i + 1}`);
      },
    );
    s.append(h, g);
    R.tm = setTimeout(
      () => {
        on = 1;
        h.textContent = `Tap the ${c.length} tiles`;
        [...g.children].forEach((b) => b.classList.remove('lit'));
      },
      900 + c.length * 220,
    );
  },
  clash([f, w, k, n], s, p) {
    const a = el('p', f ? 'Tap the WORD' : 'Tap the INK color', `rule${f ? ' f' : ''}`),
      t = el('div', INK[w][0]);
    t.id = 'ink';
    t.style.color = INK[k][1];
    s.append(a, t);
    if (!p.childElementCount) {
      p.className = 'cols';
      INK.slice(0, n).forEach((c, i) => {
        const b = tap(el('button', c[0]), () => answer(i));
        const d = el('i');
        d.style.background = c[1];
        b.prepend(d);
        p.append(b);
      });
    }
  },
  hunt(q, s) {
    const N = st.qs.length,
      n = Math.sqrt(N),
      num = [];
    st.qs.forEach(([v, c]) => (num[c] = v));
    s.append(
      el('h1', `Find ${q}`),
      tiles(
        n,
        (i) => {
          if (num[i] >= q) answer(i);
        },
        (b, i) => {
          b.textContent = num[i];
          if (num[i] < q) b.className = 'used';
        },
      ),
    );
  },
  odd([n, a, b, k], s) {
    s.append(
      el('h1', 'Which one is different?'),
      tiles(
        n,
        (i) => answer(i),
        (x, i) => {
          x.textContent = i === k ? b : a;
        },
      ),
    );
  },
};
/* ---- sudoku ---- */
function grid() {
  const g = [...st.c],
    pend = {};
  for (const m of R.mv)
    if (m[0] > R.ack) {
      g[m[1]] = String(m[2]);
      pend[m[1]] = 1;
    }
  return { g, pend };
}
const fixed = (i) => st.pz[i] !== '0' || (st.c[i] !== '0' && !st.b.includes(i));
function put(v) {
  const i = R.sel;
  if (i < 0 || fixed(i)) return;
  const { g } = grid();
  if (R.note && v) {
    if (g[i] !== '0') return;
    const s = R.nt[i] || (R.nt[i] = []),
      k = s.indexOf(v);
    k < 0 ? s.push(v) : s.splice(k, 1);
    sudoku();
    return;
  }
  if (!v && R.nt[i] && g[i] === '0') {
    delete R.nt[i];
    sudoku();
    return;
  }
  if (g[i] === String(v)) return;
  if (v) delete R.nt[i];
  move(i, v);
  sudoku();
}
function sudoku() {
  const n = st.z[0],
    h = st.z[1],
    w = st.z[2];
  screen(`sud${R.id}`, 0, () => {
    const b = el('div');
    b.id = 'bd';
    b.style.gridTemplateColumns = `repeat(${n},1fr)`;
    b.style.gridTemplateRows = `repeat(${n},1fr)`;
    for (let i = 0; i < n * n; i++)
      b.append(
        tap(el('button'), () => {
          R.sel = i;
          sudoku();
        }),
      );
    const k = el('div', undefined, 'keys');
    k.style.gridTemplateColumns = `repeat(${n === 9 ? 6 : n},1fr)`;
    for (let d = 1; d <= n; d++) {
      const x = tap(el('button', String(d)), () => put(d));
      x.dataset.d = d;
      k.append(x);
    }
    const e = tap(el('button', '⌫'), () => put(0));
    e.setAttribute('aria-label', 'Erase');
    const nb = tap(el('button', 'Notes', 't'), () => {
      R.note = !R.note;
      sudoku();
    });
    nb.id = 'nb';
    if (n === 9) {
      k.append(e, nb);
      nb.style.gridColumn = 'span 2';
      e.style.order = 1;
      [...k.children].forEach((x) => {
        if (+x.dataset.d > 5) x.style.order = 2;
      });
      nb.style.order = 3;
    }
    const r = el('div', undefined, 'keys');
    r.style.gridTemplateColumns = '1fr 1fr';
    r.hidden = n === 9;
    if (n < 9) r.append(e, nb);
    const p = el('p');
    p.id = 'ms';
    p.style.fontSize = '15px';
    return [...bar(), b, k, r, p];
  });
  const { g, pend } = grid(),
    s = R.sel,
    sr = (s / n) | 0,
    sc = s % n,
    fs = ($('bd').clientWidth / n) * 0.58,
    left = {};
  let ok = 0;
  [...$('bd').children].forEach((c, i) => {
    const r = (i / n) | 0,
      o = i % n,
      v = g[i],
      gv = st.pz[i] !== '0',
      bad = !pend[i] && st.b.includes(i),
      good = !gv && v !== '0' && !pend[i] && !bad;
    if (good) ok++;
    if (gv || good) left[v] = (left[v] || 0) + 1;
    const near =
        s >= 0 && (r === sr || o === sc || (((r / h) | 0) === ((sr / h) | 0) && ((o / w) | 0) === ((sc / w) | 0))),
      same = s >= 0 && v !== '0' && v === g[s];
    c.className = [
      gv && 'gv',
      near && 'pe',
      same && 'sm',
      pend[i] && 'wait',
      good && 'ok',
      bad && 'bad',
      i === s && 'on',
      (o + 1) % w === 0 && o < n - 1 && 'br',
      (r + 1) % h === 0 && r < n - 1 && 'bb',
    ]
      .filter(Boolean)
      .join(' ');
    c.style.fontSize = `${fs}px`;
    const nt = v === '0' && R.nt[i] ? [...R.nt[i]].sort().join('') : '',
      k = `${v}|${nt}`;
    if (c.dataset.k !== k) {
      c.dataset.k = k;
      c.textContent = v === '0' ? '' : v;
      if (nt) {
        const t = el('small');
        for (let d = 1; d <= n; d++) t.append(el('span', nt.includes(d) ? String(d) : ''));
        c.append(t);
      }
    }
    c.setAttribute('aria-label', `Row ${r + 1}, column ${o + 1}, ${v === '0' ? 'empty' : v}${bad ? ', wrong' : ''}`);
  });
  document.querySelectorAll('.keys [data-d]').forEach((b) => b.classList.toggle('full', left[b.dataset.d] === n));
  $('nb').classList.toggle('on', !!R.note);
  $('nb').textContent = R.note ? 'Notes: on' : 'Notes: off';
  $('pr').textContent = `${ok} of ${st.tt} filled`;
  $('pi').style.width = `${(ok / st.tt) * 100}%`;
  if (st.b.length > (R.nb || 0)) buzz(180);
  R.nb = st.b.length;
  $('ms').textContent =
    s < 0
      ? 'Tap an empty square, then a number.'
      : st.mi
        ? `${st.mi} mistake${st.mi > 1 ? 's' : ''}: +${st.mi * 10} seconds`
        : 'Each mistake adds 10 seconds.';
}
/* a laptop keyboard works too */
document.onkeydown = (e) => {
  if ($('slots') && !e.metaKey && !e.ctrlKey && e.target.tagName !== 'INPUT') {
    const q = st.qs[at()];
    if (e.key === 'Backspace') spell(-1);
    else if (q && /^[a-z]$/i.test(e.key)) {
      const i = [...q[0]].findIndex((c, i) => c === e.key.toLowerCase() && !R.pick.includes(i));
      if (i >= 0) spell(i);
    }
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === 'INPUT') return;
  const a = $('a'),
    b = $('bd'),
    d = /^\d$/.test(e.key);
  if (a) {
    if (d) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') press('go');
    else return;
    e.preventDefault();
  } else if (b) {
    const n = st.z[0],
      s = R.sel,
      mv = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (mv) {
      const t = s < 0 ? 0 : s + mv;
      if (t >= 0 && t < n * n && !(Math.abs(mv) === 1 && s >= 0 && ((t / n) | 0) !== ((s / n) | 0))) R.sel = t;
      sudoku();
    } else if (d && +e.key > 0 && +e.key <= n) put(+e.key);
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') put(0);
    else if (e.key === 'n') $('nb').click();
    else return;
    e.preventDefault();
  }
};
let tick = 0;
setInterval(() => {
  tick++;
  if (R && (st.x === 'count' || st.x === 'play')) {
    if (Date.now() < R.t0) count();
    else if (!$('tl')) draw();
    else $('tl').textContent = `${mmss(st.lim - (Date.now() - R.t0))} left`;
    if (tick % 4 === 0) poll();
  } else if (tick % 8 === 0) poll();
}, 100);
poll();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) poll();
});
