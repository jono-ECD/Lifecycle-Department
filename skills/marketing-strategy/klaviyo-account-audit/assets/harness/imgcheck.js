const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'); const root = process.cwd();
const srv = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p.startsWith('/_blob/')) p = '/' + p.slice(7); const f = path.join(root, p === '/' ? 'harness.html' : p); if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; } res.writeHead(200); res.end(fs.readFileSync(f)); }).listen(8766, async () => {
  const b = await chromium.launch(); const pg = await b.newPage({viewport: {width: 1200, height: 900}});
  await pg.goto('http://127.0.0.1:8766/'); await pg.waitForFunction(() => window.__ready);
  await pg.evaluate(() => document.getElementById('creatives-grid').scrollIntoView()); await pg.waitForTimeout(1500);
  console.log(await pg.evaluate(() => Array.from(document.querySelectorAll('#creatives-grid img')).map((i) => i.alt.slice(0, 20) + ' ' + i.complete + ' ' + i.naturalWidth + 'x' + i.naturalHeight)));
  await pg.screenshot({path: 'creatives.png'}); await b.close(); srv.close(); });
