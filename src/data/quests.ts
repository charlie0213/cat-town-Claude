// Made by Claude — 主線第一章、支線、小發現、四季任務
import type { Tag } from './decor';
import type { AreaId } from './land';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Goal =
  | { t: 'build'; b: string; n: number }
  | { t: 'decor'; tag: Tag; n: number; near?: string; r?: number; area?: AreaId }
  | { t: 'path'; from: string; to: string }
  | { t: 'ev'; e: string; n: number; text: string };
export interface Reward { coins?: number; mats?: number; tix?: number; decor?: Record<string, number>; wear?: string }
export interface QuestDef { id: string; area: AreaId; title: string; who: string; hint: string; talk: string[]; end: string; goals: Goal[]; bp?: Record<string, number>; give?: Record<string, number>; reward: Reward; cat?: string; lightup?: boolean }
export const MAIN: QuestDef[] = [
  // 車站前
  { id: 'f1', area: 'front', title: '跟站長貓打招呼', who: 'stationmaster', hint: '拖曳平移、縮放，再點地面走一走。', talk: ['鎮長，你來了！歡迎來到貓咪小鎮。', '燈都熄了很久。我們一盞一盞，慢慢點亮吧。', '先看看四周：拖曳畫面、放大縮小，再點地面走一走。'], end: '眼睛和腳都暖好了。來蓋第一棟房子吧！', goals: [{ t: 'ev', e: 'pan', n: 1, text: '拖曳畫面' }, { t: 'ev', e: 'zoom', n: 1, text: '放大或縮小' }, { t: 'ev', e: 'move', n: 1, text: '讓鎮長走一走' }], reward: { coins: 20 } },
  { id: 'f2', area: 'front', title: '蓋一座小車站', who: 'stationmaster', hint: '選好位置後開始 1 分鐘的教學專注。', talk: ['這是小車站的藍圖。', '房子要靠你專注的時間慢慢蓋。第一次只要一分鐘。', '開始以後，可以放心離開。施工貓會繼續敲敲打打。'], end: '車站亮了！聽，是第一班車的鈴聲。', bp: { station: 1 }, goals: [{ t: 'build', b: 'station', n: 1 }], reward: { coins: 30 } },
  { id: 'f3', area: 'front', title: '蓋兩間町家', who: 'stationmaster', hint: '一間 10 分鐘。第一間完工時，會有驚喜。', talk: ['有兩戶人家想搬回來。', '可以分好幾次蓋。沒有期限，也不會倒退。'], end: '窗戶裡有燈了。小鎮開始像小鎮了。', bp: { machiya: 2 }, goals: [{ t: 'build', b: 'machiya', n: 2 }], reward: { coins: 50 } },
  { id: 'f4', area: 'front', title: '鋪一條回家的路', who: 'stationmaster', hint: '用石板路把車站和町家連起來。', talk: ['車站和町家之間，還差一條路。', '石板送你，一塊接一塊鋪過去就好。'], end: '走起來剛剛好。貓咪們也最愛走石板。', give: { 'path-stone': 16 }, goals: [{ t: 'path', from: 'station', to: 'machiya' }], reward: { coins: 40 } },
  { id: 'f5', area: 'front', title: '點亮車站前', who: 'stationmaster', hint: '放 3 盞燈籠，再一起點燈。', talk: ['最後，掛上三盞燈籠。', '等天色暗下來，我們一起點亮它。'], end: '你看，雲的那邊有東西浮上來了……是商店街！', give: { chochin: 3 }, goals: [{ t: 'decor', tag: 'lantern', n: 3 }], reward: { coins: 60, decor: { sakura: 1 } }, lightup: true },
  // 商店街
  { id: 's1', area: 'shop', title: '鯛魚燒的香味', who: 'stationmaster', hint: '蓋鯛魚燒店，迎接橘貓。', talk: ['有一隻橘貓聽說我們有新土地，馬上寫信來。', '牠說：「我只需要一間店，和很多麵糊。」'], end: '橘貓的扭蛋來了！快打開看看。', bp: { taiyaki: 1 }, goals: [{ t: 'build', b: 'taiyaki', n: 1 }], reward: { coins: 40 }, cat: 'orange' },
  { id: 's2', area: 'shop', title: '第一條排隊的隊伍', who: 'orange', hint: '蓋魚攤，看貓咪排隊，再點一下收錢。', talk: ['隔壁要是有魚攤，客人一定會排起來。', '蓋好以後，記得去收第一筆營業收入！'], end: '叮叮噹噹！店開著，就算你不在也會慢慢存。', bp: { fishstall: 1 }, goals: [{ t: 'build', b: 'fishstall', n: 1 }, { t: 'ev', e: 'queue', n: 1, text: '看貓咪排隊' }, { t: 'ev', e: 'collect', n: 1, text: '第一次收錢' }], reward: { coins: 40, wear: 'bell' } },
  { id: 's3', area: 'shop', title: '等魚的時候坐一下', who: 'orange', hint: '在魚攤 4 格內放 2 張長椅。', talk: ['排隊的客人腳痠了。', '在魚攤附近放兩張長椅吧。椅子送你！'], end: '坐著等，魚好像比較香。', give: { bench: 2 }, goals: [{ t: 'decor', tag: 'bench', n: 2, near: 'fishstall', r: 4 }], reward: { coins: 40 } },
  { id: 's4', area: 'shop', title: '舊書的味道', who: 'stationmaster', hint: '蓋舊書店，迎接戴眼鏡的灰貓。', talk: ['有一箱舊書寄到車站，寄件人是一隻灰貓。', '牠說只要有書架，就願意搬來。'], end: '灰貓的扭蛋到了。小聲一點，牠有點害羞。', bp: { bookshop: 1 }, goals: [{ t: 'build', b: 'bookshop', n: 1 }], reward: { coins: 60 }, cat: 'grey' },
  { id: 's5', area: 'shop', title: '商店街開幕日', who: 'orange', hint: '在商店街放 3 盞燈籠，舉行開幕日。', talk: ['店都到齊了，來辦開幕日！', '掛上三盞燈籠，全鎮都會來。'], end: '好熱鬧！咦，那邊的雲裡……是不是在冒熱氣？', give: { chochin: 3 }, goals: [{ t: 'decor', tag: 'lantern', n: 3, area: 'shop' }], reward: { coins: 80, tix: 1, decor: { nobori: 2 } }, lightup: true },
  // 溫泉街
  { id: 'o1', area: 'onsen', title: '冒煙的地面', who: 'grey', hint: '在溫泉街找到 3 處冒煙的地面。', talk: ['書上說，這塊地底下有溫泉。', '找找看，應該有三個地方在冒煙。'], end: '三處都找到了！泉脈就在這下面。', goals: [{ t: 'ev', e: 'steam', n: 3, text: '找到冒煙的地面' }], reward: { coins: 40 } },
  { id: 'o2', area: 'onsen', title: '水剛好的時候', who: 'grey', hint: '蓋錢湯，迎接白貓。可以分好幾次。', talk: ['有泉水，就該有錢湯。', '這棟比較大，慢慢來。每一分鐘都算數。'], end: '白貓的扭蛋滾過來了，牠好像有點怕水。', bp: { sento: 1 }, goals: [{ t: 'build', b: 'sento', n: 1 }], reward: { coins: 60 }, cat: 'white' },
  { id: 'o3', area: 'onsen', title: '第一泡春茶', who: 'white', hint: '蓋茶屋，迎接三花貓。', talk: ['泡完湯，會想喝一點熱熱的東西……', '聽說有一隻三花貓，很會泡茶。'], end: '三花貓來了，還帶著自己的茶罐。', bp: { teahouse: 1 }, goals: [{ t: 'build', b: 'teahouse', n: 1 }], reward: { coins: 60 }, cat: 'calico' },
  { id: 'o4', area: 'onsen', title: '把風掛起來', who: 'calico', hint: '在茶屋 4 格內放 3 個風鈴架。', talk: ['茶要配一點聲音才好喝。', '在茶屋旁邊掛三個風鈴，好嗎？'], end: '叮——。今天的茶，有風的味道。', give: { windbell: 3 }, goals: [{ t: 'decor', tag: 'bell', n: 3, near: 'teahouse', r: 4 }], reward: { coins: 50 } },
  { id: 'o5', area: 'onsen', title: '一起泡湯的晚上', who: 'white', hint: '在溫泉街放 3 盞燈，點燈看大家泡湯。', talk: ['我……今天敢泡到肩膀了。', '點上燈，大家一起來泡吧。'], end: '好暖。你看，山坡上的雲散開了。', give: { 'stone-lantern': 3 }, goals: [{ t: 'decor', tag: 'lantern', n: 3, area: 'onsen' }], reward: { coins: 80, tix: 1, decor: { maple: 1 } }, lightup: true },
  // 神社山坡
  { id: 'r1', area: 'shrine', title: '神祕的腳印', who: 'calico', hint: '用散步視角，跟著山坡上的腳印走。', talk: ['山坡上有一排小腳印，一直往上。', '要不要換成散步視角，跟過去看看？'], end: '腳印停在這裡。好像有誰，在等一座神社。', goals: [{ t: 'ev', e: 'footprint', n: 6, text: '跟著腳印' }], reward: { coins: 40 } },
  { id: 'r2', area: 'shrine', title: '守夜的黑貓', who: 'stationmaster', hint: '蓋貓神神社，迎接黑貓。', talk: ['從前，這裡有一座貓神神社。', '把它蓋回來吧。不急，它等很久了。'], end: '夜空裡落下一顆黑色的扭蛋……', bp: { shrine: 1 }, goals: [{ t: 'build', b: 'shrine', n: 1 }], reward: { coins: 80 }, cat: 'black' },
  { id: 'r3', area: 'shrine', title: '參道的鳥居', who: 'black', hint: '放 3 座鳥居。可以直接立在石階上。', talk: ['才不是覺得空蕩蕩。', '只是參道沒有鳥居，看起來很奇怪。三座就好。'], end: '……嗯。走上來的時候，心情會變好。', give: { torii: 3 }, goals: [{ t: 'decor', tag: 'torii', n: 3 }], reward: { coins: 60 } },
  { id: 'r4', area: 'shrine', title: '五個願望', who: 'black', hint: '找五隻主線貓說話，把願望掛上繪馬。', talk: ['大家都有願望，只是不好意思說。', '你去問問看。五個都要。'], end: '五個願望，風都收到了。', goals: [{ t: 'ev', e: 'wish', n: 5, text: '收集主線貓的願望' }], reward: { coins: 60, decor: { 'cat-statue': 1 } } },
  { id: 'r5', area: 'shrine', title: '第一場祭典', who: 'stationmaster', hint: '到神社舉行第一場祭典。', talk: ['願望都到齊了，就該辦祭典！', '鼓聲、燈籠、小吃，還有你。'], end: '煙火的光照到海邊去了。那裡……有一座港口！', give: { chochin: 2 }, goals: [{ t: 'ev', e: 'festival', n: 1, text: '舉行祭典' }], reward: { coins: 100, tix: 1 }, lightup: true },
  // 港口
  { id: 'p1', area: 'port', title: '雲海的開頭', who: 'stationmaster', hint: '蓋飛船碼頭。', talk: ['雲海也有船，是會飛的那種。', '先蓋一座碼頭，讓它們有地方靠。'], end: '嗚——第一艘飛船靠岸了！', bp: { pier: 1 }, goals: [{ t: 'build', b: 'pier', n: 1 }], reward: { coins: 80 } },
  { id: 'p2', area: 'port', title: '替迷路的船留一道光', who: 'black', hint: '蓋燈塔，再用光引導飛船。', talk: ['昨晚有一艘飛船，在雲裡繞了很久。', '我看見了。只是……沒有光可以告訴它。'], end: '它看見了。它在對你鳴笛。', bp: { lighthouse: 1 }, goals: [{ t: 'build', b: 'lighthouse', n: 1 }, { t: 'ev', e: 'beam', n: 3, text: '用燈塔的光引導飛船' }], reward: { coins: 100 } },
  { id: 'p3', area: 'port', title: '帶旅人逛小鎮', who: 'traveler', hint: '帶旅人參觀 3 個地方。', talk: ['我是坐昨晚那艘船來的。謝謝你的光。', '可以帶我看看你最喜歡的三個地方嗎？'], end: '我去過很多小鎮。這一座，有人很用心地在等大家。', goals: [{ t: 'ev', e: 'tour', n: 3, text: '帶旅人參觀' }], reward: { coins: 80, wear: 'scarf' } },
  { id: 'p4', area: 'port', title: '五份小禮物', who: 'stationmaster', hint: '收下五隻主線貓準備的小禮物。', talk: ['噓。大家好像在準備什麼。', '去找那五隻貓，牠們有東西要給你。'], end: '都收到了嗎？那麼……最後一盞燈，交給你。', goals: [{ t: 'ev', e: 'gift', n: 5, text: '收下主線貓的小禮物' }], reward: { coins: 80 } },
  { id: 'p5', area: 'port', title: '全鎮的燈', who: 'stationmaster', hint: '點亮燈塔。', talk: ['還記得第一天嗎？那時候，一盞燈也沒有。', '鎮長，請你點亮燈塔。'], end: '歡迎回家。從今以後，雲的那邊還有更多島在等你。', goals: [{ t: 'ev', e: 'finale', n: 1, text: '點亮燈塔' }], reward: { coins: 200, tix: 2, mats: 100, decor: { koinobori: 1 } }, lightup: true },
];
export const WISHES: Record<string, string> = { orange: '希望每個人來到小鎮，都能吃到熱騰騰的一口。', grey: '希望翻開書的人，都能讀到最後一頁。', white: '希望我可以慢慢地，再勇敢一點點。', calico: '希望今天的茶，能讓誰的肩膀放鬆下來。', black: '……希望你累的時候，記得抬頭看看星星。' };
export const GIFTS: Record<string, string> = { orange: '一枚形狀有點歪的鯛魚燒模。「第一個給你。」', grey: '一張手寫書籤。「讀到哪裡都沒關係。」', white: '一條小毛巾。「我用過一次，它很柔軟。」', calico: '一小罐春茶。「想休息的時候泡。」', black: '一顆從夜空抓來的星星。「不要告訴別人。」' };

