// Starts hidden Edge windows, each with its own server and throwaway data. Used by browser.mjs.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import net from 'node:net';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const edge = [process.env.BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
export const wait = ms => new Promise(r => setTimeout(r, ms));
const freePort = () => new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });
export const problems = []; let checks = 0;
export const ok = (c, what) => { checks++; if (!c) problems.push(what); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'learn-test-data-')), servers = [];
let main, dbg, control, starting, cid = 0;
// Edge needs a profile folder of about 30 MB. The same few are used again and again, so that testing does not fill the disk.
// Only one process at a time can listen on a port, and that shows which folder is free.
async function profileFolder() { for (let i = 0; i < 12; i++) { const s = net.createServer(); if (await new Promise(r => { s.once('error', () => r(false)); s.listen(43170 + i, '127.0.0.1', () => r(true)); })) { s.unref(); return path.join(os.tmpdir(), 'learn-test-edge-' + i); } } throw new Error('too many tests at the same time'); }

// All workers of one run share one Edge.
const browser = () => starting ||= startEdge();
async function startEdge() {
  const { bavail, bsize } = fs.statfsSync(os.tmpdir()); if (bavail * bsize < 100e6) throw new Error('the disk is nearly full, the tests need 100 MB');
  const profile = await profileFolder(), port = path.join(profile, 'DevToolsActivePort'), t0 = Date.now();
  main = spawn(edge, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', '--mute-audio', '--disk-cache-size=2000000', '--disable-component-update', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 100 && !dbg; i++) { await wait(200); try { if (fs.statSync(port).mtimeMs > t0 - 100) dbg = fs.readFileSync(port, 'utf8').split('\n')[0]; } catch {} }
  if (!dbg) throw new Error('Edge did not start');
  control = new WebSocket((await (await fetch(`http://127.0.0.1:${dbg}/json/version`)).json()).webSocketDebuggerUrl); await new Promise(r => { control.onopen = r; });
}
// Each worker gets its own window, because hidden tabs stop drawing.
const newWindow = () => new Promise(r => { const i = ++cid, on = e => { const m = JSON.parse(e.data); if (m.id === i) { control.removeEventListener('message', on); r(m.result.targetId); } }; control.addEventListener('message', on); control.send(JSON.stringify({ id: i, method: 'Target.createTarget', params: { url: 'about:blank', newWindow: true, width: 1280, height: 900 } })); });

// Helpers that exist inside the page: $ and $$ find, B presses a button by its text, R moves a slider, T fills a field, until waits.
const PAGE = `const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],wait=ms=>new Promise(r=>setTimeout(r,ms)),
B=t=>{const b=$$('main button, main a').find(b=>b.textContent.trim().startsWith(t)&&!b.disabled);if(!b)throw new Error('no button '+t);b.click()},
T=(l,v)=>{const e=$$('main textarea, main input[type=text]').find(x=>(x.ariaLabel||x.closest('label')?.textContent||'').includes(l));if(!e)throw new Error('no field '+l);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},
R=(l,v)=>{const e=$$('input[type=range]').find(x=>x.ariaLabel===l);if(!e)throw new Error('no slider '+l);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},
until=async(f,ms=5000,what='')=>{const t=Date.now();while(!f()){if(Date.now()-t>ms)throw new Error('waited too long for '+(what||f));await wait(20)}};`;

export async function worker(name, state, job) {
  await browser(); const port = await freePort(), dir = fs.mkdtempSync(path.join(tmp, 'd'));
  if (state) fs.writeFileSync(path.join(dir, 'progress.json'), JSON.stringify({ rev: 1, state }));
  servers.push(spawn(process.execPath, ['server.js'], { cwd: root, env: { ...process.env, LEARN_PORT: port, LEARN_DATA_DIR: dir }, stdio: 'ignore' }));
  let base = `http://127.0.0.1:${port}/`; for (let i = 0; i < 80; i++) { try { await fetch(base); break; } catch { await wait(100); } }
  const ws = new WebSocket(`ws://127.0.0.1:${dbg}/devtools/page/${await newWindow()}`); await new Promise(r => { ws.onopen = r; });
  let id = 0, where = 'start'; const open = new Map(), bad = t => problems.push(`${name}, ${where}: ${t}`);
  const send = (method, params = {}) => new Promise(r => { const i = ++id, t = setTimeout(() => { bad(`${method} got no answer`); open.delete(i); r({ result: {} }); }, 58000); open.set(i, m => { clearTimeout(t); r(m); }); ws.send(JSON.stringify({ id: i, method, params })); });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { open.get(m.id)?.(m); open.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') bad(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') bad('console ' + m.params.args.map(a => a.description || a.value).join(' '));
    else if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true });
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const ev = async code => { const r = (await send('Runtime.evaluate', { expression: `(async()=>{${PAGE}${code}})()`, awaitPromise: true, returnByValue: true })).result; if (!r) return undefined; if (r.exceptionDetails) { bad(r.exceptionDetails.exception?.description?.split('\n')[0]); return undefined; } return r.result?.value; };
  // phone: fingers instead of a mouse, and the fonts that Android has instead of the ones from Windows.
  const size = async (width, height = 900, phone = false) => {
    await send('Emulation.setTouchEmulationEnabled', { enabled: phone, maxTouchPoints: phone ? 5 : 1 });
    await send('Emulation.setEmitTouchEventsForMouse', { enabled: phone, configuration: phone ? 'mobile' : 'desktop' });
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone, ...(phone ? { screenOrientation: { type: width > height ? 'landscapePrimary' : 'portraitPrimary', angle: width > height ? 90 : 0 } } : {}) });
    await ev(`let s=$('#phonefonts');if(!s){s=document.createElement('style');s.id='phonefonts';document.head.append(s)}s.textContent=${phone}?':root{--display:"Learn Display",sans-serif;--text:Roboto,sans-serif;--hand:"Learn Hand",cursive}':'';if(${phone})await document.fonts.load('600 18px "Learn Display"')`);
  };
  const go = async (hash, ms = 40) => { where = hash; await ev(`location.hash='${hash}';await wait(${ms})`); };
  const theme = dark => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] });
  // full: the whole page and not only what fits into the window.
  const shot = async (file, { dark = false, full = false, scale = 0.7 } = {}) => {
    if (!process.env.SHOTS) return; await theme(dark); await wait(420);
    const m = (await send('Page.getLayoutMetrics')).result, v = m.cssLayoutViewport, w = full ? m.cssContentSize.width : v.clientWidth, hh = full ? m.cssContentSize.height : v.clientHeight;
    const d = (await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full, clip: { x: 0, y: full ? 0 : v.pageY, width: w, height: Math.min(hh, 5200), scale } })).result;
    if (d?.data) fs.writeFileSync(path.join(process.env.SHOTS, file + '.png'), Buffer.from(d.data, 'base64'));
  };
  // The page as it would be printed on A4.
  const pdf = async () => Buffer.from((await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true })).result?.data || '', 'base64');
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  // A busy computer may need long to open a window. Going on without the app would blame the first test for it.
  const ready = async () => { const t = Date.now(); while (Date.now() - t < 30000) { await wait(80); if (await ev(`return location.href.startsWith('${base}')&&!!$('main h1')`)) { if (Date.now() - t > 6000) console.log(`${name}: slow start, ${((Date.now() - t) / 1000).toFixed(1)} s`); return; } } throw new Error('the app did not appear within 30 seconds'); };
  const reload = async () => { await ev('await wait(900)'); await send('Page.navigate', { url: base }); await ready(); };
  // Another address in the same window, for the published version of the app.
  const visit = async url => { base = url; await send('Page.navigate', { url }); await ready(); };
  // A finger that goes down at the first point, moves to the others and lifts at the last.
  const touch = async (...points) => { const at = ([x, y]) => [{ x, y }]; await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(points[0]) }); for (const p of points.slice(1)) await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(p) }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(30); };
  const t0 = Date.now();
  try { await size(1280); await theme(false); await send('Page.navigate', { url: base }); await ready(); await job({ ev, go, size, shot, pdf, mouse, touch, reload, visit, send, base, theme, at: w => { where = w; } }); } catch (e) { bad(e.stack); }
  ws.close(); console.log(`${name}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
export async function finish() {
  try { control?.send(JSON.stringify({ id: 0, method: 'Browser.close' })); } catch {}
  servers.forEach(p => p.kill()); if (main) await Promise.race([new Promise(r => main.once('exit', r)), wait(5000)]);
  console.log(`${checks} checks, ${problems.length} problems`); [...new Set(problems)].slice(0, 60).forEach(p => console.log('- ' + p.slice(0, 320)));
  console.log('Throwaway data, safe to delete when no test runs: learn-test-* in ' + os.tmpdir()); process.exit(problems.length ? 1 : 0);
}
