// Made by Claude — 自動測試共用：列車依真實時間進站，測試當天剛好有車時會插播進站動畫；不測列車的項目先讓它別來
export const calm = () => { const k = setInterval(() => { const R = window.eval("typeof G === 'undefined' ? null : G.w?.rail"); if (!R) return; clearInterval(k); Object.defineProperty(R, 'on', { get: () => false, set() { } }); }, 20); };
