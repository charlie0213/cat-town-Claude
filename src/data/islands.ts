// Made by Claude — 無限浮島：由主題、地形、任務模板與裝飾組合產生
import type { Goal } from './quests';
import { THEME_SIZE, ThemeId } from './land';
export interface ThemeDef { id: ThemeId; name: string; b: string; words: string[]; decor: string; scenery: string[]; find: { e: string; prop: string; text: string }; light: string; intro: string }
export const THEMES: ThemeDef[] = [
  { id: 'bamboo', name: '竹林', b: 'bamboohut', words: ['青', '風聲', '竹影', '綠雨', '晨霧'], decor: 'bamboo', scenery: ['bamboo-grove', 'rock-a', 'bamboo-grove', 'rock-b'], find: { e: 'isle', prop: 'prop-tea-leaf', text: '收集竹林裡的嫩葉' }, light: 'stone-lantern', intro: '風一吹，整座島都在說話。' },
  { id: 'rice', name: '稻田', b: 'watermill', words: ['黃金', '蛙鳴', '新米', '水鏡', '稻香'], decor: 'nobori', scenery: ['paddy', 'paddy', 'rock-b', 'paddy'], find: { e: 'isle', prop: 'prop-small-bell', text: '找回趕鳥用的鈴鐺' }, light: 'andon', intro: '水田像一面面小鏡子，裝著天空。' },
  { id: 'valley', name: '溫泉山谷', b: 'ryokan', words: ['湯煙', '石上', '白霧', '月見', '紅橋'], decor: 'shishi', scenery: ['rock-a', 'prop-steam-hole', 'rock-a', 'prop-steam-hole'], find: { e: 'isle', prop: 'prop-onsen-bubble', text: '追回跑掉的溫泉泡泡' }, light: 'stone-lantern', intro: '熱氣從石縫裡冒出來，暖暖的。' },
  { id: 'market', name: '燈籠夜市', b: 'yatai', words: ['千燈', '宵夜', '太鼓', '金魚', '夜風'], decor: 'barrels', scenery: ['lantern-string', 'lantern-string', 'lantern-string'], find: { e: 'isle', prop: 'prop-old-coin', text: '撿起掉在地上的古錢' }, light: 'chochin', intro: '白天很安靜，晚上很吵，剛剛好。' },
  { id: 'snow', name: '雪國', b: 'kamakura', words: ['初雪', '銀色', '靜雪', '冰花', '暖窗'], decor: 'snow-lantern', scenery: ['snow-pile', 'pine', 'snow-pile', 'pine'], find: { e: 'isle', prop: 'prop-snow-ball', text: '收集魔法雪球' }, light: 'snow-lantern', intro: '四季都有雪的島。腳印會留很久。' },
  { id: 'flower', name: '花海', b: 'flowershop', words: ['百花', '蜜香', '彩虹', '微風', '蝶影'], decor: 'flowerbed', scenery: ['flower-field', 'flower-field', 'sakura', 'flower-field'], find: { e: 'isle', prop: 'prop-magic-petal', text: '接住飛起來的花瓣' }, light: 'gas-lamp', intro: '走路要小心，花都很矮。' },
  { id: 'star', name: '星見高原', b: 'observatory', words: ['銀河', '流星', '夜空', '北斗', '星屑'], decor: 'cat-statue', scenery: ['star-stone', 'rock-a', 'star-stone', 'rock-b'], find: { e: 'isle', prop: 'prop-star', text: '撿起掉下來的星星' }, light: 'andon', intro: '離天空最近的島，伸手就有星星。' },
];
export const THEME = Object.fromEntries(THEMES.map(t => [t.id, t])) as Record<ThemeId, ThemeDef>;
const SUFFIX = ['之丘', '小島', '之里', '岬', '庭園', '平原', '小徑'];
const FEATURES = ['ring', 'corner', 'rows', 'scatter'] as const;
export function rngOf(seed: number) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export interface IsleSpec { theme: ThemeId; name: string; feature: typeof FEATURES[number]; quests: IsleQuest[] }
export interface IsleQuest { title: string; talk: string; end: string; goals: Goal[]; bp?: Record<string, number>; give?: Record<string, number>; coins: number; lightup?: boolean }
/** 依序號與種子決定主題；不會與前兩座重複 */
export function pickTheme(seed: number, recent: ThemeId[]): ThemeId { const r = rngOf(seed); const pool = THEMES.filter(t => !recent.slice(-2).includes(t.id)); const fresh = pool.filter(t => !recent.includes(t.id)); const p = fresh.length ? fresh : pool; return p[Math.floor(r() * p.length)].id; }
export function isleSpec(theme: ThemeId, seed: number): IsleSpec {
  const r = rngOf(seed ^ 0x5bd1e995), T = THEME[theme], pick = <X>(a: readonly X[]) => a[Math.floor(r() * a.length)]; const name = pick(T.words) + pick(SUFFIX), n = 3 + Math.floor(r() * 3), m = 3 + Math.floor(r() * 2);
  const mid: IsleQuest[] = [
    { title: T.find.text, talk: `島上散落著${n}個東西，一起找找看吧。`, end: '都找齊了，這座島好像記起了什麼。', goals: [{ t: 'ev', e: 'isle', n, text: T.find.text }], coins: 30 },
    { title: '替新島添點顏色', talk: '房子旁邊空空的。這些送你，放在喜歡的位置就好。', end: '這樣看起來，就像有人住很久了。', give: { [T.decor]: 2 }, goals: [{ t: 'decor', tag: ({ bamboo: 'tree', nobori: 'flower', shishi: 'bench', barrels: 'bench', 'snow-lantern': 'light', flowerbed: 'flower', 'cat-statue': 'cat' } as const)[T.decor as 'bamboo'] ?? 'light', n: 2 }], coins: 30 },
    { title: '給客人坐的地方', talk: '走了這麼遠，客人一定想坐下來看看風景。', end: '坐下來以後，雲看起來比較慢。', give: { 'red-bench': 2 }, goals: [{ t: 'decor', tag: 'bench', n: 2, near: T.b, r: 5 }], coins: 30 },
    { title: '鋪一條小路', talk: '門口到島邊，鋪幾塊石頭吧。', end: '有路，就有人會來。', give: { 'path-stone': 6 }, goals: [{ t: 'decor', tag: 'path', n: 6 }], coins: 25 },
  ];
  if (T.decor === 'nobori' || T.decor === 'barrels' || T.decor === 'shishi') mid[1] = { ...mid[1], give: { [T.decor]: 1, flowerbed: 2 }, goals: [{ t: 'decor', tag: 'flower', n: 2 }] };
  const a = Math.floor(r() * mid.length), b = (a + 1 + Math.floor(r() * (mid.length - 1))) % mid.length;
  return { theme, name, feature: pick(FEATURES), quests: [
    { title: '這座島的第一棟房子', talk: T.intro + '先蓋一棟適合這裡的房子吧。', end: '門打開的那一刻，島就醒了。', bp: { [T.b]: 1 }, goals: [{ t: 'build', b: T.b, n: 1 }], coins: 50 }, mid[a], mid[b],
    { title: '點亮' + name, talk: `掛上${m}盞燈，讓遠方的船也看得見這裡。`, end: '燈亮了。飛船又發現新的島影了！', give: { [T.light]: m }, goals: [{ t: 'decor', tag: 'light', n: m }], coins: 80, lightup: true }] };
}
export interface Scenery { id: string; x: number; z: number; w: number; d: number; r: number }
const SIZE: Record<string, [number, number]> = { 'bamboo-grove': [2, 2], paddy: [2, 2], 'flower-field': [2, 2], 'lantern-string': [3, 1], 'rock-a': [1, 1], 'rock-b': [1, 1], susuki: [1, 1], 'prop-steam-hole': [1, 1], 'snow-pile': [1, 1], 'star-stone': [1, 1], pine: [1, 1], sakura: [1, 1] };
/** 景觀只放在外圈兩格，中央永遠留有足夠空地 */
export function scenery(theme: ThemeId, seed: number): Scenery[] {
  const r = rngOf(seed + 77), T = THEME[theme], out: Scenery[] = [], S = THEME_SIZE, used = new Set<string>(), f = isleSpec(theme, seed).feature; const total = f === 'scatter' ? 12 : f === 'ring' ? 14 : 10; for (let i = 0, guard = 0; out.length < total && guard < 200; guard++) { const id = T.scenery[i % T.scenery.length], [w0, d0] = SIZE[id] ?? [1, 1], side = f === 'corner' ? (r() < .5 ? 0 : 1) : f === 'rows' ? (r() < .5 ? 0 : 2) : Math.floor(r() * 4), rot = (side % 2) + (r() < .5 ? 2 : 0), [w, d] = rot % 2 ? [d0, w0] : [w0, d0]; const t = Math.floor(r() * (S - Math.max(w, d) + 1)); const x = side === 0 ? Math.min(t, S - w) : side === 1 ? 0 : side === 2 ? Math.min(t, S - w) : S - w, z = side === 0 ? 0 : side === 1 ? Math.min(t, S - d) : side === 2 ? S - d : Math.min(t, S - d); if (side === 2 && x < 8 && x + w > 4) continue; let ok = true; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) if (used.has(x + a + ',' + (z + b))) ok = false; if (!ok) continue; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) used.add(x + a + ',' + (z + b)); out.push({ id, x, z, w, d, r: rot }); i++; } return out;
}
