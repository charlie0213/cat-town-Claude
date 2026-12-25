// Made by Claude — 雲上鐵道：列車、時刻表、折扣與祭典活動（網頁與後端共用同一份）
import { DECOR, DecorCat, OLD_PRICE } from './decor';
import type { Bld } from '../engine/state';

export type TrainId = 'sl' | 'leaf' | 'neko' | 'night' | 'cargo';
export interface TrainDef {
  id: TrainId; name: string; kind: string; /** 半價的分類 */ hot: DecorCat[]; hotName: string; /** 限定紀念品，第一次集滿會送一件 */ gift: string;
  /** 由前到後：模型、長度、是否倒過來 */ cars: [string, number, boolean?][]; steam?: [number, number]; color: string;
  fest: string; festText: string; stall: string; hello: string; talk: string[];
  /** 祭典小任務：在小鎮裡點 n 個 */ play: { title: string; label: string; n: number; from: string; to: string | null; icon: string; act: string; snd: string; ask: string; done: string };
}
export const TRAINS: TrainDef[] = [
  { id: 'sl', name: '月見號', kind: '蒸汽火車', hot: ['light'], hotName: '燈火', gift: 'moon-lamp', cars: [['train-sl-engine', 3.3], ['train-sl-tender', 1.75], ['train-sl-car', 3.15], ['train-sl-car', 3.15]], steam: [1.42, 1.12], color: '#b4483d', fest: '月見祭', festText: '糰子疊好了，月亮也快出來了', stall: 'fest-stall-dango', hello: '嗚——！月見號載著糰子和月光進站了。', talk: ['我從三座雲以外來的，就為了這裡的月亮。', '煤水車上那隻黑貓？牠是正式員工喔。', '聽說這裡有位鎮長，專心起來燈就會亮。就是你吧！'], play: { title: '幫忙擺月見糰子', label: '擺上糰子', n: 4, from: 'prop-cushion', to: 'prop-tsukimi', icon: 'star', act: 'crouch', snd: 'chime', ask: '月亮出來前，要把四份糰子擺好。', done: '擺得真漂亮，月亮一定看得到。' } },
  { id: 'leaf', name: '若葉號', kind: '花園列車', hot: ['plant'], hotName: '花木', gift: 'wisteria', cars: [['train-leaf-head', 3.2], ['train-leaf-garden', 2.95], ['train-leaf-head', 3.2, true]], color: '#5f8f6d', fest: '花市', festText: '溫室的門打開了，整個月台都是香的', stall: 'fest-stall-flower', hello: '若葉號到站。樹苗和花，今天都特別便宜。', talk: ['溫室車裡那棵櫻花，是大家輪流澆水長大的。', '想種樹的話，今天最剛好。', '我把種子藏在圍巾裡，一路都沒掉。'], play: { title: '讓四盆花開起來', label: '澆水', n: 4, from: 'prop-dry-pot', to: 'prop-bloom-pot', icon: 'leaf', act: 'water', snd: 'splash', ask: '有四盆花在路上渴壞了，幫它們澆澆水吧。', done: '全都開了！它們喜歡這裡。' } },
  { id: 'neko', name: '喵喵特急', kind: '貓咪觀光列車', hot: ['fun'], hotName: '玩心', gift: 'neko-signal', cars: [['train-neko-head', 3.3], ['train-neko-car', 3.05], ['train-neko-tail', 3.3, true]], color: '#e59a57', fest: '貓貓遊行', festText: '全車的貓都下來散步了', stall: 'fest-stall-fish', hello: '喵！喵喵特急準時…嗯，大概準時抵達！', talk: ['我們車頂可以曬太陽，座位要用搶的。', '這班車的車票是一條小魚乾。', '你身上有鯛魚燒的味道！可以跟著你嗎？'], play: { title: '分四份點心給旅客貓', label: '放下點心', n: 4, from: 'prop-dish', to: 'prop-treat', icon: 'fish', act: 'crouch', snd: 'pop', ask: '旅客貓坐了好久的車，肚子都餓了。', done: '大家都吃飽了，準備去遊行！' } },
  { id: 'night', name: '銀河夜行', kind: '觀星夜車', hot: ['light', 'rest'], hotName: '燈火與休息', gift: 'star-post', cars: [['train-night-head', 3.45], ['train-night-car', 3.15], ['train-night-dome', 3.05]], color: '#56629c', fest: '天燈祭', festText: '把願望放進燈裡，讓它自己飛', stall: 'fest-stall-star', hello: '銀河夜行，輕輕地停靠。請小聲一點，有人還在作夢。', talk: ['我在觀星車數到第三千顆，就睡著了。', '下一站是銀河，再下一站也是銀河。', '你念書的燈，從車窗看出去很像一顆星星。'], play: { title: '放四盞天燈', label: '放天燈', n: 4, from: 'fest-lantern', to: null, icon: 'lantern', act: 'cheer', snd: 'shine', ask: '乘客寫了四個願望，請幫忙把天燈放上去。', done: '你看，它們排成一個小小的星座了。' } },
  { id: 'cargo', name: '大福丸', kind: '貨物列車', hot: ['path', 'rest'], hotName: '道路與休息', gift: 'luggage', cars: [['train-cargo-head', 2.75], ['train-cargo-barrel', 2.75], ['train-cargo-tree', 2.95], ['train-cargo-cab', 2.45]], steam: [1.1, -.92], color: '#d8a03f', fest: '古道具市', festText: '每一件舊東西，都在等新的家', stall: 'fest-stall-antique', hello: '大福丸到！石板、長椅、樹苗，通通算你便宜。', talk: ['越舊的東西越會認人，它喜歡你。', '車頂那隻招財貓，是我們的引擎。真的。', '石板路要一塊一塊鋪，跟念書一樣。'], play: { title: '幫忙卸四箱貨', label: '搬貨', n: 4, from: 'prop-gift', to: 'prop-chest', icon: 'box', act: 'crouch', snd: 'thud', ask: '貨太多了，可以幫忙搬四箱嗎？', done: '搬完了！力氣不小嘛，鎮長。' } },
];
export const TRAIN = Object.fromEntries(TRAINS.map(t => [t.id, t])) as Record<TrainId, TrainDef>;
/** 每週兩班（當地時間）：週三晚上 7 點、週六下午 3 點，各停 2 小時。[從週一算起第幾天, 幾點] */
export const RUNS: [number, number][] = [[2, 19], [5, 15]], STAY = 120 * 60000, /** 專注結束後，列車多等這麼久 */ WAIT = 15 * 60000;
const DAY = 86400000, /** 1970-01-05 是週一 */ MON = 4, R = RUNS.length;
export interface Stop { /** 班次編號，每班不同 */ n: number; id: TrainId; at: number; end: number }
interface S { days?: number; bld: Pick<Bld, 'id' | 'lv'>[]; opt: { tz: number }; rail?: Rail }
export interface Rail { /** 為了等你專心而延後開走的班次 */ hold?: { n: number; end: number }; /** 正在參加的班次與做完的活動 */ n: number; ev: string[]; /** 每款列車的車票張數 */ tix: Record<string, number> }
const stop = (n: number, tz: number): Stop => { const w = Math.floor(n / R), [d, h] = RUNS[n - w * R], at = (MON + w * 7 + d) * DAY + h * 3600000 - tz * 60000; return { n, id: TRAINS[n % TRAINS.length].id, at, end: at + STAY }; };
/** 從這個時間點往後的 k 班車（含正停著的） */
export function timetable(now: number, tz: number, k = 6): Stop[] { const o: Stop[] = []; for (let n = Math.floor(((now + tz * 60000) / DAY - MON) / 7) * R - 1; o.length < k; n++) { const s = stop(n, tz); if (s.end > now) o.push(s); } return o; }
export const hasStation = (s: S) => s.bld.some(b => b.id === 'station' && b.lv > 0);
/** 現在停在月台的列車 */
export function trainNow(s: S, now: number): Stop | null { if (!hasStation(s)) return null; const t = timetable(now, s.opt.tz, 1)[0]; if (t.at <= now) return t; const h = s.rail?.hold; return h && h.end > now ? { ...stop(h.n, s.opt.tz), end: h.end } : null; }
/** 專注期間到過站的最後一班車 */
export function missed(from: number, to: number, tz: number): Stop | null { let o: Stop | null = null; for (const t of timetable(from, tz, 4)) if (t.at < to) o = t; return o; }
/** 折扣：主打分類與限定品半價，其餘八折 */
export const saleOf = (t: Stop | null, id: string) => { const d = DECOR[id]; if (!t || !d) return 1; return d.train === t.id || TRAIN[t.id].hot.includes(d.cat) ? .5 : .8; };
/** 實際要付的金幣；null 表示現在買不到 */
export function costOf(s: S & { rv?: number }, id: string, now: number): number | null { const d = DECOR[id]; if (!d) return null; if ((s.rv ?? 1) < 2) return OLD_PRICE[id] ?? null; const t = trainNow(s, now); if (d.train && d.train !== t?.id) return null; return Math.max(1, Math.round(d.price * saleOf(t, id))); }
export const EVENTS = ['hello', 'play', 'fest'] as const;
