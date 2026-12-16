// Screenshot + smoke-test driver (dev only, not part of the entry).
// Usage: node tools/shoot.mjs   (serves game/ itself, writes screenshots/)
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = join(root, 'game', path === '/' ? 'index.html' : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(8937, r));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

const shots = [
  ['1-bakery-lane.jpg', '?shot=play&level=1&found=4'],
  ['2-harbor-dusk.jpg', '?shot=play&level=2&found=4'],
  ['3-night-greenhouse.jpg', '?shot=play&level=3&found=3'],
  ['4-every-lie-found.jpg', '?shot=win&level=1&found=11'],
];
for (const [name, query] of shots) {
  await page.goto(`http://localhost:8937/${query}`, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(root, 'screenshots', name), type: 'jpeg', quality: 82 });
  console.log('shot', name);
}

// Smoke test: real play — start level 1, click a known difference on the
// right panel (the sun at scene coords 692,86), then a wrong spot, then hint.
await page.goto('http://localhost:8937/', { waitUntil: 'load' });
await page.waitForTimeout(500);
await page.click('#overlay-actions button.primary');
await page.waitForTimeout(300);
const panel = await page.locator('#panel-right').boundingBox();
const clickScene = async (x, y) => {
  await page.mouse.click(panel.x + (x / 800) * panel.width, panel.y + (y / 600) * panel.height);
  await page.waitForTimeout(350);
};
await clickScene(692, 86);   // sun-rays difference
await clickScene(400, 560);  // wrong spot (street)
await page.click('#hint-btn');
await page.waitForTimeout(400);
const remaining = await page.textContent('#remaining');
const score = await page.textContent('#score');
const markers = await page.locator('#markers-right .marker').count();
console.log(JSON.stringify({ remaining, score, markers, errors }, null, 2));

await browser.close();
server.close();
if (errors.length) process.exit(1);
