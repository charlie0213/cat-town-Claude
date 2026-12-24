// Made by Claude — 45 隻可收集貓咪：個性、喜好、小任務與專屬配件
// 新增貓咪時，請同時填寫 quest 與 acc（專屬配件）。
export type Tier = 'main' | 'common' | 'rare' | 'special' | 'hidden';
export type Nature = 'sweet' | 'shy' | 'lazy' | 'lively' | 'curious' | 'proud';
export type MiniType = 'taste' | 'collect' | 'footbath' | 'stars' | 'wand' | 'photo' | 'feed' | 'walk' | 'deliver' | 'sunbathe' | 'nap' | 'brush' | 'chase' | 'chime' | 'footprints' | 'race' | 'hide' | 'spots' | 'focus' | 'fish' | 'rhythm' | 'wreath' | 'snowcat' | 'constellation' | 'fly';
export type Slot = 'head' | 'face' | 'neck' | 'back' | 'waist' | 'feet' | 'tail';
export interface MiniQuest { type: MiniType; title: string; n: number; item?: string; spot?: string; dest?: string; night?: boolean; float?: boolean; ask: string; done: string }
export interface CatDef { id: string; no: number; name: string; tier: Tier; nature: Nature; likes: string; intro: string; sig: string; quest: MiniQuest; acc: { id: string; name: string; slot: Slot } }

export const NATURE: Record<Nature, { label: string; approach: string }> = {
  sweet: { label: '撒嬌鬼', approach: 'come' }, shy: { label: '害羞', approach: 'hide' }, lazy: { label: '慵懶', approach: 'stay' },
  lively: { label: '活潑', approach: 'come' }, curious: { label: '好奇寶寶', approach: 'come' }, proud: { label: '有點傲嬌', approach: 'stay' },
};
export const TIER: Record<Tier, { label: string; color: string }> = {
  main: { label: '主線', color: '#e58a5b' }, common: { label: '普通', color: '#8fb98a' }, rare: { label: '稀有', color: '#6fa3cf' }, special: { label: '特別', color: '#b48ad0' }, hidden: { label: '隱藏', color: '#e0ac3f' },
};

const c = (no: number, id: string, name: string, tier: Tier, nature: Nature, likes: string, intro: string, sig: string, acc: [string, string, Slot], quest: MiniQuest): CatDef => ({ no, id, name, tier, nature, likes, intro, sig, acc: { id: acc[0], name: acc[1], slot: acc[2] }, quest });

