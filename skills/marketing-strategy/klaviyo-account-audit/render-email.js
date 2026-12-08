// Render a Klaviyo email template's HTML to a full-page PNG.
//
//   node render-email.js <input.html> <output.png> [width]
//
// Part of skills/marketing-strategy/klaviyo-account-audit. Read-only: it never
// touches Klaviyo. Input is the `html` field of get_email_template (or of
// render_email_template when template tags must be resolved), saved to a file.
// Uses the preinstalled Playwright/Chromium; the proxy comes from HTTPS_PROXY so
// remote images (Klaviyo CDN, Shopify CDN) load in the sandbox. Prints a JSON
// line with the output path and any images that failed to load, so the caller
// can decide whether the capture is usable.
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const [, , inPath, outPath, widthArg] = process.argv;
  if (!inPath || !outPath) {
    console.error('usage: node render-email.js <input.html> <output.png> [width]');
    process.exit(2);
  }
  const width = Number(widthArg) || 640;
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
  const browser = await chromium.launch({ args: ['--no-sandbox'], proxy });
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  let gotoError = null;
  await page
    .goto('file://' + path.resolve(inPath), { waitUntil: 'networkidle', timeout: 60000 })
    .catch((e) => { gotoError = e.message; });
  await page.waitForTimeout(500);
  await page.screenshot({ path: outPath, fullPage: true });
  const brokenImages = await page.evaluate(() =>
    [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src));
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  console.log(JSON.stringify({ out: outPath, width, height, brokenImages, gotoError }));
  await browser.close();
})();
