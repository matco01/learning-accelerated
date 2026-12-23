// Serves the app and saves progress to data/progress.json. Uses only Node's built-in modules.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.join(root, 'app');
const dataDir = process.env.LEARN_DATA_DIR || path.join(root, 'data');
const file = path.join(dataDir, 'progress.json');
const port = Number(process.env.LEARN_PORT || 4317);
const url = `http://127.0.0.1:${port}/`;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };

async function readSaved() {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return { rev: 0, state: null }; throw e; }
}

// Write to a temporary file first, so a crash cannot leave a half-written save.
let queue = Promise.resolve();
function save(rev, state) {
  const job = queue.then(async () => {
    const old = await readSaved();
    if (old.rev !== rev) return null;
    await fs.mkdir(dataDir, { recursive: true });
    const next = { rev: rev + 1, state };
    await fs.writeFile(file + '.tmp', JSON.stringify(next, null, 1));
    if (old.state) await fs.copyFile(file, file + '.bak');
    await fs.rename(file + '.tmp', file);
    return next.rev;
  });
  queue = job.catch(() => {});
  return job;
}

function body(req) {
  return new Promise((ok, fail) => {
    const parts = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > 20e6) { fail(new Error('too large')); req.destroy(); } else parts.push(c); });
    req.on('end', () => ok(Buffer.concat(parts).toString('utf8')));
    req.on('error', fail);
  });
}

const server = http.createServer(async (req, res) => {
  const send = (code, data, type = 'application/json') => {
    res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(type === 'application/json' ? JSON.stringify(data) : data);
  };
  try {
    // Only this PC's own app window may talk to the server, not other websites.
    if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) return send(403, { error: 'wrong host' });
    const { pathname } = new URL(req.url, url);
    if (pathname === '/api/state') {
      if (req.method === 'GET') return send(200, await readSaved());
      if (req.method === 'PUT') {
        if (req.headers['x-learn'] !== '1') return send(403, { error: 'not from the app' });
        const { rev, state } = JSON.parse(await body(req));
        if (!state || typeof state !== 'object') return send(400, { error: 'no state' });
        const next = await save(rev, state);
        return next === null ? send(409, { error: 'stale' }) : send(200, { rev: next });
      }
      return send(405, { error: 'method' });
    }
    const target = path.normalize(path.join(appDir, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    if (!target.startsWith(appDir + path.sep)) return send(403, { error: 'path' });
    send(200, await fs.readFile(target), types[path.extname(target)] || 'application/octet-stream');
  } catch (e) {
    if (e.code === 'ENOENT' || e.code === 'EISDIR') return send(404, { error: 'not found' });
    console.error(e);
    if (!res.headersSent) send(500, { error: 'server problem' });
  }
});

function openWindow() {
  if (!process.argv.includes('--open')) return;
  if (process.platform === 'win32') {
    // Edge's app mode gives a plain window. If Edge is missing, use the default browser.
    const p = spawn('cmd', ['/c', 'start', '', 'msedge', `--app=${url}`], { stdio: 'ignore', windowsHide: true });
    p.on('exit', code => { if (code) spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', windowsHide: true }); });
  } else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore' });
}

server.on('error', e => {
  if (e.code === 'EADDRINUSE') { console.log('Already running, opening the window.'); openWindow(); }
  else throw e;
});
server.listen(port, '127.0.0.1', () => { console.log(`Learn Accelerated is running at ${url}`); openWindow(); });