export const CATS: CatDef[] = [
  c(1, 'orange', '橘貓', 'main', 'sweet', '剛出爐的鯛魚燒', '肚子和心都很大的麵糊高手。', '拋接鯛魚燒', ['chef-apron', '廚師圍裙', 'neck'], { type: 'taste', n: 3, item: 'taiyaki', title: '試吃 3 種鯛魚燒', ask: '鎮長，我做了三種口味。你嚐嚐看，哪個最好吃？', done: '三種都好吃！那我以後每天都做！' }),
  c(2, 'grey', '戴眼鏡的灰貓', 'main', 'shy', '舊書的味道', '讀過舊書店裡的每一本書。', '推眼鏡翻書', ['mini-schoolbag', '小書包', 'back'], { type: 'collect', n: 3, item: 'old-book', title: '找回 3 本舊書', ask: '有三本書被風吹到外面了。可以幫我找找嗎？', done: '一本都沒少。謝謝你這麼小心地拿著。' }),
  c(3, 'white', '白貓', 'main', 'shy', '暖暖的蒸氣', '住在錢湯旁邊，卻一直不敢下水。', '抖抖水珠', ['head-towel', '頭頂小毛巾', 'head'], { type: 'footbath', n: 3, title: '陪白貓泡泡腳掌', ask: '水…會不會咬人？你陪我，我就試一隻腳。', done: '原來這麼舒服，我明天還想泡！' }),
  c(4, 'calico', '三花貓', 'main', 'curious', '第一泡春茶', '茶屋的小老闆娘，泡茶手很穩。', '優雅奉茶', ['flower-hairpin', '花朵髮飾', 'head'], { type: 'collect', n: 3, item: 'tea-leaf', title: '找到 3 片茶葉', ask: '今天的茶少了三片嫩葉。你幫我找找好嗎？', done: '香氣剛剛好，第一杯請你喝。' }),
  c(5, 'black', '黑貓', 'main', 'proud', '安靜的夜空', '神社裡的守夜貓，眼睛像月亮。', '躍起抓星星', ['star-cape', '星星披風', 'back'], { type: 'stars', n: 3, night: true, title: '晚上一起看星星', ask: '才不是想找你陪。只是今晚的星星剛好很多。', done: '…下次也可以來。我留位子給你。' }),

  c(6, 'tabby', '虎斑貓', 'common', 'lively', '羽毛逗貓棒', '每天都覺得自己是小老虎。', '撲擊', ['red-bandana', '紅色領巾', 'neck'], { type: 'wand', n: 1, title: '用逗貓棒玩一次', ask: '那根羽毛在動！快，再動一下！', done: '抓到了！我是最厲害的小老虎！' }),
  c(7, 'tuxedo', '賓士貓', 'common', 'proud', '擦得發亮的地板', '隨時保持最體面的坐姿。', '紳士鞠躬', ['black-bowtie', '黑色領結', 'neck'], { type: 'photo', n: 1, title: '替牠拍一張正式照', ask: '請替我拍一張正式的照片。左臉比較好看。', done: '嗯，相當得體。這張要掛起來。' }),
  c(8, 'tortie', '玳瑁貓', 'common', 'curious', '會滾的東西', '毛色像打翻的焦糖與巧克力。', '滾毛線球', ['yarn-hat', '毛線帽', 'head'], { type: 'collect', n: 3, item: 'yarn-ball', title: '找回 3 顆毛線球', ask: '我的毛線球滾走了三顆！它們跑得比我還快。', done: '都回來了！我織頂帽子慶祝一下。' }),
  c(9, 'chubby', '胖橘貓', 'common', 'lazy', '吃完再吃', '說自己只是毛比較蓬。', '拍肚皮', ['fish-bib', '小魚圍兜', 'neck'], { type: 'feed', n: 3, title: '餵 3 次點心', ask: '我沒有很餓。只需要一點、再一點、再一點。', done: '這樣剛剛好。真的，剛剛好。' }),
  c(10, 'munchkin', '短腿貓', 'common', 'lively', '散步', '腿短，但一步也不少走。', '小碎步轉圈', ['mini-boots', '迷你小靴子', 'feet'], { type: 'walk', n: 1, dest: 'station', title: '一起散步到車站', ask: '陪我走到車站好嗎？我會努力跟上的！', done: '到了！我走了好多好多步喔！' }),
  c(11, 'cow', '乳牛貓', 'common', 'sweet', '溫牛奶', '花紋是天生的，愛牛奶也是。', '哞喵合唱', ['cowbell-collar', '牛鈴項圈', 'neck'], { type: 'deliver', n: 1, item: 'milk', title: '送一瓶牛奶', ask: '好想喝牛奶…有人把一瓶放在路邊的樣子？', done: '咕嚕咕嚕。哈！最棒的一瓶！' }),
  c(12, 'siamese', '暹羅貓', 'common', 'proud', '早上的太陽', '優雅又話多，喜歡被聽見。', '伸展日光操', ['sun-hat', '遮陽帽', 'head'], { type: 'sunbathe', n: 1, title: '陪牠曬太陽', ask: '那塊陽光很好。你坐旁邊，不准擋到光。', done: '曬得剛好。你也變暖了吧？' }),
  c(13, 'blue', '藍灰貓', 'common', 'lazy', '沒有聲音的角落', '一天有二十個小時在找地方睡。', '慢動作倒下', ['moon-eyemask', '月牙眼罩', 'face'], { type: 'nap', n: 3, title: '找到安靜的午睡點', ask: '這裡有點吵。你幫我找一個安靜的地方…呼。', done: '就是這裡…晚安…雖然是中午。' }),
  c(14, 'longhair', '長毛貓', 'common', 'proud', '木梳', '風一吹就像一朵雲。', '甩動長毛', ['ribbon-bow', '緞帶蝴蝶結', 'neck'], { type: 'brush', n: 6, title: '幫牠梳毛', ask: '毛打結了。麻煩你，從背上慢慢往下梳。', done: '滑順多了。你可以摸一下，就一下。' }),
  c(15, 'curly', '捲毛貓', 'common', 'lively', '有風的日子', '全身都是小小的捲。', '彈跳捲捲', ['flower-clip', '小花髮夾', 'head'], { type: 'chase', n: 3, item: 'flower-clip', title: '找回被風吹走的髮夾', ask: '啊，我的髮夾！風，你等一下啦！', done: '追到了！這次我要夾緊一點。' }),
  c(16, 'fold', '折耳貓', 'common', 'shy', '小小的聲音', '耳朵折起來，聽得反而更仔細。', '側耳聆聽', ['round-earmuffs', '圓耳罩', 'head'], { type: 'chime', n: 3, title: '陪牠聽風鈴', ask: '你聽…每個風鈴的聲音都不一樣。', done: '叮、鈴、噹。我會記得今天的聲音。' }),
  c(17, 'cream', '奶油貓', 'common', 'sweet', '紅豆餡', '聞到甜甜的味道就會出現。', '捧臉陶醉', ['taiyaki-backpack', '鯛魚燒小背包', 'back'], { type: 'feed', n: 1, item: 'taiyaki', title: '一起吃鯛魚燒', ask: '一個人吃不完，兩個人吃剛好。頭給你！', done: '尾巴也酥酥的！下次還要一起吃。' }),
  c(18, 'oddeye', '雙色眼貓', 'common', 'curious', '會發光的小東西', '一隻眼看海，一隻眼看夕陽。', '左右眨眼', ['bicolor-necklace', '雙色珠項鍊', 'neck'], { type: 'collect', n: 2, item: 'glass-bead', title: '找到 2 顆彩色玻璃珠', ask: '我掉了兩顆玻璃珠，一顆藍的、一顆金的。', done: '跟我的眼睛一樣！你有發現嗎？' }),
  c(19, 'socks', '白襪貓', 'common', 'shy', '剛曬好的棉被', '走過的地方總會留下小腳印。', '踏踏步', ['stripe-socks', '條紋小襪套', 'feet'], { type: 'footprints', n: 6, title: '跟著腳印找到牠', ask: '（地上有一排小小的白色腳印…）', done: '被你找到了。我的腳印太可愛了對吧？' }),
  c(20, 'leopard', '豹紋貓', 'common', 'lively', '起跑線', '自稱是全鎮最快的貓。', '衝刺起跑', ['sport-headband', '運動頭帶', 'head'], { type: 'race', n: 1, title: '和牠賽跑一次', ask: '從這裡到旗子！預備——你準備好了嗎？', done: '跑得真痛快！不管誰贏，都再來一次！' }),
  c(21, 'silver', '銀虎斑貓', 'common', 'curious', '叮叮噹噹', '走路時總在找會響的東西。', '搖鈴舞', ['silver-bracelet', '銀鈴手環', 'feet'], { type: 'collect', n: 3, item: 'small-bell', title: '撿回 3 枚小鈴鐺', ask: '我的鈴鐺掉了三枚。仔細聽，有叮叮聲。', done: '叮鈴！這樣走路就有節奏了。' }),

  c(22, 'sushi', '壽司師傅貓', 'rare', 'proud', '早市的魚', '捏一貫壽司只要三秒。', '捏壽司', ['salmon-sushi-pad', '鮭魚壽司背墊', 'back'], { type: 'collect', n: 3, item: 'sushi-ingredient', title: '送來 3 種食材', ask: '今天缺三樣食材：鮭魚、蛋、海苔。拜託了！', done: '來，請用！這貫是鎮長特製！' }),
  c(23, 'postman', '郵差貓', 'rare', 'lively', '手寫的信', '風雨無阻，連雲都送得到。', '敬禮投信', ['love-mailbag', '愛心郵件包', 'waist'], { type: 'spots', n: 3, spot: 'mailbox', item: 'letter', title: '送出 3 封信', ask: '今天有三封信。你幫我投進信箱好嗎？', done: '全部送達！收信的貓一定很開心。' }),
  c(24, 'ninja', '忍者貓', 'rare', 'shy', '紙箱與陰影', '以為自己沒有被看見。', '結印分身', ['shuriken-scarf', '手裡劍造型圍巾扣', 'neck'], { type: 'hide', n: 3, title: '找到躲起來的牠 3 次', ask: '看好了，忍法・消失之術！…找得到我嗎？', done: '三次都被發現…你也是忍者嗎？' }),
  c(25, 'miko', '巫女貓', 'rare', 'sweet', '許願的聲音', '會把每一個願望都讀完。', '神樂舞', ['kagura-bell', '神樂鈴', 'waist'], { type: 'spots', n: 3, spot: 'ema-stand', item: 'ema', title: '掛上 3 個繪馬', ask: '這三個願望還沒掛上去。一起幫忙好嗎？', done: '願望都掛好了，風會幫忙送去的。' }),
  c(26, 'chef', '廚師貓', 'rare', 'lively', '滾滾的湯', '湯好不好喝，看尾巴就知道。', '甩鍋', ['ladle-strap', '小湯勺背帶', 'back'], { type: 'deliver', n: 3, item: 'dish', title: '幫忙端 3 份料理', ask: '出菜了出菜了！三份料理，幫我端一下！', done: '客人都吃光光！你可以來上班了。' }),
  c(27, 'scholar', '學者貓', 'rare', 'curious', '安靜的十五分鐘', '相信每天懂一點點就很好。', '點頭思考', ['round-glasses', '圓框眼鏡', 'face'], { type: 'focus', n: 15, title: '一起專注 15 分鐘', ask: '一起讀十五分鐘書吧。我會安靜地陪你。', done: '你看，十五分鐘就能懂這麼多事。' }),
  c(28, 'carpenter', '木匠貓', 'rare', 'proud', '檜木屑', '量兩次，敲一次。', '敲敲鋸鋸', ['tool-belt', '工具腰帶', 'waist'], { type: 'collect', n: 3, item: 'tool', title: '找回 3 件工具', ask: '鎚子、鋸子、尺，全都不見了！幫個忙吧。', done: '一件不少！以後都掛在腰上。' }),
  c(29, 'gardener', '園丁貓', 'rare', 'sweet', '剛翻好的土', '會跟每一盆花說早安。', '澆水轉圈', ['flower-wateringcan', '小花澆水壺', 'waist'], { type: 'spots', n: 3, spot: 'dry-pot', item: 'watering-can', title: '替 3 盆花澆水', ask: '有三盆花口渴了。慢慢澆，它們才喝得到。', done: '開花了！它們說謝謝你。' }),
  c(30, 'fisher', '漁夫貓', 'rare', 'lazy', '不急著上鉤的魚', '在雲海邊坐一整天也不膩。', '拋竿', ['creel-backpack', '魚簍背包', 'back'], { type: 'fish', n: 1, title: '一起釣一條雲海魚', ask: '釣魚不用急。浮標沉下去，再輕輕拉。', done: '釣到了！看，牠的尾巴像雲一樣。' }),
  c(31, 'painter', '畫家貓', 'rare', 'curious', '傍晚的顏色', '尾巴就是最好的畫筆。', '尾巴作畫', ['palette-badge', '調色盤胸章', 'neck'], { type: 'collect', n: 3, item: 'paint-jar', title: '找到 3 種顏色的顏料', ask: '我想畫小鎮，但是少了紅、黃、藍三種顏色。', done: '這幅畫裡，有你站著的位置。' }),
  c(32, 'musician', '樂師貓', 'rare', 'lively', '祭典的鼓聲', '心情都寫在旋律裡。', '彈奏三味線', ['mini-shamisen', '迷你三味線', 'back'], { type: 'rhythm', n: 5, title: '跟著節奏點 5 個音符', ask: '音符飄起來的時候，輕輕點一下就好。', done: '合奏成功！這首歌就叫「鎮長之歌」。' }),
  c(33, 'pilot', '飛行員貓', 'rare', 'curious', '順風', '說雲的上面還有雲。', '展翅滑翔', ['flight-goggles', '飛行護目鏡', 'head'], { type: 'collect', n: 3, item: 'airship-part', title: '找回飛船零件', ask: '飛船降落時抖了一下，掉了三個零件…', done: '修好了！下次帶你飛到雲上面。' }),

  c(34, 'sakura', '櫻花貓', 'special', 'sweet', '落在鼻尖的花瓣', '走過的地方會開花。', '花瓣旋舞', ['sakura-wreath', '櫻花花圈', 'head'], { type: 'collect', n: 10, item: 'magic-petal', float: true, title: '收集 10 片魔法花瓣', ask: '風裡有十片會發光的花瓣，幫我接住它們吧。', done: '編好了！這個花圈永遠不會謝。' }),
  c(35, 'moon', '月亮貓', 'special', 'lazy', '月光浴', '晚上會比白天亮一點點。', '抱月打盹', ['crescent-hairpin', '弦月髮飾', 'head'], { type: 'collect', n: 3, item: 'moon-shard', night: true, title: '把 3 個月光碎片帶給牠', ask: '月亮打了個噴嚏，掉下三個小碎片。', done: '拼回去了。你看，月亮在笑。' }),
  c(36, 'cloud', '雲朵貓', 'special', 'lazy', '沒有風的天空', '摸起來像剛蒸好的棉花。', '飄浮翻身', ['cloud-shawl', '雲朵披肩', 'neck'], { type: 'collect', n: 3, item: 'small-cloud', float: true, title: '撈起 3 朵小雲', ask: '三朵小雲迷路了。輕輕撈，不要捏扁。', done: '它們說想留下來當我的披肩。' }),
  c(37, 'firework', '煙火貓', 'special', 'lively', '咻——碰！', '開心時尾巴會冒火花。', '尾巴放煙火', ['firework-hairpin', '煙火髮簪', 'head'], { type: 'spots', n: 3, spot: 'mini-firework', night: true, title: '點亮 3 個迷你煙火', ask: '準備了三個小煙火！你來點，我來喊！', done: '咻——碰！今天也是祭典！' }),
  c(38, 'maple', '楓葉貓', 'special', 'proud', '踩落葉的聲音', '毛色是整座山的秋天。', '落葉披風轉身', ['maple-cloak', '楓葉斗篷', 'back'], { type: 'wreath', n: 6, item: 'maple-leaf', title: '拼好一條楓葉花環', ask: '葉子要一片一片排好，顏色才會好看。', done: '很漂亮。秋天就是你手上的這個樣子。' }),
  c(39, 'snow', '雪花貓', 'special', 'shy', '第一場雪', '踩過的地方會結出小雪花。', '吹出雪花', ['snowflake-scarf', '雪花圍巾', 'neck'], { type: 'snowcat', n: 3, item: 'snow-ball', title: '用魔法雪堆一隻小雪貓', ask: '這是不會融化的魔法雪。我們一起堆一隻貓！', done: '牠跟我好像！這樣就不孤單了。' }),
  c(40, 'onsen', '溫泉精靈貓', 'special', 'sweet', '剛剛好的水溫', '頭上總冒著一縷熱氣。', '泡泡噴泉', ['cypress-bucket-hat', '檜木小桶帽', 'head'], { type: 'collect', n: 3, item: 'onsen-bubble', float: true, title: '找到 3 個溫泉泡泡', ask: '三個泡泡跑出去玩了。戳一下，它們就會回家。', done: '啵、啵、啵！水又暖起來了。' }),
  c(41, 'starry', '星空貓', 'special', 'curious', '流星', '身上的星點每天都不太一樣。', '連成星座', ['star-necklace', '星座項鍊', 'neck'], { type: 'constellation', n: 7, night: true, title: '連起一個貓咪星座', ask: '天上有一隻貓喔。照順序把星星連起來看看。', done: '看到了嗎？牠在對你揮手。' }),

  c(42, 'golden', '招財黃金貓', 'hidden', 'proud', '清脆的金幣聲', '舉起手的那一刻，好事就會來。', '招財招手', ['gold-koban-collar', '金色小判項圈', 'neck'], { type: 'collect', n: 3, item: 'old-coin', title: '找到 3 枚古老金幣', ask: '很久以前，我把三枚金幣藏在鎮上。', done: '福氣分你一半。不，還是一大半好了。' }),
  c(43, 'glass', '透明玻璃貓', 'hidden', 'shy', '雨後的光', '陽光穿過牠，會變成彩虹。', '折射彩虹', ['rainbow-crystal-necklace', '彩虹水晶項鍊', 'neck'], { type: 'collect', n: 3, item: 'rainbow-light', float: true, title: '收集 3 道彩虹光', ask: '我掉了三道光。沒有它們，我會有點看不見。', done: '現在你看得見我了，對嗎？' }),
  c(44, 'ninetail', '九尾貓', 'hidden', 'proud', '狐火與油豆腐', '每一條尾巴都記得一個故事。', '九尾綻放', ['ninecolor-tail-bells', '九色尾巴鈴', 'tail'], { type: 'spots', n: 9, spot: 'foxfire-lantern', night: true, title: '點亮 9 盞狐火燈籠', ask: '九盞狐火，一盞一條尾巴。替我點亮它們。', done: '九尾齊明。從今天起，我守著這座小鎮。' }),
  c(45, 'whale', '浮空鯨魚貓', 'hidden', 'lazy', '很高很高的風', '不確定是貓還是鯨魚，牠自己也不確定。', '噴出雲花', ['sea-cloud-crown', '雲海小王冠', 'head'], { type: 'fly', n: 1, title: '陪牠繞小鎮飛一圈', ask: '上來吧，抓緊喔。我帶你看小鎮最美的樣子。', done: '你的小鎮，從上面看像一盞燈。' }),
];
export const CAT = Object.fromEntries(CATS.map(x => [x.id, x])) as Record<string, CatDef>;
export const POOL = CATS.filter(x => x.tier !== 'main');
/** 小鎮夥伴：一開始就在的貓，列在圖鑑裡，不算在扭蛋收集數量內 */
export interface Partner { id: string; name: string; job: string; nature: Nature; likes: string; intro: string; sig: string }
export const PARTNERS: Partner[] = [
  { id: 'stationmaster', name: '站長貓', job: '小車站站長', nature: 'sweet', likes: '準時響起的鐘聲', intro: '燈全熄了的那些日子，只有牠每天還是到月台敲鐘。你下車的那一刻，牠等了很久。', sig: '端正站好敬禮' },
  { id: 'worker-a', name: '施工貓・阿木', job: '木工', nature: 'lively', likes: '剛刨好的木頭香', intro: '你專心的時候，叮叮咚咚的聲音多半是牠。釘子從來不會釘歪。', sig: '敲敲打打' },
  { id: 'worker-b', name: '施工貓・小釘', job: '搬運與測量', nature: 'curious', likes: '捲尺彈回來的聲音', intro: '阿木的搭檔。量三次才肯放一塊木板，所以房子都很穩。', sig: '扛著木材小跑步' },
];
/** 背景角色，不計入收集 */
export const NPC_CATS = [
  { id: 'stationmaster', name: '站長貓' }, { id: 'worker-a', name: '施工貓・阿木' }, { id: 'worker-b', name: '施工貓・小釘' },
  { id: 'guest-a', name: '客人貓' }, { id: 'guest-b', name: '客人貓' }, { id: 'guest-c', name: '客人貓' }, { id: 'guest-d', name: '客人貓' },
];