/** 支線模板：條件函式在 rules 內判斷 */
export interface SideDef { id: string; title: string; ask: string; done: string; goal: { t: 'ev'; e: string; n: number; text: string } | { t: 'decor'; tag: Tag; add: number; max: number }; give?: Record<string, number>; need?: 'shop' | 'bell' | 'cat' | 'sakura'; love?: number }
export const SIDES: SideDef[] = [
  { id: 'sun', title: '日光角落', ask: '那邊的陽光空空的。放一盆花，就會變成好地方。', done: '花也在曬太陽。剛剛好。', goal: { t: 'decor', tag: 'flower', add: 1, max: 60 }, give: { 'pot-flower': 1 } },
  { id: 'dark', title: '有點暗的地方', ask: '晚上走到轉角，會看不到自己的尾巴。', done: '這樣就不怕黑了。我本來就不怕。', goal: { t: 'decor', tag: 'light', add: 1, max: 80 }, give: { andon: 1 } },
  { id: 'base', title: '紙箱祕密基地', ask: '基地需要三個紙箱。這是機密。', done: '口令是「喵」。你可以進來。', goal: { t: 'decor', tag: 'box', add: 3, max: 9 }, give: { box: 3 } },
  { id: 'tree', title: '種一棵樹', ask: '樹下的影子，是夏天最好的床。', done: '等它長大，我們再來乘涼。', goal: { t: 'decor', tag: 'tree', add: 1, max: 40 }, give: { pine: 1 } },
  { id: 'road', title: '再鋪五塊石板', ask: '下雨天，踩石板比較不會弄濕腳。', done: '一、二、三、四、五！剛好五步。', goal: { t: 'decor', tag: 'path', add: 5, max: 160 }, give: { 'path-stone': 5 } },
  { id: 'feed', title: '點心時間', ask: '肚子說它想吃三口。我只是幫它傳話。', done: '肚子說謝謝。', goal: { t: 'ev', e: 'feed', n: 3, text: '餵貓 3 次' }, need: 'cat' },
  { id: 'pet', title: '摸摸巡邏', ask: '今天還沒有被摸到的貓，請排隊。', done: '大家都呼嚕呼嚕的。', goal: { t: 'ev', e: 'pet', n: 2, text: '摸 2 隻貓' }, need: 'cat' },
  { id: 'photo', title: '拍一張貓咪照', ask: '今天毛很順，適合拍照。', done: '這張可以放在信封裡。', goal: { t: 'ev', e: 'photo', n: 1, text: '拍一張有貓的照片' }, need: 'cat' },
  { id: 'dress', title: '今天的打扮', ask: '想換個心情，也想換條圍巾。', done: '整隻貓都新了起來。', goal: { t: 'ev', e: 'wear', n: 1, text: '幫貓換一件配件' }, need: 'cat' },
  { id: 'letter', title: '送一封信', ask: '這封信很重要，請親手交給牠。', done: '牠看完信，尾巴翹得好高。', goal: { t: 'ev', e: 'letter', n: 1, text: '把信交給指定的貓' }, need: 'cat' },
  { id: 'study', title: '一起專注一次', ask: '我可以坐在旁邊嗎？我保證不踩書。', done: '你念書的樣子，很像小鎮的燈。', goal: { t: 'ev', e: 'focus', n: 1, text: '完成一次專注' }, love: 6 },
  { id: 'play', title: '羽毛飛起來', ask: '羽毛！在哪裡？在那裡！', done: '今天的羽毛很厲害，但我更厲害。', goal: { t: 'ev', e: 'wand', n: 2, text: '用逗貓棒玩 2 次' }, need: 'cat' },
  { id: 'stroll', title: '帶貓散步', ask: '一起走走吧。慢慢的那種。', done: '走一走，心裡就空出位置了。', goal: { t: 'ev', e: 'stroll', n: 1, text: '邀一隻貓一起散步' }, need: 'cat' },
  { id: 'cash', title: '叮叮噹噹', ask: '店裡的錢箱滿了，聲音都悶悶的。', done: '錢箱說，輕鬆多了。', goal: { t: 'ev', e: 'collect', n: 1, text: '收一次店鋪收入' }, need: 'shop' },
  { id: 'water', title: '花口渴了', ask: '今天有點乾。幫三株植物澆澆水吧。', done: '葉子上有小水珠，像小燈泡。', goal: { t: 'ev', e: 'water', n: 3, text: '替 3 株植物澆水' } },
  { id: 'sweep', title: '掃一掃', ask: '風把落葉吹成一堆一堆的。', done: '乾淨了。可是有點想再踩一次。', goal: { t: 'ev', e: 'sweep', n: 3, text: '掃 3 堆落葉' } },
  { id: 'sit', title: '坐下來', ask: '你一直在忙。去坐一下好嗎？', done: '你坐下的時候，雲也停下來了。', goal: { t: 'ev', e: 'sit', n: 1, text: '找地方坐一下' } },
  { id: 'treat', title: '買一份點心', ask: '店裡剛出爐，香到睡不著。', done: '分我一口？……兩口？', goal: { t: 'ev', e: 'buy', n: 1, text: '在店鋪買一份點心' }, need: 'shop' },
  { id: 'ring', title: '聽風鈴', ask: '風鈴今天很安靜。去搖一搖吧。', done: '叮——。記住這個聲音喔。', goal: { t: 'ev', e: 'ring', n: 2, text: '搖響 2 次風鈴' }, need: 'bell' },
  { id: 'hug', title: '抱抱', ask: '……沒什麼。只是手看起來很空。', done: '重不重？不可以說重。', goal: { t: 'ev', e: 'hug', n: 1, text: '抱一隻貓' }, need: 'cat' },
  { id: 'night', title: '夜裡的燈', ask: '晚上的小鎮很漂亮，不要只有我看到。', done: '一盞、兩盞、三盞……數著數著就睏了。', goal: { t: 'ev', e: 'night', n: 1, text: '在夜晚散步' } },
];
export type FindKind = 'cat' | 'bell' | 'trail' | 'traveler';
export const FINDS: Record<FindKind, { title: string; text: string; ico: string }> = {
  cat: { title: '躲起來的貓', text: '草叢裡露出一截尾巴。', ico: 'paw' }, bell: { title: '掉落的風鈴', text: '地上有東西在發光，叮了一聲。', ico: 'bell' },
  trail: { title: '通往寶物的腳印', text: '一排腳印，通向一只小箱子。', ico: 'chest' }, traveler: { title: '睡著的旅人', text: '旅人在樹下睡著了，手裡還握著地圖。', ico: 'zzz' },
};
export const SEASONAL: Record<Season, { title: string; ask: string; n: number; prop: string; fest: string; festText: string; wear: string }> = {
  spring: { title: '收集花瓣', ask: '風裡有花瓣。接住五片吧。', n: 5, prop: 'prop-magic-petal', fest: '賞花會', festText: '鋪上墊子，打開便當。花瓣會自己加菜。', wear: 'foxmask' },
  summer: { title: '尋找螢火蟲', ask: '夜裡有五隻螢火蟲迷路了。', n: 5, prop: 'prop-firefly', fest: '煙火大會', festText: '咻——碰！今晚的天空很忙。', wear: 'hachimaki' },
  autumn: { title: '一起烤番薯', ask: '收集五堆落葉，就能烤番薯。', n: 5, prop: 'prop-leafpile', fest: '賞月會', festText: '糰子疊高高，月亮圓圓的。', wear: 'obi' },
  winter: { title: '堆小雪貓', ask: '滾五顆雪球，堆一隻小雪貓。', n: 5, prop: 'prop-snow-ball', fest: '雪燈籠節', festText: '每一座雪燈籠裡，都住著一盞暖光。', wear: 'lantern' },
};
