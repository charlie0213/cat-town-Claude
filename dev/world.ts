// Made by Claude — 開發用：直接載入示範進度檢查 3D 世界
import { World } from '../src/world/world';
const q = new URLSearchParams(location.search); const s = await (await fetch('/models/dev/save-' + (q.get('s') ?? 'early') + '.json')).json(); const w = new World(document.getElementById('c') as HTMLCanvasElement); (window as any).w = w; w.auto = false; w.setQuality((q.get('q') as any) ?? 'high'); await w.init(s); if (q.get('isle')) w.setIsle(+q.get('isle')!);
let last = performance.now(); let n = 0; const loop = (t: number) => { const dt = Math.min(.05, (t - last) / 1000); last = t; w.frame(dt); n++; (window as any).frames = n; requestAnimationFrame(loop); }; requestAnimationFrame(loop); (window as any).__ready = true;
