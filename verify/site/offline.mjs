// The real build: does it open without a network, and does a new version arrive?
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import pw from 'playwright-core';
const DIST = new URL('../../dist/', import.meta.url).pathname; const OLD = '/tmp/dist-a', NEW = '/tmp/dist-b';
fs.cpSync(DIST, OLD, { recursive: true }); fs.cpSync(DIST, NEW, { recursive: true });
// a pretended second version: other names for the scripts, and another title
{ const main = fs.readdirSync(NEW + '/assets').find((f) => /^index-.*\.js$/.test(f)); fs.renameSync(`${NEW}/assets/${main}`, `${NEW}/assets/index-NEW.js`);
  const html = fs.readFileSync(NEW + '/index.html', 'utf8').replace(main, 'index-NEW.js').replace('<body>', '<body data-version="2">'); fs.writeFileSync(NEW + '/index.html', html);
  fs.writeFileSync(NEW + '/sw.js', fs.readFileSync(NEW + '/sw.js', 'utf8').replace(main, 'index-NEW.js').replace(/VERSION = '\w+'/, "VERSION = 'second'")); }
let root = OLD, delay = 0; const seen = [];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const server = http.createServer((q, s) => setTimeout(() => { const u = q.url.split('?')[0]; seen.push(u); const f = path.join(root, u === '/' ? 'index.html' : u); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'text/plain', 'cache-control': 'max-age=0' }); s.end(fs.readFileSync(f)); }, delay)).listen(0);
await new Promise((r) => server.on('listening', r)); const URL0 = `http://localhost:${server.address().port}/`;
const b = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const c = await b.newContext({ viewport: { width: 1100, height: 800 } });
let bad = 0; const ok = (n, x, y = '') => { if (!x) bad++; console.log(x ? 'ok  ' : 'FAIL', n, x ? '' : JSON.stringify(y)); };
let p = await c.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
await p.goto(URL0); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller);
const cdp = await c.newCDPSession(p); const m = await cdp.send('Page.getAppManifest'); ok('manifest has no errors', m.errors.length === 0, m.errors);
const inst = await cdp.send('Page.getInstallabilityErrors'); ok('can be installed', inst.installabilityErrors.filter((e) => e.errorId !== 'in-incognito').length === 0, inst.installabilityErrors);
await c.setOffline(true); server.closeAllConnections();
await p.goto(URL0 + '#lesson-rx-6-practice'); await p.waitForSelector('h1'); ok('a lesson opens offline', (await p.locator('h1').innerText()) === 'State and events');
ok('fonts are there', await p.evaluate(async () => { await document.fonts.load('16px "Atkinson Hyperlegible Next Variable"'); return document.fonts.check('16px "Atkinson Hyperlegible Next Variable"'); }));
const btn = p.getByRole('button', { name: 'Run the tests' }); await p.waitForFunction((x) => !x.disabled, await btn.elementHandle(), { timeout: 8000 }).catch(() => {}); ok('exercises run offline', await btn.isEnabled());
await p.reload(); await p.waitForSelector('h1'); ok('reload works offline', true);
await c.setOffline(false); root = NEW; await p.goto(URL0 + '?again'); await p.waitForSelector('h1'); ok('a new version arrives at once', (await p.locator('body').getAttribute('data-version')) === '2');
await p.waitForFunction(async () => (await navigator.serviceWorker.getRegistration()).waiting, null, { timeout: 15000 }).catch(() => {}); ok('the old copy stays while a page is open', (await p.evaluate(() => caches.keys())).length === 2, await p.evaluate(() => caches.keys()));
await c.setOffline(true); await p.reload(); await p.waitForSelector('h1', { timeout: 5000 }).catch(() => {}); ok('the new version works offline too', (await p.locator('h1').count()) === 1);
await c.setOffline(false); await p.close(); p = await c.newPage(); await p.goto(URL0); await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(500); ok('afterwards only the new copy is left', (await p.evaluate(() => caches.keys())).join() === 'devstack-second', await p.evaluate(() => caches.keys()));
delay = 9000; const t = Date.now(); await p.goto(URL0 + '?slow'); await p.waitForSelector('h1'); ok('a very slow network falls back to the copy', Date.now() - t < 6500, Date.now() - t); delay = 0;
ok('no errors', !errors.length, errors); console.log(bad ? 'FAILED ' + bad : 'ALL GOOD'); await b.close(); server.closeAllConnections(); process.exit(0);
