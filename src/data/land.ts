// Made by Claude — 街區地塊與地勢（座標單位：格；建模工具與遊戲共用同一份）
export type AreaId = 'front' | 'shop' | 'onsen' | 'shrine' | 'port';
export interface Area { id: AreaId; name: string; x: number; z: number; w: number; d: number; intro: string }
export const AREAS: Area[] = [
  { id: 'front', name: '車站前', x: 0, z: 0, w: 8, d: 8, intro: '第一塊土地。鐵軌的盡頭，就是家的開頭。' },
  { id: 'shop', name: '商店街', x: 8, z: 0, w: 12, d: 8, intro: '有香味、有招呼聲，還有慢慢走的貓。' },
  { id: 'onsen', name: '溫泉街', x: 8, z: -12, w: 12, d: 12, intro: '地面冒著熱氣，像小鎮在呼吸。' },
  { id: 'shrine', name: '神社山坡', x: 0, z: -12, w: 8, d: 12, intro: '石階往上，風鈴往下。' },
  { id: 'port', name: '港口', x: 0, z: 8, w: 20, d: 8, intro: '雲海在這裡拍打岸邊。' },
];
export const AREA = Object.fromEntries(AREAS.map(a => [a.id, a])) as Record<AreaId, Area>;
export const HILL = .8;
const ss = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/** 神社山坡的高度：z 由 0 往北三格爬升到 HILL */
export const hillAt = (z: number) => HILL * ss(-z / 3);
/** 主島地面高度 */
export const mainHeight = (x: number, z: number) => x < 8 && z < 0 ? hillAt(z) : 0;
export const THEME_SIZE = 12;
export type ThemeId = 'bamboo' | 'rice' | 'valley' | 'market' | 'snow' | 'flower' | 'star';
