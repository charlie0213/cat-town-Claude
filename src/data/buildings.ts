// Made by Claude — 建築資料：佔地、施工時間、升級、收入與貓咪活動位置（座標單位：格，正面為 +z）
export type District = 'front' | 'shop' | 'onsen' | 'shrine' | 'port' | 'theme';
export interface BuildingDef {
  id: string; name: string; desc: string; w: number; d: number; minutes: number; district: District; theme?: string;
  /** 每小時收入（滿級加成另計）；0 代表不是店鋪 */ income: number; goods?: string;
  /** 門口、排隊、坐下、泡湯等位置 */ door: [number, number]; counter?: [number, number]; sit?: [number, number, number][]; bath?: [number, number, number][]; steam?: [number, number, number][];
  action?: 'buy' | 'read' | 'bathe' | 'pray' | 'tea' | 'ride' | 'look' | 'hotel' | 'rest'; actionName?: string; tall?: number;
}
const b = (d: BuildingDef) => d;
export const BUILDINGS: BuildingDef[] = [
  b({ id: 'station', name: '小車站', desc: '小鎮的第一盞燈。站長貓每天準時敲鐘。', w: 4, d: 3, minutes: 1, district: 'front', income: 0, door: [-.55, 1.2], sit: [[1.25, .75, 0]], action: 'look', actionName: '看時刻表' }),
  b({ id: 'machiya', name: '町家', desc: '木格子窗後面，住著愛曬太陽的居民。', w: 2, d: 3, minutes: 10, district: 'front', income: 0, door: [-.3, 1.4], action: 'rest', actionName: '在緣側坐一下' }),
  b({ id: 'taiyaki', name: '鯛魚燒店', desc: '剛出爐的香氣會自己走到街尾。', w: 2, d: 2, minutes: 25, district: 'shop', income: 9, goods: '鯛魚燒', door: [0, .95], counter: [0, .95], steam: [[-.35, 1.0, .5]], action: 'buy', actionName: '買鯛魚燒' }),
  b({ id: 'fishstall', name: '魚攤', desc: '冰塊亮晶晶，貓咪眼睛也亮晶晶。', w: 2, d: 2, minutes: 35, district: 'shop', income: 9, goods: '鮮魚', door: [0, .95], counter: [0, .95], action: 'buy', actionName: '買小魚乾' }),
  b({ id: 'bookshop', name: '舊書店', desc: '紙的味道很安靜，適合念書的日子。', w: 2, d: 3, minutes: 50, district: 'shop', income: 7, goods: '舊書', door: [-.25, 1.4], counter: [-.25, 1.45], action: 'read', actionName: '翻一本書' }),
  b({ id: 'sento', name: '錢湯', desc: '煙囪冒煙的時候，就是水剛好的時候。', w: 4, d: 4, minutes: 60, district: 'onsen', income: 11, goods: '入浴券', door: [-.95, .75], counter: [-.95, .9], bath: [[.35, 1.15, 0], [.95, 1.35, 0], [1.4, 1.05, 0], [.75, .85, 0], [1.2, .75, 0], [.2, 1.45, 0]], steam: [[.5, .25, 1.1], [1.1, .25, 1.15], [1.35, 2.7, -1.1]], action: 'bathe', actionName: '泡足湯' }),
  b({ id: 'teahouse', name: '茶屋', desc: '圓窗裡的茶，總是剛好的溫度。', w: 3, d: 3, minutes: 75, district: 'onsen', income: 8, goods: '抹茶糰子', door: [-.45, .7], counter: [-.45, .8], sit: [[.95, 1.05, 0], [.6, 1.05, 0]], steam: [[.2, .5, 1.0]], action: 'tea', actionName: '喝一杯茶' }),
  b({ id: 'shrine', name: '貓神神社', desc: '搖一搖鈴，願望會先告訴貓。', w: 3, d: 4, minutes: 100, district: 'shrine', income: 0, door: [0, 1.75], action: 'pray', actionName: '搖鈴許願' }),
  b({ id: 'inari', name: '稻荷神社', desc: '穿過一整排紅鳥居，白狐在盡頭等你。', w: 3, d: 4, minutes: 115, district: 'shrine', income: 0, door: [0, 1.95], action: 'pray', actionName: '參拜稻荷神' }),
  b({ id: 'enmusubi', name: '緣結神社', desc: '風鈴響的時候，有人正在想你。', w: 3, d: 3, minutes: 180, district: 'shrine', income: 0, door: [0, 1.45], action: 'pray', actionName: '祈求好緣分' }),
  b({ id: 'tenjin', name: '天滿宮', desc: '摸摸石牛的頭，念過的書都會記得。', w: 4, d: 3, minutes: 200, district: 'shrine', income: 0, door: [0, 1.45], action: 'pray', actionName: '祈求學業進步' }),
  b({ id: 'suijin', name: '水神社', desc: '蓋在水上的神社，連願望都有倒影。', w: 4, d: 4, minutes: 220, district: 'shrine', income: 0, door: [0, 1.95], action: 'pray', actionName: '走過木橋參拜' }),
  b({ id: 'pier', name: '飛船碼頭', desc: '木棧橋的盡頭，是雲海的開頭。', w: 4, d: 3, minutes: 125, district: 'port', income: 8, goods: '船票', door: [-.9, 1.3], counter: [-.9, 1.3], action: 'ride', actionName: '搭飛船' }),
  b({ id: 'lighthouse', name: '燈塔', desc: '替每一艘迷路的船留一道光。', w: 2, d: 2, minutes: 160, district: 'port', income: 0, door: [0, .95], action: 'look', actionName: '看向遠方', tall: 5 }),
  b({ id: 'hotel', name: '貓咪旅館', desc: '每個房間都有一扇朝陽的窗。', w: 3, d: 3, minutes: 170, district: 'onsen', income: 6, goods: '午睡時光', door: [0, 1.3], counter: [0, 1.4], action: 'hotel', actionName: '看看住客' }),
  b({ id: 'bamboohut', name: '竹林草庵', desc: '風吹過竹葉，像有人在翻書。', w: 2, d: 2, minutes: 180, district: 'theme', theme: 'bamboo', income: 6, goods: '竹筒飯', door: [0, .95], counter: [0, .95], action: 'rest', actionName: '聽竹葉聲' }),
  b({ id: 'watermill', name: '水車小屋', desc: '水車轉一圈，稻子就高一點點。', w: 3, d: 2, minutes: 185, district: 'theme', theme: 'rice', income: 7, goods: '新米', door: [-.5, .9], counter: [-.5, .95], action: 'look', actionName: '看水車' }),
  b({ id: 'ryokan', name: '山谷溫泉旅館', desc: '三層樓的燈，一層一層亮起來。', w: 4, d: 3, minutes: 200, district: 'theme', theme: 'valley', income: 11, goods: '一夜好眠', door: [0, 1.25], counter: [0, 1.4], steam: [[1.5, .4, 1.1]], action: 'rest', actionName: '在大廳休息' }),
  b({ id: 'yatai', name: '夜市屋台', desc: '燈籠底下，熱湯和悄悄話。', w: 2, d: 2, minutes: 175, district: 'theme', theme: 'market', income: 9, goods: '貓咪拉麵', door: [0, .9], counter: [0, .9], steam: [[-.3, 1.0, .1]], action: 'buy', actionName: '吃一碗麵' }),
  b({ id: 'kamakura', name: '雪屋暖桌', desc: '外面下雪，裡面有橘子。', w: 2, d: 2, minutes: 175, district: 'theme', theme: 'snow', income: 6, goods: '烤年糕', door: [0, .95], counter: [0, .95], action: 'rest', actionName: '鑽進暖桌' }),
  b({ id: 'flowershop', name: '玻璃花房', desc: '每一盆都有名字，貓也記得。', w: 2, d: 3, minutes: 180, district: 'theme', theme: 'flower', income: 8, goods: '小花束', door: [0, 1.4], counter: [0, 1.45], action: 'buy', actionName: '挑一束花' }),
  b({ id: 'observatory', name: '星見台', desc: '圓頂打開的晚上，星星近得能數鬍鬚。', w: 3, d: 3, minutes: 200, district: 'theme', theme: 'star', income: 6, goods: '星圖', door: [0, 1.35], counter: [0, 1.4], action: 'look', actionName: '看星星', tall: 3 }),
];
export const BUILDING = Object.fromEntries(BUILDINGS.map(x => [x.id, x])) as Record<string, BuildingDef>;
export const MAX_LEVEL = 5;
/** 用藍圖蓋一棟要幾分鐘：越後面的浮島，主題建築蓋得越久（每座多 15 分鐘，最多多 90 分鐘） */
export const buildMinutes = (id: string, isle = 0) => { const b = BUILDING[id]; return b.minutes + (b.theme ? Math.min(6, Math.max(0, isle - 1)) * 15 : 0); };
/** 升到第 n 級需要的專注分鐘與建材（單次不超過 300 分鐘） */
export const upgradeCost = (id: string, to: number) => { const base = BUILDING[id].minutes, k = [0, 0, .6, 1, 1.5, 2][to]; const min = Math.min(300, Math.max(15, Math.round(Math.max(30, base) * k / 5) * 5)); return { minutes: min, materials: Math.round(min * .8 / 5) * 5 }; };
/** 無限建設加蓋：分鐘同第一次，但需要建材 */
export const extraCost = (id: string) => { const min = Math.max(20, BUILDING[id].minutes); return { minutes: min, materials: Math.round(min * .6 / 5) * 5 }; };
export const DAILY_INCOME_CAP = 100;
