// Made by Claude — 存檔結構、地圖佔用與任務判定（純函式，瀏覽器與雲端共用）
import { BUILDING, DAILY_INCOME_CAP } from '../data/buildings';
import { DECOR, Tag } from '../data/decor';
import { AREA, AREAS, AreaId, THEME_SIZE, ThemeId } from '../data/land';
import { Goal, MAIN, SIDES, Season } from '../data/quests';
import { IsleQuest, isleSpec, scenery } from '../data/islands';
import type { FindKind } from '../data/quests';
import type { Rail } from '../data/trains';

export interface Look { hair: string; hairColor: string; skin: string; outfit: string }
export interface Bld { k: number; id: string; isle: number; x: number; z: number; r: number; /** 已完工等級，0 為第一次施工中 */ lv: number; /** 本次施工需要與已累積的分鐘 */ need: number; got: number; /** 收入計算起點 */ t: number; st?: boolean; x0?: boolean }
export interface Dec { k: number; id: string; isle: number; x: number; z: number; r: number; /** 購買價格；0 為贈品 */ p: number }
export interface CatSt { t: number; nick?: string; love: number; day: number; dl: number; /** 小任務進度 */ q: string[]; qd?: boolean; own?: boolean; wear: Record<string, string>; isle: number; shiny?: boolean; shinyOn?: boolean }
export interface Side { k: number; t: string; cat: string; n: number; ev: string[]; on?: boolean; given?: Record<string, number> }
export interface Focus { id: string; start: number; dur: number; target: number | null; subject: string; cat: string | null; tut?: boolean }
export interface Report { id: string; min: number; dur: number; full: boolean; coins: number; mats: number; bonusC: number; bonusM: number; extra: number; target: number | null; from: number; to: number; need: number; done: boolean; lv: number; lvUp: number; gifts: Record<string, number>; subject: string; at: number }
export interface Draw { k: number; kind: 'cat' | 'shiny' | 'decor'; id: string; tier: string; main?: boolean }
export interface Isle { theme: ThemeId | 'main'; seed: number; name: string; q: number; acc: boolean; ev: string[]; lit: boolean; at: number }
export interface Find { k: number; t: FindKind; isle: number }
export interface Opt { season: 'auto' | 'month' | Season; music: number; sfx: number; amb: number; reduce: boolean; notify: boolean; quality: 'auto' | 'low' | 'high'; subjects: string[]; tz: number; visit: boolean }
export interface Save {
  v: 1; uid: number; seed: number; created: number; name: string; look: Look; intro: boolean; tut: string[];
  coins: number; mats: number; exp: number; snack: number; tix: number;
  areas: AreaId[]; lit: AreaId[]; isles: Isle[]; bld: Bld[]; dec: Dec[]; inv: Record<string, number>; bp: Record<string, number>; known: string[];
  main: { i: number; acc: boolean; ev: string[] }; chapter: boolean;
  side: Side[]; sideLast: string[]; sideNo: number; finds: Find[]; findT: number;
  cats: Record<string, CatSt>; wears: string[]; walk: string | null;
  gacha: { on: boolean; n: number; sp: number; hi: number }; pend: Draw[];
  focus: Focus | null; report: Report | null; stats: Record<string, Record<string, number>>; plays: number;
  day: { d: number; shop: number; side: number }; days: number; seas: Record<string, { n: number; t: number; f: number }>;
  opt: Opt; recent: { a: string; r: unknown }[];
  /** 玩家安排過的自然樹：編號 → 0 收在倉庫、[x, z] 搬過、[x, z, 島] 搬到別座島。沒動過的不記 */ trees?: Record<string, 0 | [number, number] | [number, number, number]>;
  /** 規則版本：2 起裝飾用新價格、樹要自己買、列車會來 */ rv?: number; rail?: Rail;
}
/** 自然樹的編號：主島用街區（front:0），浮島用島（i2:0） */
export const treeIsle = (s: Save, key: string): number | null => { const m = /^(?:(front|shop|onsen|shrine|port)|i([1-9]\d{0,2})):\d$/.exec(key); if (!m) return null; if (m[1]) return s.areas.includes(m[1] as AreaId) ? 0 : null; return s.isles[+m[2]] ? +m[2] : null; };
export const newSave = (now: number, seed: number, tz = 480): Save => ({
  v: 1, uid: 10, seed, created: now, name: '', look: { hair: 'short', hairColor: '#5a4038', skin: '#f0c9a8', outfit: 'yukata' }, intro: false, tut: [], coins: 0, mats: 0, exp: 0, snack: 2, tix: 0,
  areas: ['front'], lit: [], isles: [{ theme: 'main', seed: 0, name: '貓咪小鎮', q: 0, acc: false, ev: [], lit: false, at: now }], bld: [], dec: [{ k: 2, id: 'bush', isle: 0, x: 7, z: 7, r: 0, p: 0 }], inv: {}, bp: {}, known: [],
  main: { i: 0, acc: false, ev: [] }, chapter: false, side: [], sideLast: [], sideNo: 0, finds: [], findT: now, cats: {}, wears: [], walk: null, gacha: { on: false, n: 0, sp: 0, hi: 0 }, pend: [], focus: null, report: null, stats: {}, plays: 0,
  day: { d: 0, shop: 0, side: 0 }, days: 0, seas: {}, opt: { season: 'auto', music: .5, sfx: .7, amb: .5, reduce: false, notify: false, quality: 'auto', subjects: ['國文', '英文', '數學', '自然', '社會'], tz, visit: false }, recent: [], rv: 2,
});
export const dayOf = (now: number, tz: number) => Math.floor((now + tz * 60000) / 86400000);
export const dayKey = (d: number) => new Date(d * 86400000).toISOString().slice(0, 10);

