// Made by Claude — 開發用：平板轉向、分割視窗、載入途中改大小、瀏覽器漏掉通知時，3D 畫面都不能被拉寬或壓扁。node tools/bot-fit.mjs [截圖資料夾]
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const SH = process.argv[2], PORT = process.env.PORT ?? 5199, s = JSON.parse(fs.readFileSync('public/models/dev/save-late.json', 'utf8')); Object.assign(s, { report: null, pend: [], focus: null }); s.opt.quality = 'low';
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }); let bad = 0, n = 0; const ok = (t, v, d = '') => { n++; if (!v) bad++; console.log(v ? '通過' : '失敗', t, d); };
const open = async (deaf, w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('錯誤', e.message); }); await p.addInitScript(([v, deaf]) => { localStorage.setItem('cat-town-claude/guest', v); if (deaf) for (const t of ['resize', 'orientationchange']) addEventListener(t, e => e.stopImmediatePropagation(), true); }, [JSON.stringify(s), deaf]); await p.goto(`http://localhost:${PORT}/`, { waitUntil: 'commit' }); return p; };
/** 畫布的像素比例、鏡頭比例都要和螢幕上看到的一樣 */
const see = p => p.evaluate(() => { const c = document.getElementById('game'), r = c.getBoundingClientRect(), a = r.width / r.height; return { win: [innerWidth, innerHeight], buf: +(c.width / c.height / a).toFixed(3), cam: +(G.w.cam.aspect / a).toFixed(3) }; }), good = v => Math.abs(v.buf - 1) < .01 && Math.abs(v.cam - 1) < .01;
const check = async (p, t) => { await p.waitForTimeout(1300); const v = await see(p); ok(t, good(v), JSON.stringify(v)); };
await Promise.all([[false, '一般'], [true, '漏掉通知']].map(async ([deaf, k]) => {
  const p = await open(deaf, 834, 1178); await p.waitForSelector('#game', { state: 'attached' }); await p.waitForTimeout(700); await p.setViewportSize({ width: 1210, height: 802 }); await p.waitForSelector('.title .btn', { timeout: 40000 }); await check(p, k + '：載入途中從直放轉成橫放'); await p.tap('.title .btn'); await p.waitForFunction("G.mode==='town'", null, { timeout: 30000 }); await check(p, k + '：進入小鎮'); if (SH) await p.screenshot({ path: `${SH}/fit-${deaf ? 'deaf' : 'ok'}.png` });
  for (const [w, h, t] of [[834, 1178, '轉成直放'], [1210, 802, '轉回橫放'], [600, 802, '分割視窗'], [980, 700, '自由調整視窗'], [1210, 834, '放回全螢幕']]) { await p.setViewportSize({ width: w, height: h }); await check(p, `${k}：${t}`); }
}));
await b.close(); console.log(`${n - bad}／${n}`); process.exit(bad ? 1 : 0);
