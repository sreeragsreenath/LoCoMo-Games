const test = require('node:test');
const assert = require('node:assert');
const { createApp, listen } = require('../server.js');

const post = (url, body, headers) => fetch(url, { method: 'POST', body, headers });

test('messages travel from a phone to the TV and back', async (t) => {
  const s = createApp({ address: async () => '192.168.1.50' });
  const base = `http://127.0.0.1:${await listen(s, [0])}`;
  t.after(() => s.close());
  assert.equal(await (await post(`${base}/p?id=a1`, '{"t":"hi","n":"Zoë"}')).text(), '{}');
  assert.equal(await (await post(`${base}/h`, '*\t{"n":null}\na1\t{"n":"Zoë"}')).text(), 'a1\t{"t":"hi","n":"Zoë"}');
  assert.equal(await (await post(`${base}/h`, 'a1\t{"n":"Zoë"}\n*\t{"n":null}')).text(), '');
  assert.deepEqual(await (await post(`${base}/p?id=a1`, '{}')).json(), { n: 'Zoë' });
  assert.deepEqual(await (await post(`${base}/p?id=b2`, '{}')).json(), { n: null });
  assert.match(await (await fetch(`${base}/ip`)).text(), /^192\.168\.1\.50:\d+$/);
});

test('bad requests are refused', async (t) => {
  const s = createApp();
  const base = `http://127.0.0.1:${await listen(s, [0])}`;
  t.after(() => s.close());
  assert.equal((await post(`${base}/h`, '', { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await post(`${base}/p?id=../x`, '{}')).status, 400);
  for (const p of ['/..%2fserver.js', '/%2e%2e/server.js', '/package.json', '/nope.html'])
    assert.equal((await fetch(base + p)).status, 404, p);
  const big = await post(`${base}/p?id=a`, 'x'.repeat(50000)).catch(() => null);
  assert.ok(!big || big.status === 400);
  for (const [p, type] of [
    ['/', 'html'],
    ['/phone', 'html'],
    ['/logic.js', 'javascript'],
    ['/mascot.svg', 'svg'],
    ['/outfit.woff2', 'font'],
    ['/trophy.webp', 'webp'],
  ]) {
    const r = await fetch(base + p);
    assert.equal(r.status, 200, p);
    assert.match(r.headers.get('content-type'), new RegExp(type));
  }
});

test('a busy port is skipped', async (t) => {
  const a = createApp(),
    b = createApp();
  const first = await listen(a, [0]);
  t.after(() => {
    a.close();
    b.close();
  });
  assert.notEqual(await listen(b, [first, 0]), first);
});

test('other devices get only the phone page, and cannot act as the TV', async (t) => {
  const s = createApp({ isLocal: () => false });
  const base = `http://127.0.0.1:${await listen(s, [0])}`;
  t.after(() => s.close());
  const phone = await (await fetch(`${base}/phone`)).text();
  for (const p of ['/', '/index.html', '/tv.js', '/logic.js'])
    assert.equal(await (await fetch(base + p)).text(), phone, p);
  assert.match((await fetch(`${base}/phone.js`)).headers.get('content-type'), /javascript/);
  assert.match((await fetch(`${base}/phone.css`)).headers.get('content-type'), /css/);
  assert.equal((await post(`${base}/h`, '')).status, 403);
});
