// Made by Claude — iPhone／iPad 從主畫面開啟時，iOS 會把網頁高度少算一條狀態列（WebKit 313800），畫面底部或頂端會空一塊
import type { Game } from '../game/game';

/** 這台裝置的畫面資訊；顯示在設定頁最下面，回報問題時可以對照 */
export const fit = { gap: 0, top: 0, app: false };
const root = document.documentElement, probe = document.createElement('i');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top,0px)';
/** 整個螢幕比網頁多出來的高度。分割視窗、鍵盤或一般瀏覽器都不算 */
const measure = () => { const tall = innerHeight > innerWidth, a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), W = tall ? a : b, H = tall ? b : a, d = H - innerHeight; return fit.app && Math.abs(innerWidth - W) < 2 && d > 4 && d <= 90 ? d : 0; };
function update(g: Game) {
  fit.top = parseFloat(getComputedStyle(probe).paddingTop) || 0; const gap = measure(); if (gap === fit.gap && root.style.getPropertyValue('--gap')) return; fit.gap = gap;
  /* 網頁從螢幕最頂端開始時，空的是底部：3D 畫面往下延伸；按鈕不動，免得有些 iOS 版本把它們切掉 */
  root.style.setProperty('--gap', (fit.top > 0 ? gap : 0) + 'px'); root.classList.toggle('gap', gap > 0 && fit.top > 0);
  /* 狀態列獨立一條時，網頁本來就剛好；100vh 會多出一條而能捲動，改回 100% */
  for (const e of [root, document.body]) e.style.height = gap > 0 && fit.top === 0 ? '100%' : ''; g.w.resize();
}
const PAPER = '#fffaf2'; let last = '', want = false, n = 0; const c2 = document.createElement('canvas'); c2.width = 4; c2.height = 1; const cx = c2.getContext('2d', { willReadFrequently: true });
/** iOS 26 起狀態列不看 theme-color，只在載入時或固定元素增減時，取網頁頂端的顏色；所以顏色變了就短暫放一條同色的，讓它重新取色 */
let shown = [-99, -99, -99];
const nudge = (c: string) => { const v = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : (c.match(/\d+/g) ?? []).map(Number); if (!fit.app || fit.top > 0 || Math.max(...v.map((x, i) => Math.abs(x - shown[i]))) < 5) return; shown = v; const e = document.createElement('div'); e.className = 'barhue'; e.style.cssText = `position:fixed;left:0;right:0;top:0;height:16px;z-index:99;pointer-events:none;background-color:${c}`; document.body.append(e); setTimeout(() => e.remove(), 80); };
const paint = (c: string) => { if (c === last) return; last = c; root.style.setProperty('--edge', c); document.querySelector('meta[name=theme-color]')?.setAttribute('content', c); nudge(c); };
/** 畫不到的地方，顏色跟著相鄰的畫面走 */
function tick() {
  if (document.hidden || document.querySelector('.load')) return; const tall = innerHeight > innerWidth, low = fit.top > 0;
  if (document.querySelector('.fcs.dim')) paint('#15132a'); else if (low && tall && document.querySelector('.sheet:not(.out), .edit .panel')) paint(PAPER); else if (n++ % 4 === 0) want = true;
}
/** 每畫完一張呼叫一次；需要時才取畫面邊緣的平均顏色 */
export function sampled(cv: HTMLCanvasElement) {
  if (!want || !cx) return; want = false; const h = Math.max(2, Math.round(cv.height * .012)), y = fit.top > 0 ? cv.height - h : 0; cx.drawImage(cv, 0, y, cv.width, h, 0, 0, 4, 1); const d = cx.getImageData(0, 0, 4, 1).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 16; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const f = document.querySelector('.fcs') ? .66 : 1, m = (v: number, k: number) => Math.round(v / 4 * f + k * (1 - f)); paint(`rgb(${m(r, 35)}, ${m(g, 30)}, ${m(b, 58)})`);
}
export function initFit(g: Game) {
  fit.app = (navigator as Navigator & { standalone?: boolean }).standalone === true; document.body.append(probe); update(g); const again = () => { update(g); for (const t of [120, 500, 1200]) setTimeout(() => update(g), t); };
  addEventListener('resize', () => update(g)); addEventListener('orientationchange', again); addEventListener('pageshow', again); document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); }); if (fit.app) { again(); setInterval(tick, 250); }
}
export const fitText = () => `畫面 ${innerWidth}×${innerHeight}／${Math.min(screen.width, screen.height)}×${Math.max(screen.width, screen.height)}・上緣 ${Math.round(fit.top)}・差 ${fit.gap}`;
