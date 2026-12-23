// Made by Claude — 顯示名稱
import { AREA, AreaId } from '../data/land';
export { AREA };
export const areaName = (a: AreaId | string) => AREA[a as AreaId]?.name ?? '';
export const SEASON_NAME: Record<string, string> = { auto: '自動輪替', month: '跟著月份', spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
