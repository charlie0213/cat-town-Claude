// Made by Claude — 裝飾品：立即完成；收起會進倉庫，之後免費再放，只有「復原」剛買的才退錢。價格以專注時間估算（每分鐘約 2.2 枚）：小物 35～90 分鐘、中件 2～4 小時、樹約 5 小時、大件 6～12 小時；列車停靠時打折（見 trains.ts）
export type DecorCat = 'light' | 'path' | 'plant' | 'rest' | 'fun';
export type Tag = 'lantern' | 'light' | 'bench' | 'tree' | 'sakura' | 'pot' | 'path' | 'box' | 'torii' | 'bell' | 'flower' | 'cat';
export interface DecorDef { id: string; name: string; cat: DecorCat; price: number; w: number; d: number; tags: Tag[]; /** 可以走過去 */ walk?: boolean; /** 貓咪或鎮長可坐的位置 x,z,高度,朝向 */ sit?: [number, number, number, number][]; blocks?: number; desc: string; hill?: boolean; /** 只有這班列車停靠時才買得到 */ train?: string }
const d = (id: string, name: string, cat: DecorCat, price: number, tags: Tag[], desc: string, o: Partial<DecorDef> = {}): DecorDef => ({ id, name, cat, price, tags, desc, w: 1, d: 1, ...o });
export const DECORS: DecorDef[] = [
  d('chochin', '燈籠', 'light', 200, ['lantern', 'light'], '夜裡第一個亮起來的光。', { blocks: .14 }),
  d('stone-lantern', '石燈籠', 'light', 300, ['lantern', 'light'], '青苔記得它站了多久。', { blocks: .24 }),
  d('andon', '行燈', 'light', 170, ['lantern', 'light'], '紙糊的光，剛好照到腳邊。', { blocks: .14 }),
  d('gas-lamp', '瓦斯街燈', 'light', 380, ['light'], '大正時代的藍綠色街燈。', { blocks: .14 }),
  d('snow-lantern', '雪燈籠', 'light', 240, ['lantern', 'light'], '小小雪屋裡，住著一盞火。', { blocks: .24 }),
  d('bench', '長椅', 'rest', 260, ['bench'], '走累了，或只是想看雲。', { sit: [[-.18, .06, .24, 0], [.2, .06, .24, 0]], blocks: .3 }),
  d('red-bench', '緋毛氈長椅', 'rest', 340, ['bench'], '茶屋借來的紅色毛氈。', { sit: [[-.18, .02, .25, 0], [.2, .02, .25, 0]], blocks: .3 }),
  d('parasol', '野點傘', 'rest', 640, ['bench'], '傘下的影子也是紅色的。', { sit: [[.12, .16, .25, 0]], blocks: .3 }),
  d('kotatsu', '暖桌', 'rest', 820, ['bench'], '進去以後，就不想出來了。', { sit: [[0, .42, .02, 180]], blocks: .32 }),
  d('sakura', '櫻花樹', 'plant', 680, ['tree', 'sakura'], '四季都會換一件衣服。', { blocks: .16 }),
  d('maple', '楓樹', 'plant', 680, ['tree'], '秋天最早收到消息的樹。', { blocks: .16 }),
  d('pine', '松樹', 'plant', 520, ['tree'], '歪歪的，才好看。', { blocks: .2 }),
  d('bamboo', '竹叢', 'plant', 380, ['tree'], '風來的時候會說話。', { blocks: .28 }),
  d('tree-sakura-b', '老櫻花樹', 'plant', 820, ['tree', 'sakura'], '樹幹有點歪，花卻開得最多。', { blocks: .18 }),
  d('tree-maple-b', '老楓樹', 'plant', 820, ['tree'], '坐在樹下，能聽見葉子說話。', { blocks: .18 }),
  d('tree-ginkgo', '銀杏', 'plant', 800, ['tree'], '秋天會鋪一地金色的扇子。', { blocks: .18 }),
  d('tree-shidare', '垂枝櫻', 'plant', 980, ['tree', 'sakura'], '風一吹，像粉紅色的雨。', { blocks: .18 }),
  d('bush', '杜鵑花叢', 'plant', 100, ['flower'], '圓圓一團，適合躲貓貓。', { blocks: .24 }),
  d('flowerbed', '小花圃', 'plant', 180, ['flower'], '石頭圍起來的一小塊春天。', { blocks: .34 }),
  d('pot', '盆栽', 'plant', 80, ['pot'], '每天澆一點水就好。', { blocks: .13 }),
  d('pot-flower', '花盆', 'plant', 95, ['pot', 'flower'], '門口有花，貓就會停下來。', { blocks: .13 }),
  d('bonsai', '松盆景', 'plant', 280, ['pot'], '一百年的樣子，三十公分高。', { blocks: .2 }),
  d('path-stone', '石板路', 'path', 15, ['path'], '一塊一塊，把家連起來。', { walk: true, hill: true }),
  d('path-gravel', '碎石路', 'path', 15, ['path'], '踩起來沙沙的。', { walk: true, hill: true }),
  d('path-wood', '木棧道', 'path', 18, ['path'], '曬過太陽的木頭味。', { walk: true, hill: true }),
  d('box', '紙箱', 'fun', 80, ['box', 'cat'], '貓咪心中最好的房子。', { sit: [[0, 0, .03, 0]], blocks: .22 }),
  d('windbell', '風鈴架', 'fun', 320, ['bell'], '把風的聲音掛起來。', { blocks: .3 }),
  d('torii', '鳥居', 'fun', 980, ['torii'], '穿過去的時候，心會安靜一點。', { w: 2, walk: true, hill: true }),
  d('cat-tower', '貓跳台', 'fun', 520, ['cat'], '越高越好，越高越想睡。', { sit: [[-.02, -.02, .78, 0]], blocks: .28 }),
  d('cat-statue', '貓石像', 'fun', 480, ['cat'], '戴著紅圍兜，一直在笑。', { blocks: .22 }),
  d('maneki', '大招財貓', 'fun', 1580, ['cat'], '舉左手招朋友，舉右手招福氣。', { blocks: .28 }),
  d('postbox', '圓筒郵筒', 'fun', 420, [], '寄給明天的自己吧。', { blocks: .16 }),
  d('nobori', '小鎮旗幟', 'fun', 150, [], '風一吹，小鎮就熱鬧起來。', { blocks: .1 }),
  d('barrels', '酒樽', 'fun', 360, [], '裡面裝的是甘酒，貓不能喝。', { blocks: .3 }),
  d('shishi', '添水', 'fun', 600, [], '叩。……叩。', { blocks: .32 }),
  d('well', '古井', 'fun', 660, [], '夏天的西瓜都泡在這裡。', { blocks: .34 }),
  d('pond', '錦鯉池', 'fun', 1180, [], '魚在看貓，貓在看魚。', { w: 2, d: 2, blocks: .8 }),
  d('bicycle', '腳踏車', 'fun', 500, [], '籃子剛好放得下一隻貓。', { blocks: .3 }),
  d('fence', '竹籬', 'fun', 50, [], '圍出一個小院子。', { blocks: -1 }),
  d('koinobori', '鯉魚旗', 'fun', 760, [], '一家三口，一起逆風游。', { blocks: .14 }),
  d('moon-lamp', '月兔燈', 'light', 640, ['light'], '兔子每天都在等它變圓。', { blocks: .24, train: 'sl' }),
  d('wisteria', '藤花棚', 'plant', 880, ['flower'], '走到底下，連影子都是紫色的。', { blocks: .42, train: 'leaf' }),
  d('neko-signal', '貓耳號誌燈', 'fun', 600, ['cat', 'light'], '噹噹噹。前方有貓，請慢慢走。', { blocks: .2, train: 'neko' }),
  d('star-post', '星星燈柱', 'light', 720, ['light'], '從銀河那一站帶回來的光。', { blocks: .2, train: 'night' }),
  d('luggage', '旅行箱', 'fun', 540, [], '不知道是誰的，先幫他保管吧。', { blocks: .34, train: 'cargo' }),
];
/** 贈禮池：支線送小東西，足跡送中價位以下，升級由小到大各送一件；大件要靠專注存錢 */
/** 不送樹苗與列車限定品：樹要自己買 */ const COMMON = DECORS.filter(x => !x.train && !x.tags.includes('tree'));
export const SMALL = COMMON.filter(x => x.price <= 200), MEDIUM = COMMON.filter(x => x.price <= 500 && x.cat !== 'path'), GIFTS = COMMON.filter(x => x.cat !== 'path').sort((a, b) => a.price - b.price);
/** 後端還沒更新規則時沿用的舊價格 */
export const OLD_PRICE: Record<string, number> = {chochin: 50, 'stone-lantern': 80, andon: 40, 'gas-lamp': 100, 'snow-lantern': 60, bench: 65, 'red-bench': 90, parasol: 200, kotatsu: 260, sakura: 220, maple: 220, pine: 160, bamboo: 110, bush: 20, flowerbed: 45, pot: 18, 'pot-flower': 22, bonsai: 70, 'path-stone': 4, 'path-gravel': 4, 'path-wood': 5, box: 15, windbell: 85, torii: 320, 'cat-tower': 160, 'cat-statue': 140, maneki: 480, postbox: 120, nobori: 35, barrels: 100, shishi: 180, well: 200, pond: 360, bicycle: 150, fence: 12, koinobori: 240};
export const DECOR = Object.fromEntries(DECORS.map(x => [x.id, x])) as Record<string, DecorDef>;
export const CAT_LABEL: Record<DecorCat, string> = { light: '燈火', path: '道路', plant: '花木', rest: '休息', fun: '玩心' };
