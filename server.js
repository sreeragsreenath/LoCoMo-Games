// LoCoMo Games: a tiny server for your own Wi-Fi. Node.js only, no packages.
// The TV page makes every decision. This only serves the pages and passes messages on.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const dgram = require('node:dgram');
const { spawn } = require('node:child_process');

const WEB = path.join(__dirname, 'web');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const PHONE_FILES = ['phone.css', 'phone.js', 'icon.svg'];
const PORTS = Array.from({ length: 11 }, (_, i) => 8040 + i);

/** This computer's Wi-Fi address. Connecting a UDP socket sends nothing; it only picks the right network. */
function lanAddress() {
  return new Promise((done) => {
    const guess = () =>
      Object.values(os.networkInterfaces())
        .flat()
        .find((n) => n.family === 'IPv4' && !n.internal)?.address ?? '127.0.0.1';
    const s = dgram.createSocket('udp4');
    const finish = (a) => {
      try {
        s.close();
      } catch {}
      done(a);
    };
    s.once('error', () => finish(guess()));
    s.connect(53, '8.8.8.8', () => finish(s.address().address));
  });
}

function readBody(req, max) {
  return new Promise((done, fail) => {
    const parts = [];
    let size = 0;
    req.on('data', (d) => {
      size += d.length;
      if (size > max) {
        fail(new Error('too big'));
        req.destroy();
      } else parts.push(d);
    });
    req.on('end', () => done(Buffer.concat(parts).toString('utf8')));
    req.on('error', fail);
  });
}

function createApp({
  address = lanAddress,
  isLocal = (from, to) => from === '127.0.0.1' || from === '::1' || from === to,
} = {}) {
  let states = new Map(); // phone id -> what that phone should show
  let inbox = []; // messages from phones, waiting for the TV page

  const server = http.createServer(async (req, res) => {
    const send = (code, type, body) => {
      res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(body);
    };
    try {
      const url = new URL(req.url, 'http://x');
      const plain = (a) => String(a).replace(/^::ffff:/, '');
      const from = plain(req.socket.remoteAddress);
      // Only this computer may act as the TV, and never on behalf of another website.
      const local = isLocal(from, plain(req.socket.localAddress));
      const host = String(req.headers.host).replace(/:\d+$/, '');
      const trusted =
        local &&
        (host === 'localhost' || /^[\d.]+$/.test(host)) &&
        (!req.headers.origin || req.headers.origin === `http://${req.headers.host}`);

      if (req.method === 'POST' && url.pathname === '/h') {
        if (!trusted) return send(403, 'text/plain', 'no');
        const next = new Map();
        for (const line of (await readBody(req, 2e6)).split('\n')) {
          const i = line.indexOf('\t');
          if (i > 0) next.set(line.slice(0, i), line.slice(i + 1));
        }
        states = next;
        const out = inbox.join('\n');
        inbox = [];
        return send(200, 'text/plain; charset=utf-8', out);
      }
      if (req.method === 'POST' && url.pathname === '/p') {
        const id = url.searchParams.get('id') ?? '';
        if (!/^[\w-]{1,40}$/.test(id)) return send(400, 'text/plain', 'bad');
        const body = (await readBody(req, 24000)).replace(/[\r\n\t]/g, ' ');
        if (inbox.length < 2000) inbox.push(`${id}\t${body}`);
        return send(200, 'application/json; charset=utf-8', states.get(id) ?? states.get('*') ?? '{}');
      }
      if (req.method !== 'GET') return send(405, 'text/plain', 'no');
      if (url.pathname === '/ip') return send(200, 'text/plain', `${await address()}:${server.address().port}`);
      // Other devices get only the phone page's files, so nobody can peek at the answers.
      const asked = url.pathname.slice(1);
      const name = asked === 'phone' || (!local && !PHONE_FILES.includes(asked)) ? 'phone.html' : asked || 'index.html';
      const type = TYPES[path.extname(name)];
      if (!/^[\w-]+\.\w+$/.test(name) || !type) return send(404, 'text/plain', 'not found');
      const file = await fs.promises.readFile(path.join(WEB, name)).catch(() => null);
      return file ? send(200, type, file) : send(404, 'text/plain', 'not found');
    } catch {
      if (!res.headersSent) send(400, 'text/plain', 'bad');
    }
  });
  return server;
}

/** Listens on the first free port. */
async function listen(server, ports) {
  for (const port of ports) {
    const ok = await new Promise((done, fail) => {
      const bad = (e) => (e.code === 'EADDRINUSE' ? done(false) : fail(e));
      server.once('error', bad);
      server.listen(port, '0.0.0.0', () => {
        server.off('error', bad);
        done(true);
      });
    });
    if (ok) return server.address().port;
  }
  throw new Error(`Ports ${ports[0]} to ${ports.at(-1)} are all in use.`);
}

async function main() {
  const port = await listen(createApp(), PORTS);
  const tv = `http://localhost:${port}`;
  console.log(
    `\n  🛋️  LoCoMo Games is running. Keep this window open.\n\n  TV / laptop:  ${tv}\n  Phones:       http://${await lanAddress()}:${port}\n\n  Press Control + C to stop.\n`,
  );
  if (process.argv.includes('--no-open')) return;
  const [cmd, args] =
    process.platform === 'darwin'
      ? ['open', [tv]]
      : process.platform === 'win32'
        ? ['cmd', ['/c', 'start', '', tv]]
        : ['xdg-open', [tv]];
  spawn(cmd, args, { stdio: 'ignore', detached: true })
    .on('error', () => {})
    .unref();
}

if (require.main === module)
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
module.exports = { createApp, listen };
