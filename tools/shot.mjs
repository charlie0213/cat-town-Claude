// Made by Claude — 開發用：模型截圖。用法 node tools/shot.mjs out.png cols items.json
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [, , out, cols, src, w = '1400', ar = '1'] = process.argv; const items = src.startsWith('[') ? src : fs.readFileSync(src, 'utf8');
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: +w, height: 900 } }); p.on('console', m => { if (m.type() !== 'debug' && !/vite|DevTools/.test(m.text())) console.log(m.text().slice(0, 600)); }); p.on('pageerror', e => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
await p.goto(`http://localhost:5199/dev/sheet.html?cols=${cols}&w=${w}&ar=${ar}&items=${encodeURIComponent(items)}`); await p.waitForFunction('window.__done', null, { timeout: 45000 }); await p.locator('canvas').screenshot({ path: out }); await b.close();