// ── 等級 ──
export const expFor = (lv: number) => 15 * (lv - 1) + 5 * (lv - 1) * (lv - 2);
export function levelOf(exp: number) { let l = 1; while (expFor(l + 1) <= exp) l++; return l; }
export const loveLevel = (v: number) => v >= 200 ? 5 : v >= 120 ? 4 : v >= 60 ? 3 : v >= 20 ? 2 : 1;
export const LOVE_AT = [0, 20, 60, 120, 200];

// ── 地圖 ──
export const sizeOf = (kind: 'b' | 'd', id: string, r: number): [number, number] => { const o = kind === 'b' ? BUILDING[id] : id === 'gacha' || id === 'wild' ? { w: 1, d: 1 } : DECOR[id]; return r % 2 ? [o.d, o.w] : [o.w, o.d]; };
export const bounds = (isle: number): [number, number, number, number] => isle === 0 ? [0, -12, 20, 16] : [0, 0, THEME_SIZE, THEME_SIZE];
export const areaAt = (x: number, z: number): AreaId | null => AREAS.find(a => x >= a.x && x < a.x + a.w && z >= a.z && z < a.z + a.d)?.id ?? null;
export function landAt(s: Save, isle: number, x: number, z: number) { if (isle === 0) { const a = areaAt(x, z); return !!a && s.areas.includes(a); } return x >= 0 && z >= 0 && x < THEME_SIZE && z < THEME_SIZE; }
export const slopeAt = (isle: number, x: number, z: number) => isle === 0 && x < 8 && z >= -3 && z < 0;
const K = (x: number, z: number) => x * 1000 + z;
/** 佔用圖：solid 為建築與裝飾，path 為地板與道路，over 為能走過去的物件（鳥居），prop 為 solid 裡下面還能補鋪地板的裝飾 */
export function occupy(s: Save, isle: number, skip = -1) {
  const solid = new Map<number, number>(), path = new Map<number, number>(), over = new Map<number, number>(), prop = new Set<number>(); const fill = (m: Map<number, number>, k: number, x: number, z: number, w: number, d: number) => { for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) m.set(K(x + a, z + b), k); };
  for (const b of s.bld) if (b.isle === isle && !b.st && b.k !== skip) fill(solid, b.k, b.x, b.z, ...sizeOf('b', b.id, b.r)); for (const e of s.dec) if (e.isle === isle && e.k !== skip) { const M = e.id.startsWith('path-') ? path : DECOR[e.id]?.walk ? over : solid, [w, d] = sizeOf('d', e.id, e.r); fill(M, e.k, e.x, e.z, w, d); if (M === solid) for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) prop.add(K(e.x + a, e.z + b)); }
  if (isle > 0) { const I = s.isles[isle]; for (const c of scenery(I.theme as ThemeId, I.seed)) fill(solid, -2, c.x, c.z, c.w, c.d); } return { solid, path, over, prop, at: (m: Map<number, number>, x: number, z: number) => m.get(K(x, z)) };
}
/** 地板上面可以蓋房子、放裝飾；裝飾下面也能補鋪地板。同一格不能有兩塊地板或兩樣東西 */
export function canPlace(s: Save, isle: number, kind: 'b' | 'd', id: string, x: number, z: number, r: number, skip = -1, occ = occupy(s, isle, skip)): boolean {
  const [w, d] = sizeOf(kind, id, r), df = kind === 'd' ? DECOR[id] : undefined, isPath = !!df && id.startsWith('path-');
  for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) { const X = x + a, Z = z + b; if (!landAt(s, isle, X, Z)) return false; if (slopeAt(isle, X, Z) && !df?.hill) return false; if (isle === 0 && kind === 'b' && w > 1 && areaAt(X, Z) === 'shrine' !== (areaAt(x, z) === 'shrine')) return false; const q = K(X, Z); if (isPath) { if (occ.path.has(q) || occ.solid.has(q) && !occ.prop.has(q)) return false; continue; } if (occ.solid.has(q) || occ.over.has(q)) return false; if (id === 'wild' && occ.path.has(q)) return false; }
  return true;
}
/** 幫玩家找一個舒服的空位：避開邊緣、門前留路、靠近街區 */
export function autoSpot(s: Save, isle: number, kind: 'b' | 'd', id: string, o: { area?: AreaId; near?: [number, number, number]; r?: number; skip?: number; /** 這個位置能不能用（例如鐵軌上不行） */ ban?: (x: number, z: number, w: number, d: number) => boolean } = {}): { x: number; z: number; r: number } | null {
  const [x0, z0, x1, z1] = bounds(isle), occ = occupy(s, isle, o.skip); let best: { x: number; z: number; r: number } | null = null, bs = -1e9; const rs = o.r !== undefined ? [o.r] : kind === 'b' ? [0] : [0]; for (const r of rs) { const [w, d] = sizeOf(kind, id, r); for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) { if (!canPlace(s, isle, kind, id, x, z, r, o.skip, occ) || o.ban?.(x, z, w, d)) continue; const cx = x + w / 2, cz = z + d / 2; if (o.near && Math.max(Math.abs(cx - o.near[0]), Math.abs(cz - o.near[1])) > o.near[2]) continue; let v = -Math.abs(cx - Math.round(cx / 4) * 4) * .02; /* 有空地就先用空地，不把路擋住 */ if (id.startsWith('path-') ? occ.solid.has(K(x, z)) : [...Array(w * d)].some((_, i) => occ.path.has(K(x + i % w, z + Math.floor(i / w))))) v -= 60; if (o.area) v += areaAt(cx, cz) === o.area ? 20 : 0; if (kind === 'b') { let front = 0; for (let a = 0; a < w; a++) if (landAt(s, isle, x + a, z + d) && !occ.solid.has(K(x + a, z + d))) front++; v += front === w ? 8 : front * .5; let side = 0; for (let b = 0; b < d; b++) { if (occ.solid.has(K(x - 1, z + b)) || occ.solid.has(K(x + w, z + b))) side++; } v -= side * .7; let back = 0; for (let a = 0; a < w; a++) if (occ.solid.has(K(x + a, z - 1))) back++; v -= back * 1.6; const edge = isle ? [0, 0] : [o.area ? AREA[o.area].x : x0, o.area ? AREA[o.area].z : z0]; v -= (z - edge[1]) * .35 + (x - edge[0]) * .12; } else { let n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (occ.solid.has(K(x + a, z + b))) n++; v += n === 1 ? 1 : n ? -n : 0; for (const b of s.bld) if (b.isle === isle && !b.st) { const [bw, bd] = sizeOf('b', b.id, b.r); if (x >= b.x && x < b.x + bw && z === b.z + bd) v -= 6; } if (o.near) v -= Math.hypot(cx - o.near[0], cz - o.near[1]) * .3; v += ((x * 7 + z * 13) % 5) * .05; } if (v > bs) { bs = v; best = { x, z, r }; } } } return best;
}
export const center = (b: { id: string; x: number; z: number; r: number }, kind: 'b' | 'd'): [number, number] => { const [w, d] = sizeOf(kind, b.id, b.r); return [b.x + w / 2, b.z + d / 2]; };

