// Made by Claude — 可以參拜的神社：藍圖什麼時候送來、參拜時的話與效果
import type { Save } from '../engine/state';

export interface ShrineDef { id: string; /** 拿到藍圖的條件 */ when: string; ok: (s: Save) => boolean; wish: string[]; fx: 'star' | 'heart' | 'drop' | 'spark'; snd: string }
const lit = (s: Save) => s.isles.filter((x, i) => i > 0 && x.lit).length;
/** 依序解鎖；每一座都要自己用專注時間蓋 */
export const SHRINES: ShrineDef[] = [
  { id: 'inari', when: '蓋好貓神神社', ok: s => s.bld.some(b => b.id === 'shrine' && b.lv > 0), wish: ['希望每一分努力，都會長成稻穗。', '希望店裡的鯛魚燒天天賣光。', '白狐好像對我眨了眨眼。'], fx: 'spark', snd: 'bell' },
  { id: 'enmusubi', when: '完成第一章', ok: s => s.chapter, wish: ['希望重要的人，今天也平安。', '希望下一個遇見的，是合得來的朋友。', '紅線的另一頭，說不定是一隻貓。'], fx: 'heart', snd: 'chime' },
  { id: 'tenjin', when: '點亮第 1 座浮島', ok: s => lit(s) >= 1, wish: ['希望念過的都記得，記得的都考出來。', '希望坐下來以後，心就安靜了。', '今天也會好好念書，請看著我。'], fx: 'star', snd: 'gong' },
  { id: 'suijin', when: '點亮第 2 座浮島', ok: s => lit(s) >= 2, wish: ['希望煩惱像水一樣流走。', '希望心裡一直有一片安靜的水面。', '水面晃了一下，像是點頭。'], fx: 'drop', snd: 'splash' },
];
export const SHRINE = Object.fromEntries(SHRINES.map(x => [x.id, x])) as Record<string, ShrineDef>;
/** 條件到了，而且從來沒拿過的藍圖 */
export const newShrines = (s: Save) => SHRINES.filter(d => !s.known.includes(d.id) && !s.bp[d.id] && !s.bld.some(b => b.id === d.id) && d.ok(s)).map(d => d.id);
export const lockedShrines = (s: Save) => SHRINES.filter(d => !s.known.includes(d.id) && !s.bp[d.id] && !s.bld.some(b => b.id === d.id) && !d.ok(s));
