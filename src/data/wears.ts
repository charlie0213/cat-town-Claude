// Made by Claude — 一般配件與祭典配件（所有貓都能使用）
import type { Slot } from './cats';
export interface WearDef { id: string; name: string; slot: Slot; space: 'neck' | 'head' | 'body' | 'tail'; festival?: 'spring' | 'summer' | 'autumn' | 'winter'; hint: string }
export const WEARS: WearDef[] = [
  { id: 'scarf', name: '針織圍巾', slot: 'neck', space: 'neck', hint: '完成支線' },
  { id: 'kasa', name: '斗笠', slot: 'head', space: 'head', hint: '完成支線' },
  { id: 'bell', name: '鈴鐺項圈', slot: 'neck', space: 'neck', hint: '第一家店開張' },
  { id: 'bow', name: '藍色蝴蝶結', slot: 'neck', space: 'neck', hint: '完成支線' },
  { id: 'cape', name: '酒紅披風', slot: 'back', space: 'body', hint: '小發現' },
  { id: 'wreath', name: '小花花圈', slot: 'head', space: 'head', hint: '小發現' },
  { id: 'sunglasses', name: '星星墨鏡', slot: 'face', space: 'head', hint: '拍照支線' },
  { id: 'backpack', name: '綠色小背包', slot: 'back', space: 'body', hint: '新浮島' },
  { id: 'beret', name: '貝雷帽', slot: 'head', space: 'head', hint: '鎮長等級' },
  { id: 'tailbow', name: '尾巴緞帶', slot: 'tail', space: 'tail', hint: '完成支線' },
  { id: 'flowercollar', name: '小花項圈', slot: 'neck', space: 'neck', hint: '小發現' },
  { id: 'leafhat', name: '葉子帽', slot: 'head', space: 'head', hint: '新浮島' },
  { id: 'foxmask', name: '狐狸面具', slot: 'head', space: 'head', festival: 'spring', hint: '賞花會' },
  { id: 'hachimaki', name: '祭典頭巾', slot: 'head', space: 'head', festival: 'summer', hint: '煙火大會' },
  { id: 'obi', name: '賞月腰帶', slot: 'waist', space: 'body', festival: 'autumn', hint: '賞月會' },
  { id: 'lantern', name: '雪燈籠吊飾', slot: 'neck', space: 'neck', festival: 'winter', hint: '雪燈籠節' },
];
export const WEAR = Object.fromEntries(WEARS.map(w => [w.id, w])) as Record<string, WearDef>;
