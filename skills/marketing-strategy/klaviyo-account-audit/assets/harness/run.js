const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = process.cwd();
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.startsWith('/_blob/')) p = '/' + p.slice(7);
  const f = path.join(root, p === '/' ? 'harness.html' : p);
  if (!fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  const ext = path.extname(f); const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.csv': 'text/csv', '.png': 'image/png'};
  res.writeHead(200, {'content-type': types[ext] || 'application/octet-stream'}); res.end(fs.readFileSync(f));
}).listen(8765, async () => {
  const b = await chromium.launch(); const errs = [];
  for (const width of [1200, 400]) {
    const pg = await b.newPage({viewport: {width, height: 900}, deviceScaleFactor: 1, reducedMotion: 'reduce'});
    pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(width + ': ' + m.text()); });
    pg.on('pageerror', (e) => errs.push(width + ': pageerror ' + e.message));
    pg.on('requestfailed', (r) => errs.push(width + ': failed ' + r.url()));
    await pg.goto('http://127.0.0.1:8765/'); await pg.waitForFunction(() => window.__ready, null, {timeout: 20000});
    // open every stage panel so their draws run too
    const n = await pg.evaluate(() => { const steps = Array.from(document.querySelectorAll('.au-step')); steps.forEach((s) => s.click()); steps[0].click(); return steps.length; });
    const blanks = await pg.evaluate(() => Array.from(document.querySelectorAll('[data-draw]')).filter((e) => e.textContent.trim() === '—' || e.textContent.trim() === 'Failed to load').map((e) => e.getAttribute('data-draw') + ' ' + (e.getAttribute('data-key') || '')));
    console.log('width', width, 'stages', n, 'blank marks:', JSON.stringify(blanks));
    await pg.screenshot({path: 'shot-' + width + '.png', fullPage: true});
    await pg.close();
  }
  console.log('errors:', errs.length ? errs.join('\n') : 'none');
  await b.close(); srv.close();
});