// ── 任務進度 ──
/** 還要鋪哪些格子才能把兩棟建築連起來（沿用已有的路）；沒有空位時回傳 null */
export function route(s: Save, isle: number, from: string, to: string): [number, number][] | null {
  const occ = occupy(s, isle), key = (x: number, z: number) => x + ',' + z, has = (x: number, z: number) => occ.at(occ.path, x, z) !== undefined; const ring = (id: string) => s.bld.filter(b => b.id === id && b.isle === isle && b.lv > 0 && !b.st).flatMap(b => { const [w, d] = sizeOf('b', b.id, b.r), o: [number, number][] = []; for (let i = 0; i < w; i++) o.push([b.x + i, b.z + d], [b.x + i, b.z - 1]); for (let j = 0; j < d; j++) o.push([b.x - 1, b.z + j], [b.x + w, b.z + j]); return o; });
  const goal = new Set(ring(to).map(p => key(...p))), cost = new Map<string, number>(), prev = new Map<string, [number, number] | null>(); const step = (x: number, z: number) => has(x, z) ? 0 : !occ.at(occ.solid, x, z) && canPlace(s, isle, 'd', 'path-stone', x, z, 0, -1, occ) ? 1 : -1; let open: [number, number, number][] = []; for (const [x, z] of ring(from)) { const c = step(x, z), k = key(x, z); if (c < 0 || cost.has(k)) continue; cost.set(k, c); prev.set(k, null); open.push([x, z, c]); }
  while (open.length) { open.sort((a, b) => b[2] - a[2]); const [x, z, c] = open.pop()!; if (c > cost.get(key(x, z))!) continue; if (goal.has(key(x, z))) { const out: [number, number][] = []; for (let p: [number, number] | null = [x, z]; p; p = prev.get(key(...p)) ?? null) if (!has(...p)) out.push(p); return out.reverse(); } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b, q = step(X, Z), k = key(X, Z); if (q < 0 || (cost.get(k) ?? 1e9) <= c + q) continue; cost.set(k, c + q); prev.set(k, [x, z]); open.push([X, Z, c + q]); } } return null;
}
function linked(s: Save, isle: number, from: string, to: string): boolean {
  const occ = occupy(s, isle), A = s.bld.filter(b => b.id === from && b.isle === isle && !b.st), B = s.bld.filter(b => b.id === to && b.isle === isle && !b.st && b.lv > 0); const around = (b: Bld) => { const [w, d] = sizeOf('b', b.id, b.r), o: number[] = []; for (let a = 0; a < w; a++) o.push(K(b.x + a, b.z - 1), K(b.x + a, b.z + d)); for (let c = 0; c < d; c++) o.push(K(b.x - 1, b.z + c), K(b.x + w, b.z + c)); return o; };
  for (const a of A) { const ad = around(a), goal = new Set(B.flatMap(around)); if (B.some(b => { const [w, d] = sizeOf('b', b.id, b.r); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) if (ad.includes(K(b.x + i, b.z + j))) return true; return false; })) return true; const q = ad.filter(k => occ.path.has(k)), seen = new Set(q); while (q.length) { const k = q.pop()!; if (goal.has(k)) return true; for (const n of [k + 1000, k - 1000, k + 1, k - 1]) if (occ.path.has(n) && !seen.has(n)) { seen.add(n); q.push(n); } } } return false;
}
export function countTag(s: Save, isle: number, tag: Tag, o: { near?: string; r?: number; area?: AreaId } = {}) { const ds = s.dec.filter(d => d.isle === isle && DECOR[d.id]?.tags.includes(tag)); const bs = o.near ? s.bld.filter(b => b.id === o.near && b.isle === isle && !b.st) : []; return ds.filter(d => { const [x, z] = center(d, 'd'); if (o.area && areaAt(d.x, d.z) !== o.area) return false; if (o.near) return bs.some(b => { const [w, e] = sizeOf('b', b.id, b.r); return Math.max(b.x - x, x - b.x - w, b.z - z, z - b.z - e) <= (o.r ?? 4); }); return true; }).length; }
export interface Prog { text: string; n: number; of: number; ok: boolean }
export function goalProg(s: Save, g: Goal, ev: string[], isle = 0): Prog {
  if (g.t === 'build') { const n = s.bld.filter(b => b.id === g.b && b.lv > 0 && (isle === 0 || b.isle === isle)).length; const cur = s.bld.find(b => b.id === g.b && b.lv === 0 && (isle === 0 || b.isle === isle)); return { text: `蓋好${BUILDING[g.b].name}` + (cur ? `（已施工 ${cur.got}／${cur.need} 分鐘）` : ''), n: Math.min(n, g.n), of: g.n, ok: n >= g.n }; }
  if (g.t === 'decor') { const n = countTag(s, isle, g.tag, g); const nm = { lantern: '燈籠', light: '燈', bench: '長椅', tree: '樹', sakura: '櫻花樹', pot: '盆栽', path: '道路', box: '紙箱', torii: '鳥居', bell: '風鈴', flower: '花', cat: '貓咪小物' }[g.tag]; return { text: (g.near ? `在${BUILDING[g.near].name}附近` : g.area ? `在${AREA[g.area].name}` : '') + `放${nm}`, n: Math.min(n, g.n), of: g.n, ok: n >= g.n }; }
  if (g.t === 'path') { const ok = linked(s, isle, g.from, g.to); return { text: `用道路連接${BUILDING[g.from].name}與${BUILDING[g.to].name}`, n: ok ? 1 : 0, of: 1, ok }; }
  const n = ev.filter(e => e.startsWith(g.e + ':')).length; return { text: g.text, n: Math.min(n, g.n), of: g.n, ok: n >= g.n };
}
export const mainQuest = (s: Save) => s.chapter ? null : MAIN[s.main.i] ?? null;
export function isleQuest(s: Save, i: number): IsleQuest | null { const I = s.isles[i]; if (!I || I.theme === 'main' || I.lit) return null; return isleSpec(I.theme as ThemeId, I.seed).quests[I.q] ?? null; }
export const mainProg = (s: Save) => mainQuest(s)?.goals.map(g => goalProg(s, g, s.main.ev)) ?? [];
export const isleProg = (s: Save, i: number) => isleQuest(s, i)?.goals.map(g => goalProg(s, g, s.isles[i].ev, i)) ?? [];
export const sideDef = (q: Side) => SIDES.find(x => x.id === q.t)!;
export function sideProg(s: Save, q: Side): Prog { const d = sideDef(q); if (d.goal.t === 'ev') { const n = q.ev.length; return { text: d.goal.text, n: Math.min(n, d.goal.n), of: d.goal.n, ok: n >= d.goal.n }; } const g = d.goal, have = s.dec.filter(e => DECOR[e.id]?.tags.includes(g.tag)).length, n = Math.max(0, have - (q.n - g.add)); return { text: '放好送來的東西', n: Math.min(n, g.add), of: g.add, ok: have >= q.n }; }

// ── 店鋪 ──
export const shopRate = (b: Bld) => BUILDING[b.id].income / 4 * (1 + .2 * (Math.max(1, b.lv) - 1));
export const shopCap = (b: Bld) => Math.round(shopRate(b) * 8);
export const shopPot = (b: Bld, now: number) => b.lv < 1 || b.st || !BUILDING[b.id].income ? 0 : Math.floor(Math.min(shopCap(b), Math.max(0, now - b.t) / 3600000 * shopRate(b)));
export const shopLeft = (s: Save, now: number) => { const d = dayOf(now, s.opt.tz); return d > s.day.d ? DAILY_INCOME_CAP : Math.max(0, DAILY_INCOME_CAP - s.day.shop); };
export const focusLeft = (f: Focus, now: number) => Math.max(0, f.start + f.dur * 60000 - now);
export const activeCats = (s: Save, isle: number) => Object.entries(s.cats).filter(([, c]) => c.isle === isle).map(([id]) => id);
