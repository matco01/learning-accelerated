// Makes the version for the phone: a folder of plain files that any web host can serve. No packages needed.
// node tools/build.mjs [folder]     The folder is dist/ if you do not name one.
// Two things differ from app/: index.html carries a version, which tells the app to keep progress in the browser instead of on the PC,
// and there is a sw.js, which keeps every file on the phone, so that the app works without internet.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), app = path.join(root, 'app');
const sum = data => crypto.createHash('sha256').update(data).digest('hex');
const list = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? list(path.join(dir, e.name)) : [path.join(dir, e.name)]);

// All files of the phone version, by address. extra only changes the version, so that a test can publish an "update".
export function files(extra = '') {
  const out = new Map(list(app).map(f => [path.relative(app, f).split(path.sep).join('/'), fs.readFileSync(f)]).sort((a, b) => a[0] < b[0] ? -1 : 1));
  const worker = fs.readFileSync(path.join(root, 'tools', 'sw.js'), 'utf8');
  // The version is the number from package.json and a fingerprint of everything, so any change makes a new one.
  const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')), name = `${version}.${sum([...out].map(([f, d]) => f + sum(d)).join() + worker + extra).slice(0, 7)}`;
  const page = out.get('index.html').toString('utf8'), marked = page.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta name="app-version" content="${name}">`);
  if (marked === page) throw new Error('index.html has no place for the version');
  out.set('index.html', Buffer.from(marked));
  const photo = f => f.startsWith('media/'), sums = keep => JSON.stringify(Object.fromEntries([...out].filter(([f]) => keep(f)).map(([f, d]) => [f, sum(d)])));
  out.set('sw.js', Buffer.from(worker.replace("'VERSION'", JSON.stringify(name)).replace("'CORE'", sums(f => !photo(f))).replace("'PHOTOS'", sums(photo))));
  return { name, files: out };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const to = path.resolve(process.argv[2] || path.join(root, 'dist')), r = files(); let size = 0;
  for (const [f, data] of r.files) { const p = path.join(to, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); size += data.length; }
  console.log(`Version ${r.name}: ${r.files.size} files, ${(size / 1e6).toFixed(1)} MB, in ${to}`);
}
