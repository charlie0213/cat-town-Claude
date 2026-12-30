<!-- Made by Claude -->
# 模型清單

由 `tools/model-list.mjs` 自動產生。除了人物的臉、身體與部分髮束以 VRoid Studio 的 CC0 範例模型改作（見[素材來源](素材來源-Claude.md)），其餘都是 Claude 以程式建模的自製素材；招牌上的立體文字取自粉圓體（SIL OFL 1.1）。

- 位置：`public/models/`，每個物件一個 GLB，可以單獨替換。
- 尺寸：1 單位＝1 格＝2 公尺；正面朝 +Z；中心點在底部中央。
- 三角形數是近看的完整模型；多數檔案另含遠看用的簡化模型。
- 重複出現的物件共用同一個檔案。

| 類別 | 數量 | 合計大小 |
| --- | ---: | ---: |
| 貓咪 | 52 | 23.2 MB |
| 貓咪配件 | 61 | 1.9 MB |
| 人物 | 21 | 7.7 MB |
| 建築 | 198 | 104.4 MB |
| 室內 | 192 | 20.5 MB |
| 裝飾、植物、地形、交通工具、扭蛋機與任務道具 | 196 | 33.6 MB |
| 合計 | 720 | 191.3 MB |

## 貓咪（52 個）

每隻貓各自一個檔案，內含身體、五官、職業服裝與全部動作。

每隻貓共有的動作：站立、走路、跑步、快跑、坐下、母雞蹲、睡覺、理毛、伸懶腰、被摸、磨蹭、被抱、吃東西、玩耍、揮掌、看書、踏踏、喵叫、躲藏、泡湯、開心、甩毛、翻肚、打瞌睡。

| 名稱 | 檔案 | 部件 | 動作 | 三角形 | 大小 |
| --- | --- | --- | --- | ---: | ---: |
| 橘貓 | `cats/cat-orange-Claude.glb` | body, face, fine, pads, costume | 專屬動作：拋接鯛魚燒 | 15,092 | 494 KB |
| 戴眼鏡的灰貓 | `cats/cat-grey-Claude.glb` | body, face, fine, pads, costume | 專屬動作：推眼鏡翻書 | 14,780 | 491 KB |
| 白貓 | `cats/cat-white-Claude.glb` | body, face, fine, pads | 專屬動作：抖抖水珠 | 10,266 | 411 KB |
| 三花貓 | `cats/cat-calico-Claude.glb` | body, face, fine, pads, costume | 專屬動作：優雅奉茶 | 15,728 | 486 KB |
| 黑貓 | `cats/cat-black-Claude.glb` | body, face, fine, pads, mark | 專屬動作：躍起抓星星 | 9,180 | 396 KB |
| 虎斑貓 | `cats/cat-tabby-Claude.glb` | body, face, fine, pads | 專屬動作：撲擊 | 14,098 | 484 KB |
| 賓士貓 | `cats/cat-tuxedo-Claude.glb` | body, face, fine, pads | 專屬動作：紳士鞠躬 | 9,812 | 411 KB |
| 玳瑁貓 | `cats/cat-tortie-Claude.glb` | body, face, fine, pads | 專屬動作：滾毛線球 | 9,844 | 405 KB |
| 胖橘貓 | `cats/cat-chubby-Claude.glb` | body, face, fine, pads | 專屬動作：拍肚皮 | 15,268 | 485 KB |
| 短腿貓 | `cats/cat-munchkin-Claude.glb` | body, face, fine, pads | 專屬動作：小碎步轉圈 | 12,830 | 466 KB |
| 乳牛貓 | `cats/cat-cow-Claude.glb` | body, face, fine, pads | 專屬動作：哞喵合唱 | 10,022 | 410 KB |
| 暹羅貓 | `cats/cat-siamese-Claude.glb` | body, face, fine, pads | 專屬動作：伸展日光操 | 9,080 | 397 KB |
| 藍灰貓 | `cats/cat-blue-Claude.glb` | body, face, fine, pads | 專屬動作：慢動作倒下 | 10,436 | 417 KB |
| 長毛貓 | `cats/cat-longhair-Claude.glb` | body, face, fine, pads | 專屬動作：甩動長毛 | 11,246 | 424 KB |
| 捲毛貓 | `cats/cat-curly-Claude.glb` | body, face, fine, pads | 專屬動作：彈跳捲捲 | 10,590 | 419 KB |
| 折耳貓 | `cats/cat-fold-Claude.glb` | body, face, fine, pads | 專屬動作：側耳聆聽 | 14,632 | 488 KB |
| 奶油貓 | `cats/cat-cream-Claude.glb` | body, face, fine, pads | 專屬動作：捧臉陶醉 | 10,380 | 416 KB |
| 雙色眼貓 | `cats/cat-oddeye-Claude.glb` | body, face, fine, pads | 專屬動作：左右眨眼 | 9,972 | 407 KB |
| 白襪貓 | `cats/cat-socks-Claude.glb` | body, face, fine, pads | 專屬動作：踏踏步 | 9,500 | 401 KB |
| 豹紋貓 | `cats/cat-leopard-Claude.glb` | body, face, fine, pads | 專屬動作：衝刺起跑 | 12,250 | 448 KB |
| 銀虎斑貓 | `cats/cat-silver-Claude.glb` | body, face, fine, pads | 專屬動作：搖鈴舞 | 14,270 | 488 KB |
| 壽司師傅貓 | `cats/cat-sushi-Claude.glb` | body, face, fine, pads, costume | 專屬動作：捏壽司 | 17,698 | 502 KB |
| 郵差貓 | `cats/cat-postman-Claude.glb` | body, face, fine, pads, costume | 專屬動作：敬禮投信 | 16,294 | 492 KB |
| 忍者貓 | `cats/cat-ninja-Claude.glb` | body, face, fine, pads, costume | 專屬動作：結印分身 | 19,494 | 516 KB |
| 巫女貓 | `cats/cat-miko-Claude.glb` | body, face, fine, pads, costume | 專屬動作：神樂舞 | 21,268 | 557 KB |
| 廚師貓 | `cats/cat-chef-Claude.glb` | body, face, fine, pads, costume | 專屬動作：甩鍋 | 16,902 | 495 KB |
| 學者貓 | `cats/cat-scholar-Claude.glb` | body, face, fine, pads, costume | 專屬動作：點頭思考 | 16,318 | 494 KB |
| 木匠貓 | `cats/cat-carpenter-Claude.glb` | body, face, fine, pads, costume | 專屬動作：敲敲鋸鋸 | 21,900 | 571 KB |
| 園丁貓 | `cats/cat-gardener-Claude.glb` | body, face, fine, pads, costume | 專屬動作：澆水轉圈 | 13,734 | 450 KB |
| 漁夫貓 | `cats/cat-fisher-Claude.glb` | body, face, fine, pads, costume | 專屬動作：拋竿 | 15,050 | 466 KB |
| 畫家貓 | `cats/cat-painter-Claude.glb` | body, face, fine, pads, costume | 專屬動作：尾巴作畫 | 14,832 | 473 KB |
| 樂師貓 | `cats/cat-musician-Claude.glb` | body, face, fine, pads, costume | 專屬動作：彈奏三味線 | 17,268 | 506 KB |
| 飛行員貓 | `cats/cat-pilot-Claude.glb` | body, face, fine, pads, costume | 專屬動作：展翅滑翔 | 19,770 | 529 KB |
| 櫻花貓 | `cats/cat-sakura-Claude.glb` | body, face, fine, pads, mark | 專屬動作：花瓣旋舞 | 12,704 | 448 KB |
| 月亮貓 | `cats/cat-moon-Claude.glb` | body, face, fine, pads, glow | 專屬動作：抱月打盹 | 10,634 | 422 KB |
| 雲朵貓 | `cats/cat-cloud-Claude.glb` | body, face, fine, pads | 專屬動作：飄浮翻身 | 11,460 | 431 KB |
| 煙火貓 | `cats/cat-firework-Claude.glb` | body, face, fine, pads, glow | 專屬動作：尾巴放煙火 | 11,316 | 430 KB |
| 楓葉貓 | `cats/cat-maple-Claude.glb` | body, face, fine, pads, mark | 專屬動作：落葉披風轉身 | 11,238 | 434 KB |
| 雪花貓 | `cats/cat-snow-Claude.glb` | body, face, fine, pads, mark | 專屬動作：吹出雪花 | 12,162 | 431 KB |
| 溫泉精靈貓 | `cats/cat-onsen-Claude.glb` | body, face, fine, pads, mark | 專屬動作：泡泡噴泉 | 10,800 | 421 KB |
| 星空貓 | `cats/cat-starry-Claude.glb` | body, face, fine, pads, glow | 專屬動作：連成星座 | 11,776 | 443 KB |
| 招財黃金貓 | `cats/cat-golden-Claude.glb` | body, face, fine, pads, mark | 專屬動作：招財招手 | 14,072 | 479 KB |
| 透明玻璃貓 | `cats/cat-glass-Claude.glb` | body, face, fine, pads, core | 專屬動作：折射彩虹 | 9,452 | 395 KB |
| 九尾貓 | `cats/cat-ninetail-Claude.glb` | body, face, fine, pads, mark | 專屬動作：九尾綻放 | 14,858 | 460 KB |
| 浮空鯨魚貓 | `cats/cat-whale-Claude.glb` | body, face, fine, pads, fin, spout | 專屬動作：噴出雲花 | 13,592 | 468 KB |
| 站長貓 | `cats/cat-stationmaster-Claude.glb` | body, face, fine, pads, costume | 共有動作 | 17,926 | 496 KB |
| 施工貓・阿木 | `cats/cat-worker-a-Claude.glb` | body, face, fine, pads, costume | 搬木頭、敲槌子、saw | 20,394 | 580 KB |
| 施工貓・小釘 | `cats/cat-worker-b-Claude.glb` | body, face, fine, pads, costume | 搬木頭、敲槌子、saw | 15,796 | 503 KB |
| 客人貓 | `cats/cat-guest-a-Claude.glb` | body, face, fine, pads | 共有動作 | 9,970 | 399 KB |
| 客人貓 | `cats/cat-guest-b-Claude.glb` | body, face, fine, pads | 共有動作 | 12,812 | 453 KB |
| 客人貓 | `cats/cat-guest-c-Claude.glb` | body, face, fine, pads | 共有動作 | 9,802 | 393 KB |
| 客人貓 | `cats/cat-guest-d-Claude.glb` | body, face, fine, pads | 共有動作 | 9,904 | 398 KB |

## 貓咪配件（61 個）

45 個專屬配件依該貓的體型製作；16 個一般配件會依每隻貓的體型調整。

| 名稱 | 檔案 | 部件 | 動作 | 三角形 | 大小 |
| --- | --- | --- | --- | ---: | ---: |
| 廚師圍裙 | `wear/chef-apron-Claude.glb` | ring, apron, strap, pocket, knot | — | 3,352 | 51 KB |
| 小書包 | `wear/mini-schoolbag-Claude.glb` | strap, pack | — | 1,380 | 21 KB |
| 頭頂小毛巾 | `wear/head-towel-Claude.glb` | towel | — | 220 | 9 KB |
| 花朵髮飾 | `wear/flower-hairpin-Claude.glb` | flower | — | 1,160 | 19 KB |
| 星星披風 | `wear/star-cape-Claude.glb` | cape, clasp, ring | — | 6,408 | 79 KB |
| 紅色領巾 | `wear/red-bandana-Claude.glb` | ring, kerchief, knot | — | 2,112 | 33 KB |
| 黑色領結 | `wear/black-bowtie-Claude.glb` | ring, bow | — | 772 | 17 KB |
| 毛線帽 | `wear/yarn-hat-Claude.glb` | hat, pompom | — | 4,702 | 54 KB |
| 小魚圍兜 | `wear/fish-bib-Claude.glb` | ring, bib, fish | — | 2,870 | 41 KB |
| 迷你小靴子 | `wear/mini-boots-Claude.glb` | boots | — | 5,870 | 75 KB |
| 牛鈴項圈 | `wear/cowbell-collar-Claude.glb` | ring, bell | — | 1,696 | 29 KB |
| 遮陽帽 | `wear/sun-hat-Claude.glb` | hat | — | 700 | 14 KB |
| 月牙眼罩 | `wear/moon-eyemask-Claude.glb` | strap, mask | — | 1,640 | 23 KB |
| 緞帶蝴蝶結 | `wear/ribbon-bow-Claude.glb` | ring, bow | — | 1,120 | 20 KB |
| 小花髮夾 | `wear/flower-clip-Claude.glb` | clip | — | 956 | 17 KB |
| 圓耳罩 | `wear/round-earmuffs-Claude.glb` | band, muff | — | 1,172 | 20 KB |
| 鯛魚燒小背包 | `wear/taiyaki-backpack-Claude.glb` | strap, pack | — | 1,900 | 26 KB |
| 雙色珠項鍊 | `wear/bicolor-necklace-Claude.glb` | beads, pendant | — | 1,248 | 21 KB |
| 條紋小襪套 | `wear/stripe-socks-Claude.glb` | socks | — | 7,142 | 98 KB |
| 運動頭帶 | `wear/sport-headband-Claude.glb` | band, badge | — | 2,808 | 38 KB |
| 銀鈴手環 | `wear/silver-bracelet-Claude.glb` | band, bells | — | 1,492 | 21 KB |
| 鮭魚壽司背墊 | `wear/salmon-sushi-pad-Claude.glb` | rice, salmon, nori | — | 7,276 | 87 KB |
| 愛心郵件包 | `wear/love-mailbag-Claude.glb` | strap, bag | — | 930 | 18 KB |
| 手裡劍造型圍巾扣 | `wear/shuriken-scarf-Claude.glb` | ring, tail, shuriken | — | 2,064 | 30 KB |
| 神樂鈴 | `wear/kagura-bell-Claude.glb` | strap, bells | — | 5,238 | 48 KB |
| 小湯勺背帶 | `wear/ladle-strap-Claude.glb` | strap, ladle | — | 1,320 | 21 KB |
| 圓框眼鏡 | `wear/round-glasses-Claude.glb` | glasses | — | 884 | 14 KB |
| 工具腰帶 | `wear/tool-belt-Claude.glb` | belt, tools | — | 1,182 | 20 KB |
| 小花澆水壺 | `wear/flower-wateringcan-Claude.glb` | strap, can | — | 1,540 | 23 KB |
| 魚簍背包 | `wear/creel-backpack-Claude.glb` | strap, pack | — | 2,096 | 28 KB |
| 調色盤胸章 | `wear/palette-badge-Claude.glb` | ring, palette | — | 1,552 | 22 KB |
| 迷你三味線 | `wear/mini-shamisen-Claude.glb` | strap, shamisen | — | 1,264 | 21 KB |
| 飛行護目鏡 | `wear/flight-goggles-Claude.glb` | strap, goggles | — | 1,928 | 24 KB |
| 櫻花花圈 | `wear/sakura-wreath-Claude.glb` | wreath, vine | — | 6,768 | 74 KB |
| 弦月髮飾 | `wear/crescent-hairpin-Claude.glb` | moon | — | 396 | 13 KB |
| 雲朵披肩 | `wear/cloud-shawl-Claude.glb` | cloud | — | 1,904 | 26 KB |
| 煙火髮簪 | `wear/firework-hairpin-Claude.glb` | kanzashi | — | 1,016 | 18 KB |
| 楓葉斗篷 | `wear/maple-cloak-Claude.glb` | cape, ring, clasp | — | 6,312 | 72 KB |
| 雪花圍巾 | `wear/snowflake-scarf-Claude.glb` | ring, tail | — | 3,844 | 48 KB |
| 檜木小桶帽 | `wear/cypress-bucket-hat-Claude.glb` | bucket | — | 1,136 | 16 KB |
| 星座項鍊 | `wear/star-necklace-Claude.glb` | chain, stars | — | 1,004 | 21 KB |
| 金色小判項圈 | `wear/gold-koban-collar-Claude.glb` | ring, koban | — | 2,204 | 26 KB |
| 彩虹水晶項鍊 | `wear/rainbow-crystal-necklace-Claude.glb` | chain, crystal | — | 876 | 18 KB |
| 九色尾巴鈴 | `wear/ninecolor-tail-bells-Claude.glb` | bells | — | 6,048 | 61 KB |
| 雲海小王冠 | `wear/sea-cloud-crown-Claude.glb` | crown | — | 1,320 | 21 KB |
| 針織圍巾 | `wear/wear-scarf-Claude.glb` | ring, tail | — | 3,048 | 45 KB |
| 斗笠 | `wear/wear-kasa-Claude.glb` | kasa | — | 704 | 13 KB |
| 鈴鐺項圈 | `wear/wear-bell-Claude.glb` | ring, bell | — | 1,308 | 20 KB |
| 藍色蝴蝶結 | `wear/wear-bow-Claude.glb` | ring, bow | — | 1,004 | 20 KB |
| 酒紅披風 | `wear/wear-cape-Claude.glb` | cape, ring, clasp | — | 6,448 | 74 KB |
| 小花花圈 | `wear/wear-wreath-Claude.glb` | wreath, vine | — | 5,016 | 57 KB |
| 星星墨鏡 | `wear/wear-sunglasses-Claude.glb` | glasses | — | 548 | 15 KB |
| 綠色小背包 | `wear/wear-backpack-Claude.glb` | strap, pack | — | 1,344 | 21 KB |
| 貝雷帽 | `wear/wear-beret-Claude.glb` | beret | — | 504 | 12 KB |
| 尾巴緞帶 | `wear/wear-tailbow-Claude.glb` | bow | — | 360 | 12 KB |
| 小花項圈 | `wear/wear-flowercollar-Claude.glb` | ring, flowers | — | 5,724 | 64 KB |
| 葉子帽 | `wear/wear-leafhat-Claude.glb` | leaf | — | 548 | 12 KB |
| 狐狸面具 | `wear/wear-foxmask-Claude.glb` | cord, mask | — | 1,548 | 23 KB |
| 祭典頭巾 | `wear/wear-hachimaki-Claude.glb` | band, knot | — | 2,756 | 38 KB |
| 賞月腰帶 | `wear/wear-obi-Claude.glb` | obi, bow | — | 3,060 | 43 KB |
| 雪燈籠吊飾 | `wear/wear-lantern-Claude.glb` | ring, lantern | — | 1,376 | 20 KB |

## 人物（21 個）

身體、髮型、服裝分開；共用一份動作檔；三位訪客各自有臉、髮型與服裝。臉、身體與部分髮束由 VRoid Studio 的 CC0 範例模型改作，和服與動作自製。

| 名稱 | 檔案 | 部件 | 動作 | 三角形 | 大小 |
| --- | --- | --- | --- | ---: | ---: |
| 鎮長身體 | `humans/mayor-body-Claude.glb` | skin-neck, skin-collar, skin-knee, skin-shin, skin-ankle, skin-fore, skin-wrist, skin-foot, skin-hand, skin-head, brow, face | — | 8,823 | 215 KB |
| 俏皮翹髮 | `humans/hair-spiky-Claude.glb` | hair | — | 9,500 | 154 KB |
| 郵差 | `humans/visitor-mailman-Claude.glb` | skin-neck, skin-collar, skin-wrist, skin-hand, skin-head, brow, face, hair, momohiki, kyahan, kimono, haneri, collar, haori, haori-collar, himo, obi, tabi, zori, mark, cap, bag, strap | — | 53,001 | 755 KB |
| 清爽短髮 | `humans/hair-short-Claude.glb` | hair | — | 9,196 | 154 KB |
| 花火浴衣 | `humans/outfit-yukata-Claude.glb` | kimono, haneri, collar, obi, cord, zori | — | 20,179 | 269 KB |
| 攝影師 | `humans/visitor-photographer-Claude.glb` | skin-neck, skin-collar, skin-wrist, skin-hand, skin-head, brow, face, hair, kimono, haneri, collar, obi, cord, haori, haori-collar, himo, tabi, zori, beret, camera | — | 59,920 | 841 KB |
| 圓圓鮑伯 | `humans/hair-bob-Claude.glb` | hair | — | 8,606 | 130 KB |
| 小紋和服與羽織 | `humans/outfit-haori-Claude.glb` | kimono, haneri, collar, obi, cord, haori, haori-collar, himo, tabi, zori | — | 39,087 | 524 KB |
| 人物共用動作 | `humans/human-animations-Claude.glb` | — | 站立、走路、brisk、跑步、坐下、正座、喝茶、揮手、蹲下、摸貓、抱貓、抱貓走路、餵貓、逗貓棒、看書、寫字、歡呼、比耶、鞠躬、合掌、釣魚、泡湯、拍照、澆水、騎車、睡覺、站著喝、站著看書、看一看、轉動、推、打鼓、拉、烤火、跪坐喝茶、跪坐看書、跪坐寫字、彈箏、躺下、掃地 | 0 | 805 KB |
| 姬式長髮 | `humans/hair-long-Claude.glb` | hair, ribbon | — | 10,859 | 162 KB |
| 袴與長靴 | `humans/outfit-hakama-Claude.glb` | kimono, haneri, collar, hakama, himo, boots, laces, heel | — | 31,806 | 429 KB |
| 高馬尾 | `humans/hair-ponytail-Claude.glb` | hair, ribbon | — | 11,111 | 155 KB |
| 櫻花振袖 | `humans/outfit-furisode-Claude.glb` | kimono, haneri, collar, obi, cord, tabi, zori | — | 24,247 | 313 KB |
| 雙馬尾 | `humans/hair-twintails-Claude.glb` | hair, ribbon | — | 12,603 | 174 KB |
| 縞紋著流 | `humans/outfit-kinagashi-Claude.glb` | kimono, haneri, collar, obi, tabi, zori | — | 30,799 | 454 KB |
| 髮簪盤髮 | `humans/hair-bun-Claude.glb` | hair, ribbon | — | 10,513 | 136 KB |
| 茶染作務衣 | `humans/outfit-samue-Claude.glb` | momohiki, pants, kimono, haneri, collar, ties, tenugui, zori | — | 29,475 | 389 KB |
| 蓬蓬捲髮 | `humans/hair-curly-Claude.glb` | hair, ribbon | — | 10,859 | 144 KB |
| 鎮長羽織袴 | `humans/outfit-formal-Claude.glb` | kimono, haneri, collar, hakama, himo, haori, haori-collar, tabi, zori | — | 52,808 | 689 KB |
| 雙麻花辮 | `humans/hair-braid-Claude.glb` | hair, ribbon | — | 12,555 | 157 KB |
| 旅人 | `humans/visitor-traveler-Claude.glb` | skin-neck, skin-collar, skin-wrist, skin-hand, skin-head, brow, face, hair, ribbon, momohiki, kyahan, kimono, haneri, collar, obi, tabi, zori, kappa, hat, bundle, strap | — | 57,605 | 832 KB |

## 建築（198 個）

`-s1`～`-s4` 是施工階段（整地、地基、木架、屋頂與牆面），`-l1`～`-l5` 是完工後的五個等級。

| 名稱 | 檔案 | 部件 | 動作 | 三角形 | 大小 |
| --- | --- | --- | --- | ---: | ---: |
| 稻荷神社・整地 | `buildings/inari-s1-Claude.glb` | details, ground, fine | — | 6,830 | 88 KB |
| 稻荷神社・地基 | `buildings/inari-s2-Claude.glb` | details, ground, fine, base | — | 9,092 | 110 KB |
| 稻荷神社・木架 | `buildings/inari-s3-Claude.glb` | details, ground, fine, base | — | 10,528 | 121 KB |
| 稻荷神社・屋頂與牆面 | `buildings/inari-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 20,648 | 247 KB |
| 稻荷神社・1 級 | `buildings/inari-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign | — | 60,544 | 643 KB |
| 稻荷神社・2 級 | `buildings/inari-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, light_a, leaf, light_b | — | 69,548 | 764 KB |
| 稻荷神社・3 級 | `buildings/inari-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, light_a, leaf, light_b | — | 95,960 | 997 KB |
| 稻荷神社・4 級 | `buildings/inari-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, light_a, leaf, light_b, noren_fi10, noren_fi11, noren_fi-10, noren_fi-11 | — | 117,532 | 1341 KB |
| 稻荷神社・5 級 | `buildings/inari-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, light_a, leaf, light_b, noren_fi10, noren_fi11, noren_fi-10, noren_fi-11, light_ig | — | 170,934 | 1931 KB |
| 緣結神社・整地 | `buildings/enmusubi-s1-Claude.glb` | details, ground, fine | — | 5,990 | 80 KB |
| 緣結神社・地基 | `buildings/enmusubi-s2-Claude.glb` | details, ground, fine, base | — | 8,208 | 104 KB |
| 緣結神社・木架 | `buildings/enmusubi-s3-Claude.glb` | details, ground, fine, base | — | 9,452 | 123 KB |
| 緣結神社・屋頂與牆面 | `buildings/enmusubi-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 18,736 | 224 KB |
| 緣結神社・1 級 | `buildings/enmusubi-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, noren_bell0, noren_bell1, noren_bell2, noren_bell3, noren_bell4, noren_bell5, bloom | — | 61,620 | 808 KB |
| 緣結神社・2 級 | `buildings/enmusubi-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, noren_bell0, noren_bell1, noren_bell2, noren_bell3, noren_bell4, noren_bell5, noren_bell6, noren_bell7, bloom, light_a, light_b, leaf | — | 74,936 | 980 KB |
| 緣結神社・3 級 | `buildings/enmusubi-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, noren_bell0, noren_bell1, noren_bell2, noren_bell3, noren_bell4, noren_bell5, noren_bell6, noren_bell7, noren_bell8, noren_bell9, bloom, light_a, light_b, leaf | — | 78,040 | 1016 KB |
| 緣結神社・4 級 | `buildings/enmusubi-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, noren_bell0, noren_bell1, noren_bell2, noren_bell3, noren_bell4, noren_bell5, noren_bell6, noren_bell7, noren_bell8, noren_bell9, bloom, light_a, light_b, leaf, noren_fa, noren_fb | — | 89,600 | 1223 KB |
| 緣結神社・5 級 | `buildings/enmusubi-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, noren_bell0, noren_bell1, noren_bell2, noren_bell3, noren_bell4, noren_bell5, noren_bell6, noren_bell7, noren_bell8, noren_bell9, noren_bell10, noren_bell11, bloom, light_a, light_b, leaf, noren_fa, noren_fb, light_eg, arm | — | 106,302 | 1371 KB |
| 天滿宮・整地 | `buildings/tenjin-s1-Claude.glb` | details, ground, fine | — | 6,890 | 89 KB |
| 天滿宮・地基 | `buildings/tenjin-s2-Claude.glb` | details, ground, fine, base | — | 9,372 | 112 KB |
| 天滿宮・木架 | `buildings/tenjin-s3-Claude.glb` | details, ground, fine, base | — | 10,828 | 123 KB |
| 天滿宮・屋頂與牆面 | `buildings/tenjin-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 23,012 | 275 KB |
| 天滿宮・1 級 | `buildings/tenjin-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, noren_tj, sign, bloom | — | 90,276 | 1144 KB |
| 天滿宮・2 級 | `buildings/tenjin-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, noren_tj, sign, bloom, light_a, leaf, light_b | — | 96,936 | 1247 KB |
| 天滿宮・3 級 | `buildings/tenjin-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, noren_tj, sign, bloom, light_a, leaf, light_b | — | 110,576 | 1422 KB |
| 天滿宮・4 級 | `buildings/tenjin-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, noren_tj, sign, bloom, light_a, leaf, light_b, noren_fa, noren_fb | — | 120,020 | 1571 KB |
| 天滿宮・5 級 | `buildings/tenjin-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, noren_tj, sign, bloom, light_a, leaf, light_b, noren_fa, noren_fb, light_tg, arm | — | 171,086 | 2162 KB |
| 水神社・整地 | `buildings/suijin-s1-Claude.glb` | details, ground, fine | — | 8,010 | 100 KB |
| 水神社・地基 | `buildings/suijin-s2-Claude.glb` | details, ground, fine, base | — | 10,316 | 116 KB |
| 水神社・木架 | `buildings/suijin-s3-Claude.glb` | details, ground, fine, base | — | 11,732 | 133 KB |
| 水神社・屋頂與牆面 | `buildings/suijin-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 22,668 | 271 KB |
| 水神社・1 級 | `buildings/suijin-l1-Claude.glb` | details, base, water, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, leaf | — | 63,068 | 663 KB |
| 水神社・2 級 | `buildings/suijin-l2-Claude.glb` | details, base, water, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, leaf, light_t0, light_t1, light_t2, light_a, light_b | — | 67,604 | 727 KB |
| 水神社・3 級 | `buildings/suijin-l3-Claude.glb` | details, base, water, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, leaf, light_t0, light_t1, light_t2, light_a, light_b | — | 79,636 | 864 KB |
| 水神社・4 級 | `buildings/suijin-l4-Claude.glb` | details, base, water, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, leaf, light_t0, light_t1, light_t2, light_t3, light_t4, light_a, light_b, noren_fa, noren_fb, light_w | — | 86,158 | 960 KB |
| 水神社・5 級 | `buildings/suijin-l5-Claude.glb` | details, base, water, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, noren_bell, sign, leaf, light_t0, light_t1, light_t2, light_t3, light_t4, light_a, light_b, noren_fa, noren_fb, light_w, light_sg | — | 103,238 | 1138 KB |
| 小車站・整地 | `buildings/station-s1-Claude.glb` | details, ground, fine | — | 6,890 | 89 KB |
| 小車站・地基 | `buildings/station-s2-Claude.glb` | details, ground, fine, base | — | 9,460 | 113 KB |
| 小車站・木架 | `buildings/station-s3-Claude.glb` | details, ground, fine, base | — | 10,952 | 125 KB |
| 小車站・屋頂與牆面 | `buildings/station-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 24,456 | 294 KB |
| 小車站・1 級 | `buildings/station-l1-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, roof, roof_trim, roof_eaves, sign, noren_st, light_clock, noren_cat, leaf | — | 49,656 | 540 KB |
| 小車站・2 級 | `buildings/station-l2-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, roof, roof_trim, roof_eaves, sign, noren_st, light_clock, noren_cat, leaf, light_a, light_b | — | 60,158 | 669 KB |
| 小車站・3 級 | `buildings/station-l3-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, roof, roof_trim, roof_eaves, sign, noren_st, light_clock, noren_cat, leaf, light_a, light_b, canopy | — | 61,362 | 680 KB |
| 小車站・4 級 | `buildings/station-l4-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, roof, roof_trim, roof_eaves, roof_gable, sign, noren_st, light_clock, noren_cat, leaf, light_a, light_b, canopy, window_7, troof, troof_trim, troof_eaves, light_g1 | — | 83,402 | 890 KB |
| 小車站・5 級 | `buildings/station-l5-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, roof, roof_trim, roof_eaves, roof_gable, sign, noren_st, light_clock, noren_cat, leaf, light_a, light_b, canopy, window_7, troof, troof_trim, troof_eaves, light_g1, light_stg, light_g2, noren_fst, arm | — | 120,556 | 1319 KB |
| 町家・整地 | `buildings/machiya-s1-Claude.glb` | details, ground, fine | — | 5,090 | 73 KB |
| 町家・地基 | `buildings/machiya-s2-Claude.glb` | details, ground, fine, base | — | 7,704 | 95 KB |
| 町家・木架 | `buildings/machiya-s3-Claude.glb` | details, ground, fine, base | — | 9,168 | 122 KB |
| 町家・屋頂與牆面 | `buildings/machiya-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 18,860 | 223 KB |
| 町家・1 級 | `buildings/machiya-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, roof, roof_trim, roof_eaves, roof_gable, noren_m, noren_cat, leaf | — | 34,420 | 375 KB |
| 町家・2 級 | `buildings/machiya-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, roof, roof_trim, roof_eaves, roof_gable, noren_m, noren_cat, leaf, light_a | — | 57,768 | 637 KB |
| 町家・3 級 | `buildings/machiya-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, eave, eave_trim, eave_eaves, eave_gable, walls2, frame2, fine2, window_6, window_7, window_8, roof, roof_trim, roof_eaves, roof_gable, noren_m, noren_cat, leaf, light_a | — | 75,290 | 817 KB |
| 町家・4 級 | `buildings/machiya-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, eave, eave_trim, eave_eaves, eave_gable, walls2, frame2, fine2, window_6, window_7, window_8, roof, roof_trim, roof_eaves, roof_gable, noren_m, noren_cat, leaf, light_a, noren_fm, noren_bell0 | — | 86,230 | 944 KB |
| 町家・5 級 | `buildings/machiya-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, eave, eave_trim, eave_eaves, eave_gable, walls2, frame2, fine2, window_6, window_7, window_8, roof, roof_trim, roof_eaves, roof_gable, noren_m, noren_cat, leaf, light_a, noren_fm, noren_bell0, light_mg, arm, walls3, frame3, fine3, window_9, window_10, loft, loft_trim, loft_eaves, loft_gable, light_sl | — | 110,650 | 1211 KB |
| 鯛魚燒店・整地 | `buildings/taiyaki-s1-Claude.glb` | details, ground, fine | — | 4,530 | 67 KB |
| 鯛魚燒店・地基 | `buildings/taiyaki-s2-Claude.glb` | details, ground, fine, base | — | 6,924 | 88 KB |
| 鯛魚燒店・木架 | `buildings/taiyaki-s3-Claude.glb` | details, ground, fine, base | — | 8,344 | 114 KB |
| 鯛魚燒店・屋頂與牆面 | `buildings/taiyaki-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 16,768 | 203 KB |
| 鯛魚燒店・1 級 | `buildings/taiyaki-l1-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_t, smoke_a | — | 38,546 | 423 KB |
| 鯛魚燒店・2 級 | `buildings/taiyaki-l2-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_t, smoke_a, sign_fish, awning, light_a | — | 47,622 | 531 KB |
| 鯛魚燒店・3 級 | `buildings/taiyaki-l3-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_t, smoke_a, sign_fish, awning, light_a, light_b | — | 57,038 | 647 KB |
| 鯛魚燒店・4 級 | `buildings/taiyaki-l4-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_t, smoke_a, sign_fish, awning, light_a, light_b, noren_fa, noren_fb, leaf | — | 66,914 | 777 KB |
| 鯛魚燒店・5 級 | `buildings/taiyaki-l5-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_t, smoke_a, sign_fish, awning, light_a, light_b, noren_fa, noren_fb, leaf, light_tg, arm | — | 81,636 | 928 KB |
| 魚攤・整地 | `buildings/fishstall-s1-Claude.glb` | details, ground, fine | — | 4,530 | 67 KB |
| 魚攤・地基 | `buildings/fishstall-s2-Claude.glb` | details, ground, fine, base | — | 6,792 | 86 KB |
| 魚攤・木架 | `buildings/fishstall-s3-Claude.glb` | details, ground, fine, base | — | 8,124 | 112 KB |
| 魚攤・屋頂與牆面 | `buildings/fishstall-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 15,824 | 190 KB |
| 魚攤・1 級 | `buildings/fishstall-l1-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, roof, roof_trim, roof_eaves, roof_gable, awning, sign, noren_f | — | 36,492 | 415 KB |
| 魚攤・2 級 | `buildings/fishstall-l2-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, roof, roof_trim, roof_eaves, roof_gable, awning, sign, noren_f, light_a | — | 44,642 | 491 KB |
| 魚攤・3 級 | `buildings/fishstall-l3-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, roof, roof_trim, roof_eaves, roof_gable, awning, sign, noren_f, light_a, sign_fish, light_b | — | 53,458 | 604 KB |
| 魚攤・4 級 | `buildings/fishstall-l4-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, roof, roof_trim, roof_eaves, roof_gable, awning, sign, noren_f, light_a, sign_fish, light_b, noren_fa, noren_fb, water | — | 58,858 | 692 KB |
| 魚攤・5 級 | `buildings/fishstall-l5-Claude.glb` | details, base, walls, frame, fine, inside, light_in, window_0, window_1, roof, roof_trim, roof_eaves, roof_gable, awning, sign, noren_f, light_a, sign_fish, light_b, noren_fa, noren_fb, water, light_fg, arm | — | 72,960 | 846 KB |
| 舊書店・整地 | `buildings/bookshop-s1-Claude.glb` | details, ground, fine | — | 5,090 | 73 KB |
| 舊書店・地基 | `buildings/bookshop-s2-Claude.glb` | details, ground, fine, base | — | 7,836 | 94 KB |
| 舊書店・木架 | `buildings/bookshop-s3-Claude.glb` | details, ground, fine, base | — | 9,124 | 121 KB |
| 舊書店・屋頂與牆面 | `buildings/bookshop-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 18,972 | 225 KB |
| 舊書店・1 級 | `buildings/bookshop-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, roof, roof_trim, roof_eaves, roof_gable, sign, noren_cat | — | 34,798 | 399 KB |
| 舊書店・2 級 | `buildings/bookshop-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, roof, roof_trim, roof_eaves, roof_gable, sign, noren_cat, awning, light_g, leaf, light_a | — | 42,254 | 467 KB |
| 舊書店・3 級 | `buildings/bookshop-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, walls2, frame2, fine2, window_5, window_6, window_7, window_8, eave, eave_trim, eave_eaves, eave_gable, roof, roof_trim, roof_eaves, sign, noren_cat, awning, light_g, leaf, light_a | — | 66,838 | 736 KB |
| 舊書店・4 級 | `buildings/bookshop-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, walls2, frame2, fine2, window_5, window_6, window_7, window_8, eave, eave_trim, eave_eaves, eave_gable, roof, roof_trim, roof_eaves, sign, noren_cat, awning, light_g, leaf, light_a, sign_book | — | 70,128 | 762 KB |
| 舊書店・5 級 | `buildings/bookshop-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, walls2, frame2, fine2, window_5, window_6, window_7, window_8, eave, eave_trim, eave_eaves, eave_gable, roof, roof_trim, roof_eaves, sign, noren_cat, awning, light_g, leaf, light_a, sign_book, walls3, frame3, fine3, window_9, window_10, window_11, window_12, tower, tower_trim, tower_eaves, light_bg | — | 93,572 | 1019 KB |
| 錢湯・整地 | `buildings/sento-s1-Claude.glb` | details, ground, fine | — | 8,010 | 100 KB |
| 錢湯・地基 | `buildings/sento-s2-Claude.glb` | details, ground, fine, base | — | 11,152 | 127 KB |
| 錢湯・木架 | `buildings/sento-s3-Claude.glb` | details, ground, fine, base | — | 12,864 | 169 KB |
| 錢湯・屋頂與牆面 | `buildings/sento-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 31,968 | 382 KB |
| 錢湯・1 級 | `buildings/sento-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, window_6, window_7, window_8, roof, roof_trim, roof_eaves, roof_gable, karahafu, noren_s, water | — | 72,846 | 774 KB |
| 錢湯・2 級 | `buildings/sento-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, window_6, window_7, window_8, roof, roof_trim, roof_eaves, roof_gable, karahafu, noren_s, water, light_a, light_b, leaf, light_sl | — | 99,190 | 1090 KB |
| 錢湯・3 級 | `buildings/sento-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, window_6, window_7, window_8, roof, roof_trim, roof_eaves, roof_gable, karahafu, noren_s, water, light_a, light_b, leaf, light_sl, leaf2, pav, pav_trim, pav_eaves | — | 121,778 | 1354 KB |
| 錢湯・4 級 | `buildings/sento-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, window_6, window_7, window_8, roof, roof_trim, roof_eaves, roof_gable, karahafu, noren_s, water, light_a, light_b, leaf, light_sl, leaf2, pav, pav_trim, pav_eaves, noren_fa, light_pl, arm, sign | — | 133,022 | 1517 KB |
| 錢湯・5 級 | `buildings/sento-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, window_5, window_6, window_7, window_8, roof, roof_trim, roof_eaves, roof_gable, karahafu, noren_s, water, light_a, light_b, leaf, light_sl, leaf2, pav, pav_trim, pav_eaves, noren_fa, light_pl, arm, sign, walls2, frame2, fine2, window_9, window_10, window_11, top, top_trim, top_eaves, top_gable, light_sg | — | 166,792 | 1896 KB |
| 茶屋・整地 | `buildings/teahouse-s1-Claude.glb` | details, ground, fine | — | 5,990 | 87 KB |
| 茶屋・地基 | `buildings/teahouse-s2-Claude.glb` | details, ground, fine, base | — | 8,604 | 100 KB |
| 茶屋・木架 | `buildings/teahouse-s3-Claude.glb` | details, ground, fine, base | — | 10,072 | 115 KB |
| 茶屋・屋頂與牆面 | `buildings/teahouse-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 23,872 | 288 KB |
| 茶屋・1 級 | `buildings/teahouse-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, roof, roof_trim, roof_eaves, roof_gable, noren_t, leaf | — | 62,454 | 862 KB |
| 茶屋・2 級 | `buildings/teahouse-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, roof, roof_trim, roof_eaves, roof_gable, noren_t, leaf, light_a, light_sl | — | 72,142 | 814 KB |
| 茶屋・3 級 | `buildings/teahouse-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, roof, roof_trim, roof_eaves, roof_gable, noren_t, leaf, light_a, light_sl, noren_bell0, noren_bell1, noren_bell2, water | — | 77,848 | 880 KB |
| 茶屋・4 級 | `buildings/teahouse-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, roof, roof_trim, roof_eaves, roof_gable, noren_t, leaf, light_a, light_sl, noren_bell0, noren_bell1, noren_bell2, water, noren_fa, noren_fb, light_an | — | 84,488 | 971 KB |
| 茶屋・5 級 | `buildings/teahouse-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, window_4, roof, roof_trim, roof_eaves, roof_gable, noren_t, leaf, light_a, light_sl, noren_bell0, noren_bell1, noren_bell2, water, noren_fa, noren_fb, light_an, walls2, frame2, fine2, window_5, window_6, top, top_trim, top_eaves, light_tg | — | 130,494 | 1501 KB |
| 貓神神社・整地 | `buildings/shrine-s1-Claude.glb` | details, ground, fine | — | 6,830 | 88 KB |
| 貓神神社・地基 | `buildings/shrine-s2-Claude.glb` | details, ground, fine, base | — | 9,576 | 108 KB |
| 貓神神社・木架 | `buildings/shrine-s3-Claude.glb` | details, ground, fine, base | — | 11,052 | 125 KB |
| 貓神神社・屋頂與牆面 | `buildings/shrine-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 25,612 | 307 KB |
| 貓神神社・1 級 | `buildings/shrine-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, kohai, kohai_trim, kohai_eaves, kohai_gable, noren_bell | — | 64,550 | 673 KB |
| 貓神神社・2 級 | `buildings/shrine-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, kohai, kohai_trim, kohai_eaves, kohai_gable, noren_bell, light_a, leaf, light_b | — | 70,858 | 762 KB |
| 貓神神社・3 級 | `buildings/shrine-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, kohai, kohai_trim, kohai_eaves, kohai_gable, noren_bell, light_a, leaf, light_b | — | 77,636 | 852 KB |
| 貓神神社・4 級 | `buildings/shrine-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, kohai, kohai_trim, kohai_eaves, kohai_gable, noren_bell, light_a, leaf, light_b, noren_fa, noren_fb, water | — | 85,524 | 976 KB |
| 貓神神社・5 級 | `buildings/shrine-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, roof, roof_trim, roof_eaves, roof_gable, kohai, kohai_trim, kohai_eaves, kohai_gable, noren_bell, light_a, leaf, light_b, noren_fa, noren_fb, water, light_sg, arm | — | 134,138 | 1525 KB |
| 飛船碼頭・整地 | `buildings/pier-s1-Claude.glb` | details, ground, fine | — | 6,890 | 89 KB |
| 飛船碼頭・地基 | `buildings/pier-s2-Claude.glb` | details, ground, fine, base | — | 9,240 | 106 KB |
| 飛船碼頭・木架 | `buildings/pier-s3-Claude.glb` | details, ground, fine, base | — | 10,572 | 120 KB |
| 飛船碼頭・屋頂與牆面 | `buildings/pier-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 18,712 | 217 KB |
| 飛船碼頭・1 級 | `buildings/pier-l1-Claude.glb` | details, walls, frame, fine, inside, light_in, window_0, window_1, window_2, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_wind, noren_cat | — | 36,774 | 384 KB |
| 飛船碼頭・2 級 | `buildings/pier-l2-Claude.glb` | details, walls, frame, fine, inside, light_in, window_0, window_1, window_2, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_wind, noren_cat, light_a | — | 43,662 | 471 KB |
| 飛船碼頭・3 級 | `buildings/pier-l3-Claude.glb` | details, walls, frame, fine, inside, light_in, window_0, window_1, window_2, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_wind, noren_cat, light_a, noren_fa | — | 52,338 | 581 KB |
| 飛船碼頭・4 級 | `buildings/pier-l4-Claude.glb` | details, walls, frame, fine, inside, light_in, window_0, window_1, window_2, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_wind, noren_cat, light_a, noren_fa, walls2, frame2, fine2, window_3, window_4, window_5, window_6, top, top_trim, top_eaves, light_b | — | 70,912 | 801 KB |
| 飛船碼頭・5 級 | `buildings/pier-l5-Claude.glb` | details, walls, frame, fine, inside, light_in, window_0, window_1, window_2, door, roof, roof_trim, roof_eaves, roof_gable, sign, noren_wind, noren_cat, light_a, noren_fa, walls2, frame2, fine2, window_3, window_4, window_5, window_6, top, top_trim, top_eaves, light_b, light_pg, light_clock, arm | — | 86,194 | 958 KB |
| 燈塔・整地 | `buildings/lighthouse-s1-Claude.glb` | details, ground, fine | — | 4,530 | 75 KB |
| 燈塔・地基 | `buildings/lighthouse-s2-Claude.glb` | details, ground, fine, base | — | 6,704 | 90 KB |
| 燈塔・木架 | `buildings/lighthouse-s3-Claude.glb` | details, ground, fine, base | — | 9,028 | 129 KB |
| 燈塔・屋頂與牆面 | `buildings/lighthouse-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 17,740 | 270 KB |
| 燈塔・1 級 | `buildings/lighthouse-l1-Claude.glb` | details, base, door, inside, window_l0, window_l1, window_l2, window_l3, light_beacon, glass | — | 9,566 | 127 KB |
| 燈塔・2 級 | `buildings/lighthouse-l2-Claude.glb` | details, base, door, inside, window_l0, window_l1, window_l2, window_l3, light_beacon, glass, leaf, fine, light_g | — | 16,154 | 218 KB |
| 燈塔・3 級 | `buildings/lighthouse-l3-Claude.glb` | details, base, door, inside, window_l0, window_l1, window_l2, window_l3, light_beacon, glass, leaf, fine, light_g, walls, frame, window_0, shed, shed_trim, shed_eaves, shed_gable | — | 27,686 | 373 KB |
| 燈塔・4 級 | `buildings/lighthouse-l4-Claude.glb` | details, base, door, inside, window_l0, window_l1, window_l2, window_l3, light_beacon, glass, leaf, fine, light_g, walls, frame, window_0, shed, shed_trim, shed_eaves, shed_gable, light_lg | — | 34,216 | 450 KB |
| 燈塔・5 級 | `buildings/lighthouse-l5-Claude.glb` | details, base, door, inside, window_l0, window_l1, window_l2, window_l3, light_beacon, glass, leaf, fine, light_g, walls, frame, window_0, shed, shed_trim, shed_eaves, shed_gable, light_lg, light_ring, light_cap | — | 51,648 | 686 KB |
| 貓咪旅館・整地 | `buildings/hotel-s1-Claude.glb` | details, ground, fine | — | 5,990 | 80 KB |
| 貓咪旅館・地基 | `buildings/hotel-s2-Claude.glb` | details, ground, fine, base | — | 8,780 | 109 KB |
| 貓咪旅館・木架 | `buildings/hotel-s3-Claude.glb` | details, ground, fine, base | — | 11,248 | 125 KB |
| 貓咪旅館・屋頂與牆面 | `buildings/hotel-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 27,028 | 321 KB |
| 貓咪旅館・1 級 | `buildings/hotel-l1-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, window_7, window_8, eave, eave_trim, eave_eaves, eave_gable, walls2, frame2, fine2, window_9, window_10, window_11, window_12, window_13, window_14, roof, roof_trim, roof_eaves, roof_gable, sign, noren_h, noren_cat | — | 70,894 | 748 KB |
| 貓咪旅館・2 級 | `buildings/hotel-l2-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, window_7, window_8, eave, eave_trim, eave_eaves, eave_gable, walls2, frame2, fine2, window_9, window_10, window_11, window_12, window_13, window_14, roof, roof_trim, roof_eaves, roof_gable, sign, noren_h, noren_cat, light_a, light_b, leaf | — | 81,680 | 880 KB |
| 貓咪旅館・3 級 | `buildings/hotel-l3-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, window_7, window_8, eave, eave_trim, eave_eaves, eave_gable, walls2, frame2, fine2, window_9, window_10, window_11, window_12, window_13, window_14, walls3, frame3, fine3, window_15, window_16, window_17, window_18, eave2, eave2_trim, eave2_eaves, eave2_gable, roof, roof_trim, roof_eaves, roof_gable, sign, noren_h, noren_cat, light_a, light_b, leaf | — | 91,136 | 970 KB |
| 貓咪旅館・4 級 | `buildings/hotel-l4-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, window_7, window_8, eave, eave_trim, eave_eaves, eave_gable, walls2, frame2, fine2, window_9, window_10, window_11, window_12, window_13, window_14, walls3, frame3, fine3, window_15, window_16, window_17, window_18, eave2, eave2_trim, eave2_eaves, eave2_gable, roof, roof_trim, roof_eaves, roof_gable, sign, noren_h, noren_cat, light_a, light_b, leaf, light_p, noren_fa | — | 98,408 | 1069 KB |
| 貓咪旅館・5 級 | `buildings/hotel-l5-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, window_6, window_7, window_8, eave, eave_trim, eave_eaves, eave_gable, walls2, frame2, fine2, window_9, window_10, window_11, window_12, window_13, window_14, walls3, frame3, fine3, window_15, window_16, window_17, window_18, eave2, eave2_trim, eave2_eaves, eave2_gable, roof, roof_trim, roof_eaves, roof_gable, sign, noren_h, noren_cat, light_a, light_b, leaf, light_p, noren_fa, light_hg, arm | — | 113,166 | 1229 KB |
| 竹林草庵・整地 | `buildings/bamboohut-s1-Claude.glb` | details, ground, fine | — | 4,530 | 67 KB |
| 竹林草庵・地基 | `buildings/bamboohut-s2-Claude.glb` | details, ground, fine, base | — | 6,836 | 87 KB |
| 竹林草庵・木架 | `buildings/bamboohut-s3-Claude.glb` | details, ground, fine, base | — | 8,300 | 113 KB |
| 竹林草庵・屋頂與牆面 | `buildings/bamboohut-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 20,120 | 254 KB |
| 竹林草庵・1 級 | `buildings/bamboohut-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, noren_b, leaf | — | 40,422 | 559 KB |
| 竹林草庵・2 級 | `buildings/bamboohut-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, noren_b, leaf, light_a | — | 43,636 | 601 KB |
| 竹林草庵・3 級 | `buildings/bamboohut-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, noren_b, leaf, light_a, water, light_sl | — | 46,778 | 639 KB |
| 竹林草庵・4 級 | `buildings/bamboohut-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, noren_b, leaf, light_a, water, light_sl, noren_fa | — | 51,780 | 702 KB |
| 竹林草庵・5 級 | `buildings/bamboohut-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, noren_b, leaf, light_a, water, light_sl, noren_fa, light_bg, arm | — | 63,422 | 838 KB |
| 水車小屋・整地 | `buildings/watermill-s1-Claude.glb` | details, ground, fine | — | 5,150 | 75 KB |
| 水車小屋・地基 | `buildings/watermill-s2-Claude.glb` | details, ground, fine, base | — | 7,632 | 95 KB |
| 水車小屋・木架 | `buildings/watermill-s3-Claude.glb` | details, ground, fine, base | — | 9,032 | 122 KB |
| 水車小屋・屋頂與牆面 | `buildings/watermill-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 18,080 | 216 KB |
| 水車小屋・1 級 | `buildings/watermill-l1-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, roof_gable, wheel, water, noren_w | — | 29,166 | 337 KB |
| 水車小屋・2 級 | `buildings/watermill-l2-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, roof_gable, wheel, water, noren_w, light_a | — | 36,994 | 414 KB |
| 水車小屋・3 級 | `buildings/watermill-l3-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, roof_gable, wheel, water, noren_w, light_a, leaf | — | 66,686 | 717 KB |
| 水車小屋・4 級 | `buildings/watermill-l4-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, roof_gable, wheel, water, noren_w, light_a, leaf, sign, noren_fa | — | 71,540 | 786 KB |
| 水車小屋・5 級 | `buildings/watermill-l5-Claude.glb` | details, base, walls, frame, fine, window_0, door, inside, window_1, window_2, window_3, roof, roof_trim, roof_eaves, roof_gable, wheel, water, noren_w, light_a, leaf, sign, noren_fa, light_wg, arm | — | 84,084 | 921 KB |
| 山谷溫泉旅館・整地 | `buildings/ryokan-s1-Claude.glb` | details, ground, fine | — | 6,890 | 89 KB |
| 山谷溫泉旅館・地基 | `buildings/ryokan-s2-Claude.glb` | details, ground, fine, base | — | 10,076 | 112 KB |
| 山谷溫泉旅館・木架 | `buildings/ryokan-s3-Claude.glb` | details, ground, fine, base | — | 12,704 | 140 KB |
| 山谷溫泉旅館・屋頂與牆面 | `buildings/ryokan-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 30,880 | 363 KB |
| 山谷溫泉旅館・1 級 | `buildings/ryokan-l1-Claude.glb` | details, base, walls0, frame0, fine0, window_0, window_1, door0, inside, window_2, window_3, window_4, window_5, window_6, window_7, r0, r0_trim, r0_eaves, walls1, frame1, fine1, window_8, window_9, window_10, window_11, window_12, window_13, window_14, window_15, window_16, r1, r1_trim, r1_eaves, r1_gable, light_f1a, light_f1b, porch, porch_trim, porch_eaves, porch_gable, noren_r, frame, light_a, light_b, water, leaf | — | 135,944 | 1472 KB |
| 山谷溫泉旅館・2 級 | `buildings/ryokan-l2-Claude.glb` | details, base, walls0, frame0, fine0, window_0, window_1, door0, inside, window_2, window_3, window_4, window_5, window_6, window_7, r0, r0_trim, r0_eaves, walls1, frame1, fine1, window_8, window_9, window_10, window_11, window_12, window_13, window_14, window_15, window_16, r1, r1_trim, r1_eaves, light_f1a, light_f1b, walls2, frame2, fine2, window_17, window_18, window_19, window_20, window_21, window_22, window_23, window_24, r2, r2_trim, r2_eaves, r2_gable, light_f2a, light_f2b, porch, porch_trim, porch_eaves, porch_gable, noren_r, frame, light_a, light_b, water, leaf, light_sl | — | 168,208 | 1791 KB |
| 山谷溫泉旅館・3 級 | `buildings/ryokan-l3-Claude.glb` | details, base, walls0, frame0, fine0, window_0, window_1, door0, inside, window_2, window_3, window_4, window_5, window_6, window_7, r0, r0_trim, r0_eaves, walls1, frame1, fine1, window_8, window_9, window_10, window_11, window_12, window_13, window_14, window_15, window_16, r1, r1_trim, r1_eaves, light_f1a, light_f1b, walls2, frame2, fine2, window_17, window_18, window_19, window_20, window_21, window_22, window_23, window_24, r2, r2_trim, r2_eaves, r2_gable, light_f2a, light_f2b, porch, porch_trim, porch_eaves, porch_gable, noren_r, frame, light_a, light_b, water, leaf, light_sl, noren_fa | — | 177,986 | 1886 KB |
| 山谷溫泉旅館・4 級 | `buildings/ryokan-l4-Claude.glb` | details, base, walls0, frame0, fine0, window_0, window_1, door0, inside, window_2, window_3, window_4, window_5, window_6, window_7, r0, r0_trim, r0_eaves, walls1, frame1, fine1, window_8, window_9, window_10, window_11, window_12, window_13, window_14, window_15, window_16, r1, r1_trim, r1_eaves, light_f1a, light_f1b, walls2, frame2, fine2, window_17, window_18, window_19, window_20, window_21, window_22, window_23, window_24, r2, r2_trim, r2_eaves, light_f2a, light_f2b, walls3, frame3, fine3, window_25, window_26, window_27, window_28, window_29, window_30, window_31, r3, r3_trim, r3_eaves, r3_gable, light_f3a, light_f3b, porch, porch_trim, porch_eaves, porch_gable, noren_r, frame, light_a, light_b, water, leaf, light_sl, noren_fa | — | 203,670 | 2141 KB |
| 山谷溫泉旅館・5 級 | `buildings/ryokan-l5-Claude.glb` | details, base, walls0, frame0, fine0, window_0, window_1, door0, inside, window_2, window_3, window_4, window_5, window_6, window_7, r0, r0_trim, r0_eaves, walls1, frame1, fine1, window_8, window_9, window_10, window_11, window_12, window_13, window_14, window_15, window_16, r1, r1_trim, r1_eaves, light_f1a, light_f1b, walls2, frame2, fine2, window_17, window_18, window_19, window_20, window_21, window_22, window_23, window_24, r2, r2_trim, r2_eaves, light_f2a, light_f2b, walls3, frame3, fine3, window_25, window_26, window_27, window_28, window_29, window_30, window_31, r3, r3_trim, r3_eaves, r3_gable, light_f3a, light_f3b, porch, porch_trim, porch_eaves, porch_gable, noren_r, frame, light_a, light_b, water, leaf, light_sl, noren_fa, fine, light_rg, light_r2g, arm | — | 221,978 | 2345 KB |
| 夜市屋台・整地 | `buildings/yatai-s1-Claude.glb` | details, ground, fine | — | 4,530 | 59 KB |
| 夜市屋台・地基 | `buildings/yatai-s2-Claude.glb` | details, ground, fine, base | — | 6,748 | 86 KB |
| 夜市屋台・木架 | `buildings/yatai-s3-Claude.glb` | details, ground, fine, base | — | 8,156 | 113 KB |
| 夜市屋台・屋頂與牆面 | `buildings/yatai-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 14,604 | 177 KB |
| 夜市屋台・1 級 | `buildings/yatai-l1-Claude.glb` | details, roof, roof_trim, roof_eaves, roof_gable, noren_y, frame, water, light_a | — | 28,198 | 322 KB |
| 夜市屋台・2 級 | `buildings/yatai-l2-Claude.glb` | details, roof, roof_trim, roof_eaves, roof_gable, noren_y, frame, water, light_a, light_b | — | 33,586 | 393 KB |
| 夜市屋台・3 級 | `buildings/yatai-l3-Claude.glb` | details, roof, roof_trim, roof_eaves, roof_gable, noren_y, frame, water, light_a, light_b, fine | — | 38,206 | 453 KB |
| 夜市屋台・4 級 | `buildings/yatai-l4-Claude.glb` | details, roof, roof_trim, roof_eaves, roof_gable, noren_y, frame, water, light_a, light_b, fine, noren_fa, noren_fb | — | 47,120 | 580 KB |
| 夜市屋台・5 級 | `buildings/yatai-l5-Claude.glb` | details, roof, roof_trim, roof_eaves, roof_gable, noren_y, frame, water, light_a, light_b, fine, noren_fa, noren_fb, light_yg, arm, sign | — | 62,804 | 758 KB |
| 雪屋暖桌・整地 | `buildings/kamakura-s1-Claude.glb` | details, ground, fine | — | 4,530 | 75 KB |
| 雪屋暖桌・地基 | `buildings/kamakura-s2-Claude.glb` | details, ground, fine, base | — | 6,880 | 92 KB |
| 雪屋暖桌・木架 | `buildings/kamakura-s3-Claude.glb` | details, ground, fine, base | — | 7,964 | 115 KB |
| 雪屋暖桌・屋頂與牆面 | `buildings/kamakura-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 18,248 | 284 KB |
| 雪屋暖桌・1 級 | `buildings/kamakura-l1-Claude.glb` | details, light_in | — | 7,056 | 92 KB |
| 雪屋暖桌・2 級 | `buildings/kamakura-l2-Claude.glb` | details, light_in, light_a, fine | — | 9,614 | 131 KB |
| 雪屋暖桌・3 級 | `buildings/kamakura-l3-Claude.glb` | details, light_in, light_a, fine | — | 11,558 | 156 KB |
| 雪屋暖桌・4 級 | `buildings/kamakura-l4-Claude.glb` | details, light_in, light_a, fine, noren_fa, light_co | — | 14,256 | 212 KB |
| 雪屋暖桌・5 級 | `buildings/kamakura-l5-Claude.glb` | details, light_in, light_a, fine, noren_fa, light_co, light_kg, light_ic1, light_ic0 | — | 22,634 | 319 KB |
| 玻璃花房・整地 | `buildings/flowershop-s1-Claude.glb` | details, ground, fine | — | 5,090 | 64 KB |
| 玻璃花房・地基 | `buildings/flowershop-s2-Claude.glb` | details, ground, fine, base | — | 7,660 | 95 KB |
| 玻璃花房・木架 | `buildings/flowershop-s3-Claude.glb` | details, ground, fine, base | — | 9,168 | 122 KB |
| 玻璃花房・屋頂與牆面 | `buildings/flowershop-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 18,888 | 263 KB |
| 玻璃花房・1 級 | `buildings/flowershop-l1-Claude.glb` | details, glass, base, door, leaf, fine, sign, light_in | — | 52,718 | 595 KB |
| 玻璃花房・2 級 | `buildings/flowershop-l2-Claude.glb` | details, glass, base, door, leaf, fine, sign, light_in, awning | — | 63,088 | 706 KB |
| 玻璃花房・3 級 | `buildings/flowershop-l3-Claude.glb` | details, glass, base, door, leaf, fine, sign, light_in, awning | — | 72,180 | 809 KB |
| 玻璃花房・4 級 | `buildings/flowershop-l4-Claude.glb` | details, glass, base, door, leaf, fine, sign, light_in, awning, light_g | — | 75,764 | 839 KB |
| 玻璃花房・5 級 | `buildings/flowershop-l5-Claude.glb` | details, glass, base, door, leaf, fine, sign, light_in, awning, light_g, light_fg, arm | — | 90,268 | 994 KB |
| 星見台・整地 | `buildings/observatory-s1-Claude.glb` | details, ground, fine | — | 5,990 | 87 KB |
| 星見台・地基 | `buildings/observatory-s2-Claude.glb` | details, ground, fine, base | — | 8,692 | 108 KB |
| 星見台・木架 | `buildings/observatory-s3-Claude.glb` | details, ground, fine, base | — | 10,352 | 137 KB |
| 星見台・屋頂與牆面 | `buildings/observatory-s4-Claude.glb` | details, ground, fine, base, roof, roof_eaves, walls, frame, sheet_a | — | 25,804 | 381 KB |
| 星見台・1 級 | `buildings/observatory-l1-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, skirt, skirt_trim, skirt_eaves, window_d0, window_d1, window_d2, dome, light_slit, sign, noren_o | — | 47,928 | 589 KB |
| 星見台・2 級 | `buildings/observatory-l2-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, skirt, skirt_trim, skirt_eaves, window_d0, window_d1, window_d2, dome, light_slit, sign, noren_o, light_a, leaf | — | 53,684 | 666 KB |
| 星見台・3 級 | `buildings/observatory-l3-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, skirt, skirt_trim, skirt_eaves, window_d0, window_d1, window_d2, dome, light_slit, sign, noren_o, light_a, leaf, light_b, light_r | — | 55,504 | 687 KB |
| 星見台・4 級 | `buildings/observatory-l4-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, skirt, skirt_trim, skirt_eaves, window_d0, window_d1, window_d2, dome, light_slit, sign, noren_o, light_a, leaf, light_b, light_r, noren_fa | — | 58,430 | 732 KB |
| 星見台・5 級 | `buildings/observatory-l5-Claude.glb` | details, base, walls, frame, fine, window_0, window_1, door, inside, window_2, window_3, window_4, window_5, skirt, skirt_trim, skirt_eaves, window_d0, window_d1, window_d2, dome, light_slit, sign, noren_o, light_a, leaf, light_b, light_r, noren_fa, light_og, arm | — | 72,440 | 899 KB |

## 室內（192 個）

`room-` 是 18 棟房子的室內（地板、四面牆、門窗、天花板與院子分開，方便鏡頭轉到哪一側就收起哪一面）；`in-` 是家具與擺設。屋裡屋外的招牌、旗子、燈籠、菜單和標籤都是日文。

| 名稱 | 檔案 | 部件 | 動作 | 三角形 | 大小 |
| --- | --- | --- | --- | ---: | ---: |
| 小車站室內 | `rooms/room-station-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, curtain~S, walls~E, frame~E, board~E, glass~E, curtain~E, walls~W, frame~W, board~W, glass~W, curtain~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T | — | 72,736 | 554 KB |
| 町家室內 | `rooms/room-machiya-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, matx~F, matz~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, walls~E, frame~E, fine~E, board~E, pane~Ep, glass~E, walls~W, frame~W, fine~W, board~W, pane~Wp, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T, ceil2~T | — | 58,480 | 470 KB |
| 鯛魚燒店室內 | `rooms/room-taiyaki-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, walls~E, frame~E, fine~E, board~E, pane~Ep, walls~W, frame~W, fine~W, board~W, pane~Wp, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T, ceil2~T | — | 56,434 | 452 KB |
| 魚攤室內 | `rooms/room-fishstall-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, walls~E, frame~E, board~E, glass~E, curtain~E, walls~W, frame~W, board~W, glass~W, curtain~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T, ceil2~T | — | 56,136 | 444 KB |
| 舊書店室內 | `rooms/room-bookshop-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, curtain~S, walls~E, frame~E, fine~E, board~E, pane~Ep, walls~W, frame~W, board~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T, ceil2~T | — | 66,862 | 500 KB |
| 錢湯室內 | `rooms/room-sento-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, pane~Sp, walls~E, frame~E, board~E, glass~E, curtain~E, walls~W, frame~W, board~W, glass~W, curtain~W, frame~D, noren_d~D, rod~D, leaf~S, frame~T, ceil~T | — | 107,788 | 766 KB |
| 茶屋室內 | `rooms/room-teahouse-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, matx~F, matz~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, pane~Sp, walls~E, frame~E, fine~E, board~E, walls~W, frame~W, fine~W, board~W, pane~Wp, frame~D, noren_d~D, rod~D, leaf~S, frame~T, ceil~T | — | 59,502 | 469 KB |
| 貓神神社室內 | `rooms/room-shrine-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, walls~E, frame~E, fine~E, board~E, glass~E, walls~W, frame~W, fine~W, board~W, glass~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T | — | 80,246 | 586 KB |
| 稻荷神社室內 | `rooms/room-inari-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, walls~E, frame~E, fine~E, board~E, glass~E, walls~W, frame~W, fine~W, board~W, glass~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T | — | 86,400 | 625 KB |
| 緣結神社室內 | `rooms/room-enmusubi-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, pane~Sp, walls~E, frame~E, fine~E, board~E, walls~W, frame~W, fine~W, board~W, frame~D, noren_d~D, rod~D, leaf~S, frame~T, ceil~T | — | 66,228 | 499 KB |
| 天滿宮室內 | `rooms/room-tenjin-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, matx~F, matz~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, walls~E, frame~E, fine~E, board~E, pane~Ep, walls~W, frame~W, fine~W, board~W, pane~Wp, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T | — | 73,906 | 549 KB |
| 水神社室內 | `rooms/room-suijin-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, walls~E, frame~E, board~E, walls~W, frame~W, board~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T | — | 68,432 | 520 KB |
| 飛船碼頭室內 | `rooms/room-pier-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, rock~F, walls~N, frame~N, board~N, glass~N, curtain~N, walls~S, frame~S, fine~S, board~S, glass~S, curtain~S, walls~E, frame~E, board~E, glass~E, curtain~E, walls~W, frame~W, board~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T, ceil2~T | — | 72,616 | 571 KB |
| 燈塔室內 | `rooms/room-lighthouse-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, rock~F, walls~R0, frame~R0, board~R0, walls~R1, frame~R1, board~R1, walls~R2, frame~R2, board~R2, walls~R3, frame~R3, board~R3, glass~R3, walls~R4, frame~R4, board~R4, walls~R5, frame~R5, board~R5, walls~R6, frame~R6, board~R6, glass~R6, walls~R7, frame~R7, board~R7, walls~R8, frame~R8, board~R8, walls~R9, frame~R9, board~R9, glass~R9, walls~R10, frame~R10, board~R10, walls~R11, frame~R11, board~R11, frame~T, ceil~T, frame~D, noren_d~D, rod~D | — | 70,442 | 608 KB |
| 貓咪旅館室內 | `rooms/room-hotel-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, curtain~S, walls~E, frame~E, board~E, glass~E, curtain~E, walls~W, frame~W, board~W, glass~W, curtain~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T | — | 71,562 | 547 KB |
| 竹林草庵室內 | `rooms/room-bamboohut-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, matx~F, matz~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, glass~S, walls~E, frame~E, fine~E, board~E, walls~W, frame~W, fine~W, board~W, pane~Wp, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T | — | 50,506 | 402 KB |
| 水車小屋室內 | `rooms/room-watermill-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, rock~F, walls~N, frame~N, fine~N, board~N, pane~Np, walls~S, frame~S, fine~S, board~S, glass~S, walls~E, frame~E, fine~E, board~E, pane~Ep, walls~W, frame~W, board~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T, ceil2~T | — | 63,332 | 484 KB |
| 山谷溫泉旅館室內 | `rooms/room-ryokan-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, matx~F, matz~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, pane~Sp, walls~E, frame~E, fine~E, board~E, pane~Ep, walls~W, frame~W, fine~W, board~W, pane~Wp, frame~D, noren_d~D, rod~D, leaf~S, frame~T, ceil~T | — | 83,658 | 600 KB |
| 夜市屋台室內 | `rooms/room-yatai-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, walls~S, frame~S, fine~S, board~S, walls~E, frame~E, board~E, walls~W, frame~W, board~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, ceil~T | — | 67,854 | 544 KB |
| 雪屋暖桌室內 | `rooms/room-kamakura-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, floor~F, fine~F, matz~F, rock~F, walls~R0, shell~R0, walls~R1, shell~R1, walls~R2, shell~R2, walls~R3, shell~R3, walls~R4, shell~R4, walls~R5, shell~R5, walls~R6, shell~R6, walls~R7, shell~R7, walls~R8, shell~R8, walls~R9, shell~R9, walls~R10, shell~R10, walls~R11, shell~R11, frame~D, noren_d~D, rod~D | — | 48,670 | 490 KB |
| 玻璃花房室內 | `rooms/room-flowershop-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, rock~F, walls~N, frame~N, board~N, glass~N, walls~S, frame~S, fine~S, board~S, glass~S, walls~E, frame~E, board~E, glass~E, walls~W, frame~W, board~W, glass~W, frame~D, noren_d~D, rod~D, leaf~S, pane~Sp, frame~T, glass~T | — | 69,578 | 529 KB |
| 星見台室內 | `rooms/room-observatory-Claude.glb` | ground~F, turf~F, cliff~F, roots~F, vine~F, floor~F, fine~F, rock~F, walls~R0, frame~R0, fine~R0, board~R0, light~R0, walls~R1, frame~R1, board~R1, light~R1, walls~R2, frame~R2, fine~R2, board~R2, light~R2, walls~R3, frame~R3, board~R3, glass~R3, light~R3, walls~R4, frame~R4, fine~R4, board~R4, light~R4, walls~R5, frame~R5, board~R5, walls~R6, frame~R6, fine~R6, board~R6, light~R6, walls~R7, frame~R7, board~R7, light~R7, walls~R8, frame~R8, fine~R8, board~R8, light~R8, walls~R9, frame~R9, board~R9, glass~R9, light~R9, walls~R10, frame~R10, fine~R10, board~R10, light~R10, walls~R11, frame~R11, board~R11, light~R11, frame~D, noren_d~D, rod~D | — | 79,310 | 724 KB |
| 座墊 | `rooms/in-zabuton-Claude.glb` | details, fine | — | 332 | 6 KB |
| 行燈 | `rooms/in-andon-Claude.glb` | details, light_a, fine | — | 396 | 7 KB |
| 圓茶几 | `rooms/in-chabudai-Claude.glb` | details | — | 3,852 | 27 KB |
| 木凳 | `rooms/in-stool-Claude.glb` | details | — | 840 | 7 KB |
| 桐木櫃 | `rooms/in-tansu-Claude.glb` | details, fine, gold | — | 7,036 | 57 KB |
| 掛軸 | `rooms/in-scroll-Claude.glb` | details | — | 2,644 | 32 KB |
| 插花 | `rooms/in-ikebana-Claude.glb` | details, water, leaf, fine | — | 7,832 | 69 KB |
| 床之間 | `rooms/in-tokonoma-Claude.glb` | details, leaf, light_a | — | 8,950 | 84 KB |
| 屏風 | `rooms/in-byobu-Claude.glb` | details | — | 5,136 | 36 KB |
| 盆栽 | `rooms/in-plant-Claude.glb` | details, leaf, fine | — | 3,644 | 40 KB |
| 傘桶 | `rooms/in-umbrella-Claude.glb` | details | — | 2,254 | 18 KB |
| 鞋櫃 | `rooms/in-getabako-Claude.glb` | details | — | 6,184 | 48 KB |
| 貓窩 | `rooms/in-cat-bed-Claude.glb` | details, fine | — | 2,800 | 20 KB |
| 地毯 | `rooms/in-rug-Claude.glb` | details, fine | — | 3,960 | 26 KB |
| 圓地毯 | `rooms/in-rug-round-Claude.glb` | details, fine | — | 4,492 | 27 KB |
| 紙燈籠 | `rooms/in-chochin-Claude.glb` | light_a, details | — | 2,178 | 25 KB |
| 木格吊燈 | `rooms/in-pendant-Claude.glb` | details, light_a, fine | — | 1,358 | 12 KB |
| 被子 | `rooms/in-quilt-Claude.glb` | details | — | 3,840 | 27 KB |
| 被窩 | `rooms/in-futon-Claude.glb` | details | — | 4,780 | 39 KB |
| 柱鐘 | `rooms/in-clock-Claude.glb` | details, gold, fine | — | 1,944 | 15 KB |
| 吊架 | `rooms/in-shelf-Claude.glb` | details, leaf | — | 5,220 | 38 KB |
| 書堆 | `rooms/in-books-Claude.glb` | details | — | 1,936 | 14 KB |
| 售票口 | `rooms/in-ticket-counter-Claude.glb` | details, gold | — | 6,390 | 83 KB |
| 車票架 | `rooms/in-ticket-rack-Claude.glb` | details, fine | — | 8,264 | 49 KB |
| 時刻表 | `rooms/in-timetable-Claude.glb` | details, fine, gold, light_a | — | 29,236 | 435 KB |
| 候車椅 | `rooms/in-station-bench-Claude.glb` | details | — | 1,292 | 10 KB |
| 達摩暖爐 | `rooms/in-stove-Claude.glb` | details, light_fire, fine, gold | — | 3,812 | 30 KB |
| 行李 | `rooms/in-luggage-Claude.glb` | details, fine | — | 2,628 | 27 KB |
| 剪票口 | `rooms/in-gate-Claude.glb` | details | — | 780 | 7 KB |
| 旅行海報 | `rooms/in-poster-Claude.glb` | details | — | 10,460 | 116 KB |
| 紅色電話 | `rooms/in-phone-Claude.glb` | details, fine | — | 3,632 | 29 KB |
| 地爐 | `rooms/in-irori-Claude.glb` | details, light_fire | — | 4,558 | 37 KB |
| 自在鉤 | `rooms/in-hook-Claude.glb` | details, fine | — | 2,464 | 18 KB |
| 爐灶 | `rooms/in-kamado-Claude.glb` | details, light_fire | — | 5,328 | 38 KB |
| 流理台 | `rooms/in-sink-Claude.glb` | details, water, leaf | — | 3,260 | 24 KB |
| 衣桁與和服 | `rooms/in-kimono-Claude.glb` | details | — | 6,118 | 48 KB |
| 手鞠球 | `rooms/in-temari-Claude.glb` | details, fine | — | 4,060 | 25 KB |
| 木屐 | `rooms/in-geta-Claude.glb` | details | — | 584 | 6 KB |
| 鯛魚燒台 | `rooms/in-taiyaki-counter-Claude.glb` | details, light_fire, glass, fine | — | 15,264 | 120 KB |
| 備料台 | `rooms/in-dough-table-Claude.glb` | details, fine | — | 5,684 | 41 KB |
| 煮紅豆的爐 | `rooms/in-bean-stove-Claude.glb` | details, light_fire | — | 2,840 | 24 KB |
| 麵粉袋 | `rooms/in-flour-Claude.glb` | details | — | 6,044 | 73 KB |
| 小方桌 | `rooms/in-eat-table-Claude.glb` | details, fine | — | 2,154 | 18 KB |
| 菜單木牌 | `rooms/in-menu-Claude.glb` | details, fine | — | 7,148 | 101 KB |
| 茶罐架 | `rooms/in-tin-shelf-Claude.glb` | details | — | 18,384 | 184 KB |
| 冰鎮魚台 | `rooms/in-ice-display-Claude.glb` | details, leaf | — | 16,882 | 166 KB |
| 高凳 | `rooms/in-high-stool-Claude.glb` | details | — | 888 | 7 KB |
| 大水槽 | `rooms/in-fish-tank-Claude.glb` | details, leaf, water, glass, fine, light_a | — | 5,116 | 47 KB |
| 處理台 | `rooms/in-cut-table-Claude.glb` | details | — | 3,306 | 23 KB |
| 魚乾架 | `rooms/in-dry-rack-Claude.glb` | details, fine | — | 5,812 | 49 KB |
| 漁網與浮球 | `rooms/in-net-Claude.glb` | fine, details, glass | — | 6,036 | 47 KB |
| 木桶 | `rooms/in-buckets-Claude.glb` | details, water | — | 4,244 | 29 KB |
| 魚箱 | `rooms/in-fish-crate-Claude.glb` | details | — | 7,560 | 84 KB |
| 書櫃 | `rooms/in-bookcase-Claude.glb` | details, gold | — | 11,560 | 67 KB |
| 平台書桌 | `rooms/in-book-island-Claude.glb` | details | — | 14,272 | 97 KB |
| 結帳桌 | `rooms/in-register-Claude.glb` | details, gold, light_a | — | 3,116 | 22 KB |
| 閱讀椅 | `rooms/in-armchair-Claude.glb` | details, fine | — | 1,392 | 11 KB |
| 立燈 | `rooms/in-floor-lamp-Claude.glb` | details, gold, light_a, fine | — | 1,828 | 18 KB |
| 書桌 | `rooms/in-study-desk-Claude.glb` | details, fine, light_desk | — | 2,224 | 19 KB |
| 地球儀 | `rooms/in-globe-Claude.glb` | details, gold, fine | — | 5,116 | 41 KB |
| 書梯 | `rooms/in-ladder-Claude.glb` | details | — | 616 | 6 KB |
| 番台 | `rooms/in-bandai-Claude.glb` | details | — | 2,696 | 31 KB |
| 置物櫃 | `rooms/in-lockers-Claude.glb` | details, fine | — | 7,996 | 75 KB |
| 脫衣籃架 | `rooms/in-baskets-Claude.glb` | details | — | 11,988 | 118 KB |
| 牛奶冰箱 | `rooms/in-milk-fridge-Claude.glb` | details, light_a, glass | — | 6,476 | 59 KB |
| 隔牆 | `rooms/in-sento-wall-Claude.glb` | details, glass, fine | — | 3,916 | 26 KB |
| 湯字暖簾 | `rooms/in-sento-noren-Claude.glb` | noren_y, frame | — | 2,804 | 34 KB |
| 大浴池 | `rooms/in-ofuro-Claude.glb` | details, fine, water | — | 10,028 | 62 KB |
| 檜木浴桶 | `rooms/in-hinoki-Claude.glb` | details, gold, water | — | 4,000 | 27 KB |
| 富士山壁畫 | `rooms/in-fuji-Claude.glb` | details, fine | — | 10,572 | 71 KB |
| 沖洗台 | `rooms/in-washer-Claude.glb` | details, fine, gold | — | 3,828 | 30 KB |
| 洗澡椅與木桶 | `rooms/in-wash-stool-Claude.glb` | details, water | — | 1,496 | 12 KB |
| 疊起的木桶 | `rooms/in-oke-Claude.glb` | details | — | 9,088 | 52 KB |
| 電風扇 | `rooms/in-fan-Claude.glb` | details, fine, noren_r | — | 2,964 | 26 KB |
| 長凳 | `rooms/in-long-bench-Claude.glb` | details | — | 572 | 5 KB |
| 風爐與茶釜 | `rooms/in-tea-hearth-Claude.glb` | details, light_fire, fine, gold | — | 2,564 | 24 KB |
| 茶桌 | `rooms/in-tea-table-Claude.glb` | details | — | 3,024 | 23 KB |
| 和菓子櫃 | `rooms/in-sweets-case-Claude.glb` | details, glass, fine, light_a | — | 11,028 | 105 KB |
| 茶具棚 | `rooms/in-tea-shelf-Claude.glb` | details, fine | — | 7,536 | 65 KB |
| 茶席座墊 | `rooms/in-tea-cushion-Claude.glb` | details, fine | — | 464 | 7 KB |
| 神壇 | `rooms/in-altar-Claude.glb` | details, gold, fine, light_in, leaf, light_c1, light_c-1 | — | 9,862 | 72 KB |
| 賽錢箱 | `rooms/in-saisen-Claude.glb` | details, gold | — | 3,416 | 46 KB |
| 太鼓 | `rooms/in-taiko-Claude.glb` | details, gold | — | 5,412 | 42 KB |
| 籤筒櫃 | `rooms/in-omikuji-Claude.glb` | details, gold, fine | — | 5,492 | 63 KB |
| 繪馬架 | `rooms/in-ema-Claude.glb` | details, fine, gold | — | 7,128 | 58 KB |
| 燭台 | `rooms/in-candle-Claude.glb` | details, gold, light_a | — | 716 | 9 KB |
| 狛貓 | `rooms/in-komaneko-Claude.glb` | details | — | 3,060 | 23 KB |
| 鈴緒 | `rooms/in-bell-rope-Claude.glb` | details, gold, noren_r | — | 4,844 | 37 KB |
| 供桌 | `rooms/in-offering-Claude.glb` | details | — | 2,714 | 20 KB |
| 稻荷神壇 | `rooms/in-altar-inari-Claude.glb` | details, gold, fine, light_in, light_c1, light_c-1 | — | 14,714 | 108 KB |
| 緣結神壇 | `rooms/in-altar-en-Claude.glb` | details, gold, fine, light_in, leaf, light_c1, light_c-1 | — | 11,210 | 82 KB |
| 天神神壇 | `rooms/in-altar-tenjin-Claude.glb` | details, gold, fine, light_in, leaf, light_c1, light_c-1 | — | 12,276 | 89 KB |
| 水神神壇 | `rooms/in-altar-suijin-Claude.glb` | details, gold, fine, light_in, leaf, light_c1, light_c-1, water | — | 13,254 | 99 KB |
| 銜鑰匙的白狐 | `rooms/in-kitsune-Claude.glb` | details | — | 3,234 | 26 KB |
| 銜寶珠的白狐 | `rooms/in-kitsune-b-Claude.glb` | details | — | 3,258 | 26 KB |
| 奉納鳥居架 | `rooms/in-torii-shelf-Claude.glb` | details | — | 17,996 | 88 KB |
| 試重石 | `rooms/in-omokaru-Claude.glb` | details, fine | — | 1,288 | 12 KB |
| 米俵 | `rooms/in-tawara-Claude.glb` | details | — | 6,752 | 52 KB |
| 愛心繪馬架 | `rooms/in-heart-ema-Claude.glb` | details, fine, gold | — | 6,268 | 64 KB |
| 風鈴架 | `rooms/in-furin-Claude.glb` | details, noren_bell0, fine, noren_bell1, noren_bell2, noren_bell3, noren_bell4, noren_bell5, noren_bell6 | — | 5,104 | 49 KB |
| 牽紅線的貓 | `rooms/in-couple-Claude.glb` | details, fine | — | 4,282 | 36 KB |
| 撫牛 | `rooms/in-nade-ushi-Claude.glb` | details | — | 5,986 | 62 KB |
| 梅花盆景 | `rooms/in-ume-Claude.glb` | details, leaf, bloom | — | 14,122 | 163 KB |
| 筆塚 | `rooms/in-fude-Claude.glb` | details, gold | — | 5,270 | 69 KB |
| 水籤池 | `rooms/in-mizukuji-Claude.glb` | details, water, leaf | — | 6,016 | 66 KB |
| 花手水 | `rooms/in-temizu-Claude.glb` | details, water | — | 7,040 | 62 KB |
| 水琴窟 | `rooms/in-suikin-Claude.glb` | details, water | — | 3,866 | 26 KB |
| 登船櫃台 | `rooms/in-boarding-counter-Claude.glb` | details, gold, fine | — | 2,432 | 19 KB |
| 雲海航線圖 | `rooms/in-sky-map-Claude.glb` | details, fine, gold | — | 11,000 | 123 KB |
| 飛船模型 | `rooms/in-ship-model-Claude.glb` | details, fine, light_a, propeller | — | 4,156 | 39 KB |
| 黃銅望遠鏡 | `rooms/in-spyglass-Claude.glb` | details, gold, glass | — | 2,372 | 18 KB |
| 舵輪 | `rooms/in-helm-Claude.glb` | details, gold | — | 3,512 | 24 KB |
| 貨物 | `rooms/in-cargo-Claude.glb` | details, fine | — | 7,972 | 77 KB |
| 繩圈 | `rooms/in-rope-Claude.glb` | details, fine | — | 4,170 | 28 KB |
| 旋轉樓梯 | `rooms/in-spiral-Claude.glb` | details, gold, fine | — | 5,386 | 47 KB |
| 守燈人的桌子 | `rooms/in-keeper-desk-Claude.glb` | details, fine, light_a, gold | — | 2,818 | 23 KB |
| 小床 | `rooms/in-bunk-Claude.glb` | details | — | 2,928 | 22 KB |
| 備用透鏡 | `rooms/in-lens-Claude.glb` | details, gold, glass, light_a | — | 7,324 | 44 KB |
| 油桶 | `rooms/in-oil-barrel-Claude.glb` | details | — | 3,124 | 29 KB |
| 旅館櫃台 | `rooms/in-front-desk-Claude.glb` | details | — | 10,656 | 91 KB |
| 貓房間 | `rooms/in-cubby-Claude.glb` | details, gold | — | 17,016 | 187 KB |
| 大貓跳台 | `rooms/in-tower-Claude.glb` | details, fine, noren_t | — | 16,556 | 89 KB |
| 沙發 | `rooms/in-sofa-Claude.glb` | details | — | 1,160 | 8 KB |
| 餐碗台 | `rooms/in-food-bar-Claude.glb` | details, water | — | 5,196 | 40 KB |
| 毛線籃 | `rooms/in-yarn-Claude.glb` | details, fine | — | 6,440 | 40 KB |
| 貓隧道 | `rooms/in-tunnel-Claude.glb` | details, fine | — | 4,872 | 41 KB |
| 鑰匙板 | `rooms/in-keys-Claude.glb` | details, gold | — | 6,596 | 61 KB |
| 寫字桌 | `rooms/in-write-desk-Claude.glb` | details, fine, leaf, light_a | — | 4,482 | 37 KB |
| 箏 | `rooms/in-koto-Claude.glb` | details, fine | — | 2,130 | 21 KB |
| 竹棚 | `rooms/in-bamboo-shelf-Claude.glb` | details, fine, leaf | — | 27,500 | 167 KB |
| 竹燈 | `rooms/in-bamboo-lamp-Claude.glb` | details, light_x0, light_x1 | — | 3,096 | 23 KB |
| 竹簍與筍 | `rooms/in-basket-Claude.glb` | details, fine | — | 4,332 | 34 KB |
| 竹筒飯台 | `rooms/in-hut-counter-Claude.glb` | details, fine | — | 7,010 | 63 KB |
| 木齒輪 | `rooms/in-gear-Claude.glb` | details | — | 4,688 | 29 KB |
| 石臼 | `rooms/in-millstone-Claude.glb` | details, fine | — | 4,008 | 29 KB |
| 水車杵 | `rooms/in-pestles-Claude.glb` | details | — | 2,992 | 22 KB |
| 米袋 | `rooms/in-sacks-Claude.glb` | details, fine | — | 12,216 | 87 KB |
| 新米台 | `rooms/in-rice-counter-Claude.glb` | details, fine, gold | — | 8,264 | 94 KB |
| 稻草捆 | `rooms/in-straw-Claude.glb` | details, fine | — | 6,688 | 41 KB |
| 飯糰桌 | `rooms/in-onigiri-Claude.glb` | details | — | 2,004 | 15 KB |
| 帳場 | `rooms/in-ryokan-desk-Claude.glb` | details, fine, arm, light_a | — | 14,916 | 143 KB |
| 箱階段 | `rooms/in-stairs-Claude.glb` | details, fine | — | 6,808 | 52 KB |
| 室內鯉魚池 | `rooms/in-pond-Claude.glb` | details, water, leaf | — | 4,720 | 37 KB |
| 大插花 | `rooms/in-big-ikebana-Claude.glb` | details, fine, leaf | — | 18,764 | 155 KB |
| 浴衣架 | `rooms/in-yukata-Claude.glb` | details | — | 9,978 | 79 KB |
| 座桌 | `rooms/in-low-table-Claude.glb` | details | — | 2,476 | 20 KB |
| 和室椅 | `rooms/in-floor-chair-Claude.glb` | details, fine | — | 408 | 6 KB |
| 拉麵台 | `rooms/in-ramen-counter-Claude.glb` | details, fine | — | 5,964 | 42 KB |
| 湯鍋 | `rooms/in-ramen-pot-Claude.glb` | details, light_f0, light_f1 | — | 4,244 | 28 KB |
| 碗架 | `rooms/in-bowl-shelf-Claude.glb` | details | — | 11,856 | 82 KB |
| 老收音機 | `rooms/in-radio-Claude.glb` | details, fine, light_a, gold | — | 1,020 | 12 KB |
| 彈珠汽水桶 | `rooms/in-ramune-Claude.glb` | details, water | — | 4,776 | 33 KB |
| 手寫菜單 | `rooms/in-menu-strips-Claude.glb` | details, gold | — | 13,176 | 176 KB |
| 暖桌 | `rooms/in-kotatsu-Claude.glb` | details | — | 4,888 | 41 KB |
| 火盆與年糕 | `rooms/in-hibachi-Claude.glb` | details, fine, light_fire | — | 4,124 | 32 KB |
| 雪壁神龕 | `rooms/in-snow-altar-Claude.glb` | details, light_a | — | 738 | 8 KB |
| 雪貓 | `rooms/in-snowcat-Claude.glb` | details, fine | — | 1,884 | 16 KB |
| 橘子箱 | `rooms/in-mikan-Claude.glb` | details | — | 6,100 | 59 KB |
| 階梯花架 | `rooms/in-flower-stand-Claude.glb` | details, leaf, fine | — | 46,852 | 332 KB |
| 包花桌 | `rooms/in-work-table-Claude.glb` | details, fine | — | 10,296 | 82 KB |
| 花桶 | `rooms/in-flower-buckets-Claude.glb` | details, water, fine, leaf | — | 22,076 | 187 KB |
| 檸檬樹 | `rooms/in-lemon-tree-Claude.glb` | details, leaf | — | 13,800 | 89 KB |
| 小噴泉 | `rooms/in-fountain-Claude.glb` | details, water, leaf | — | 5,598 | 47 KB |
| 鐵花長椅 | `rooms/in-iron-bench-Claude.glb` | details, fine | — | 6,048 | 45 KB |
| 吊盆 | `rooms/in-hang-plant-Claude.glb` | details, fine, leaf | — | 6,904 | 62 KB |
| 天文望遠鏡 | `rooms/in-telescope-Claude.glb` | details, gold, glass | — | 6,468 | 40 KB |
| 星圖桌 | `rooms/in-star-table-Claude.glb` | details, gold, light_a | — | 3,710 | 28 KB |
| 行星儀 | `rooms/in-orrery-Claude.glb` | details, gold, light_a | — | 5,272 | 35 KB |
| 矮書櫃 | `rooms/in-low-bookcase-Claude.glb` | details, gold, light_a | — | 5,640 | 37 KB |
| 天球儀 | `rooms/in-star-globe-Claude.glb` | details, gold | — | 5,636 | 41 KB |

## 裝飾、植物、地形、交通工具、扭蛋機與任務道具（196 個）

| 名稱 | 檔案 | 部件 | 動作 | 三角形 | 大小 |
| --- | --- | --- | --- | ---: | ---: |
| 燈籠 | `town/chochin-Claude.glb` | details, light_pl | — | 2,418 | 44 KB |
| 石燈籠 | `town/stone-lantern-Claude.glb` | details, light_sl, leaf | — | 1,270 | 21 KB |
| 行燈 | `town/andon-Claude.glb` | details, light_a, fine | — | 440 | 11 KB |
| 瓦斯街燈 | `town/gas-lamp-Claude.glb` | details, light_gl, fine | — | 1,096 | 18 KB |
| 雪燈籠 | `town/snow-lantern-Claude.glb` | details, light_a | — | 1,220 | 17 KB |
| 長椅 | `town/bench-Claude.glb` | details | — | 660 | 8 KB |
| 緋毛氈長椅 | `town/red-bench-Claude.glb` | details | — | 1,936 | 25 KB |
| 野點傘 | `town/parasol-Claude.glb` | details, fine | — | 4,560 | 69 KB |
| 暖桌 | `town/kotatsu-Claude.glb` | details | — | 3,894 | 47 KB |
| 櫻花樹 | `town/sakura-Claude.glb` | details, crown | — | 43,810 | 770 KB |
| 楓樹 | `town/maple-Claude.glb` | details, crown | — | 30,290 | 488 KB |
| 松樹 | `town/pine-Claude.glb` | details, crown | — | 22,014 | 309 KB |
| 竹叢 | `town/bamboo-Claude.glb` | details, fine, crown | — | 19,088 | 260 KB |
| 櫻花樹・二 | `town/tree-sakura-b-Claude.glb` | details, crown | — | 44,460 | 781 KB |
| 楓樹・二 | `town/tree-maple-b-Claude.glb` | details, crown | — | 29,630 | 476 KB |
| 銀杏 | `town/tree-ginkgo-Claude.glb` | details, crown | — | 30,760 | 519 KB |
| 枝垂櫻 | `town/tree-shidare-Claude.glb` | details, crown | — | 52,490 | 830 KB |
| 杜鵑花叢 | `town/bush-Claude.glb` | leaf, details | — | 16,352 | 210 KB |
| 小花圃 | `town/flowerbed-Claude.glb` | details, crown, fine | — | 12,892 | 157 KB |
| 盆栽 | `town/pot-Claude.glb` | details, leaf | — | 2,230 | 37 KB |
| 花盆 | `town/pot-flower-Claude.glb` | details, leaf, fine | — | 7,192 | 105 KB |
| 松盆景 | `town/bonsai-Claude.glb` | details, leaf | — | 19,374 | 273 KB |
| 石板路 | `town/path-stone-Claude.glb` | details | — | 300 | 9 KB |
| 碎石路 | `town/path-gravel-Claude.glb` | details | — | 2,284 | 31 KB |
| 木棧道 | `town/path-wood-Claude.glb` | details, fine | — | 696 | 12 KB |
| 紙箱 | `town/box-Claude.glb` | details | — | 2,648 | 38 KB |
| 風鈴架 | `town/windbell-Claude.glb` | details, noren_bell0, noren_bell1, noren_bell2, noren_bell3 | — | 2,132 | 34 KB |
| 鳥居 | `town/torii-Claude.glb` | details | — | 2,412 | 34 KB |
| 貓跳台 | `town/cat-tower-Claude.glb` | details, fine, noren_t | — | 4,540 | 43 KB |
| 貓石像 | `town/cat-statue-Claude.glb` | details, leaf, fine | — | 6,524 | 80 KB |
| 大招財貓 | `town/maneki-Claude.glb` | details, fine, arm | — | 5,738 | 86 KB |
| 圓筒郵筒 | `town/postbox-Claude.glb` | details | — | 3,618 | 56 KB |
| 小鎮旗幟 | `town/nobori-Claude.glb` | details, noren_fa | — | 2,382 | 47 KB |
| 酒樽 | `town/barrels-Claude.glb` | details, fine | — | 5,466 | 71 KB |
| 添水 | `town/shishi-Claude.glb` | details, water, arm | — | 1,706 | 32 KB |
| 古井 | `town/well-Claude.glb` | details, water, fine, roof, roof_trim, roof_eaves, roof_gable | — | 10,256 | 124 KB |
| 錦鯉池 | `town/pond-Claude.glb` | details, water, crown, light_pd, leaf | — | 6,464 | 90 KB |
| 腳踏車 | `town/bicycle-Claude.glb` | details, fine | — | 1,938 | 32 KB |
| 竹籬 | `town/fence-Claude.glb` | details, fine | — | 2,296 | 35 KB |
| 鯉魚旗 | `town/koinobori-Claude.glb` | details, noren_k0, noren_k1, noren_k2 | — | 4,854 | 57 KB |
| 月兔燈 | `town/moon-lamp-Claude.glb` | details, gold, light_a, fine | — | 2,590 | 35 KB |
| 藤花棚 | `town/wisteria-Claude.glb` | details, bloom, leaf | — | 23,626 | 238 KB |
| 貓耳號誌燈 | `town/neko-signal-Claude.glb` | details, light_a, fine, light_b | — | 3,118 | 39 KB |
| 星星燈柱 | `town/star-post-Claude.glb` | details, gold, light_b, light_c, light_a | — | 2,182 | 38 KB |
| 旅行箱 | `town/luggage-Claude.glb` | details, gold | — | 3,560 | 41 KB |
| 扭蛋機機身 | `town/gacha-body-Claude.glb` | details, dome, noren_a, frame, light_l, light_r | — | 24,702 | 218 KB |
| 扭蛋機機身（抽獎畫面用，裡面是空的） | `town/gacha-shell-Claude.glb` | details, dome, noren_a, frame, light_l, light_r | — | 11,374 | 126 KB |
| 扭蛋機的招財貓 | `town/gacha-maneki-Claude.glb` | details, fine, arm | — | 3,716 | 51 KB |
| 貓掌旋鈕 | `town/gacha-knob-Claude.glb` | details | — | 812 | 10 KB |
| 投幣口 | `town/gacha-slot-Claude.glb` | details | — | 160 | 3 KB |
| 貓掌金幣 | `town/coin-Claude.glb` | coin | — | 1,956 | 22 KB |
| 扭蛋上殼 | `town/capsule-top-Claude.glb` | shell, spark | — | 3,816 | 21 KB |
| 扭蛋下殼 | `town/capsule-bottom-Claude.glb` | shell | — | 5,008 | 24 KB |
| たい焼き | `town/prop-taiyaki-Claude.glb` | details | — | 644 | 9 KB |
| 舊書 | `town/prop-old-book-Claude.glb` | details | — | 792 | 9 KB |
| 茶葉 | `town/prop-tea-leaf-Claude.glb` | leaf | — | 720 | 10 KB |
| 毛線球 | `town/prop-yarn-ball-Claude.glb` | details | — | 5,202 | 45 KB |
| 牛奶瓶 | `town/prop-milk-Claude.glb` | details | — | 1,120 | 12 KB |
| 彩色玻璃珠 | `town/prop-glass-bead-Claude.glb` | bead, details | — | 758 | 10 KB |
| 小鈴鐺 | `town/prop-small-bell-Claude.glb` | bell | — | 872 | 10 KB |
| 壽司食材 | `town/prop-sushi-ingredient-Claude.glb` | details | — | 616 | 8 KB |
| 信 | `town/prop-letter-Claude.glb` | details | — | 732 | 10 KB |
| 繪馬 | `town/prop-ema-Claude.glb` | details | — | 2,032 | 33 KB |
| 繪馬架 | `town/prop-ema-stand-Claude.glb` | details, roof, roof_trim, roof_eaves, roof_gable | — | 12,594 | 136 KB |
| 熱騰騰的料理 | `town/prop-dish-Claude.glb` | details | — | 1,310 | 15 KB |
| 木匠工具 | `town/prop-tool-Claude.glb` | details | — | 258 | 5 KB |
| 澆水壺 | `town/prop-watering-can-Claude.glb` | details | — | 1,210 | 14 KB |
| 口渴的花盆 | `town/prop-dry-pot-Claude.glb` | details | — | 906 | 11 KB |
| 開花的花盆 | `town/prop-bloom-pot-Claude.glb` | details, crown | — | 5,288 | 72 KB |
| 顏料罐 | `town/prop-paint-jar-Claude.glb` | details, jar, paint | — | 650 | 11 KB |
| 飛船零件 | `town/prop-airship-part-Claude.glb` | gear | — | 852 | 11 KB |
| 魔法花瓣 | `town/prop-magic-petal-Claude.glb` | petal | — | 84 | 3 KB |
| 月光碎片 | `town/prop-moon-shard-Claude.glb` | shard | — | 244 | 6 KB |
| 小花髮夾 | `town/prop-flower-clip-Claude.glb` | details | — | 2,900 | 31 KB |
| 楓葉 | `town/prop-maple-leaf-Claude.glb` | details | — | 276 | 7 KB |
| 魔法雪球 | `town/prop-snow-ball-Claude.glb` | details, spark | — | 500 | 8 KB |
| 迷路小雲 | `town/prop-small-cloud-Claude.glb` | cloud, fine | — | 1,904 | 23 KB |
| 溫泉泡泡 | `town/prop-onsen-bubble-Claude.glb` | bubble, spark | — | 732 | 10 KB |
| 古老金幣 | `town/prop-old-coin-Claude.glb` | coin | — | 2,340 | 33 KB |
| 彩虹光 | `town/prop-rainbow-light-Claude.glb` | ray | — | 1,800 | 16 KB |
| 迷你煙火 | `town/prop-mini-firework-Claude.glb` | details | — | 824 | 11 KB |
| 狐火燈籠 | `town/prop-foxfire-lantern-Claude.glb` | details, light_a | — | 542 | 11 KB |
| 雲海魚 | `town/prop-fish-Claude.glb` | details | — | 1,632 | 20 KB |
| 釣竿 | `town/prop-fishing-rod-Claude.glb` | details | — | 396 | 6 KB |
| 浮標 | `town/prop-bobber-Claude.glb` | details | — | 486 | 7 KB |
| 逗貓棒 | `town/prop-wand-Claude.glb` | details, feather | — | 736 | 11 KB |
| 木梳 | `town/prop-brush-Claude.glb` | details | — | 944 | 11 KB |
| 足湯木桶 | `town/prop-foot-tub-Claude.glb` | details, water | — | 1,952 | 25 KB |
| 終點旗 | `town/prop-flag-Claude.glb` | details, noren_f | — | 1,336 | 16 KB |
| 小座墊 | `town/prop-cushion-Claude.glb` | details | — | 244 | 6 KB |
| 音符 | `town/prop-note-Claude.glb` | note | — | 468 | 7 KB |
| 星星 | `town/prop-star-Claude.glb` | star | — | 76 | 3 KB |
| 貓腳印 | `town/prop-footprint-Claude.glb` | paw | — | 528 | 7 KB |
| 小禮物 | `town/prop-gift-Claude.glb` | details | — | 496 | 8 KB |
| 小寶箱 | `town/prop-chest-Claude.glb` | details, lid | — | 940 | 12 KB |
| 小魚乾 | `town/prop-treat-Claude.glb` | details | — | 356 | 7 KB |
| 冒煙的地面 | `town/prop-steam-hole-Claude.glb` | details | — | 660 | 11 KB |
| 竹掃帚 | `town/prop-broom-Claude.glb` | details | — | 790 | 11 KB |
| 茶杯 | `town/prop-tea-cup-Claude.glb` | details | — | 332 | 7 KB |
| 相機 | `town/prop-camera-Claude.glb` | details | — | 560 | 8 KB |
| 小木槌 | `town/prop-hammer-Claude.glb` | details | — | 392 | 6 KB |
| 木板 | `town/prop-plank-Claude.glb` | details | — | 132 | 3 KB |
| 書桌 | `town/prop-focus-desk-Claude.glb` | details, light_desk, fine | — | 2,684 | 37 KB |
| 賞花墊與便當 | `town/prop-hanami-mat-Claude.glb` | details | — | 4,136 | 50 KB |
| 賞月糰子台 | `town/prop-tsukimi-Claude.glb` | details | — | 4,780 | 53 KB |
| 切片西瓜 | `town/prop-watermelon-Claude.glb` | details | — | 1,176 | 15 KB |
| 烤番薯落葉堆 | `town/prop-imo-fire-Claude.glb` | details, leaf, light_a | — | 3,272 | 62 KB |
| 煙火筒 | `town/prop-firework-launcher-Claude.glb` | details | — | 3,076 | 45 KB |
| 小雪貓・身體 | `town/prop-snowcat-1-Claude.glb` | details | — | 320 | 6 KB |
| 小雪貓・頭 | `town/prop-snowcat-2-Claude.glb` | details | — | 640 | 8 KB |
| 小雪貓 | `town/prop-snowcat-3-Claude.glb` | details, fine | — | 1,836 | 24 KB |
| 落葉堆 | `town/prop-leafpile-Claude.glb` | leaf | — | 3,100 | 60 KB |
| 螢火蟲 | `town/prop-firefly-Claude.glb` | glow, fine | — | 282 | 8 KB |
| 旅人的鋪蓋 | `town/prop-sleep-mat-Claude.glb` | details | — | 132 | 3 KB |
| 地塊・車站前 | `town/land-front-Claude.glb` | ground, turf, cliff, roots, vine | — | 26,966 | 323 KB |
| 地塊・商店街 | `town/land-shop-Claude.glb` | ground, turf, cliff, roots, vine | — | 34,056 | 406 KB |
| 地塊・溫泉街 | `town/land-onsen-Claude.glb` | ground, turf, cliff, roots, vine | — | 43,662 | 499 KB |
| 地塊・神社山坡 | `town/land-shrine-Claude.glb` | ground, turf, cliff, roots, vine | — | 35,908 | 438 KB |
| 地塊・港口 | `town/land-port-Claude.glb` | ground, turf, cliff, roots, vine | — | 43,550 | 497 KB |
| 浮島・bamboo | `town/land-bamboo-Claude.glb` | ground, turf, cliff, roots, vine | — | 40,952 | 475 KB |
| 浮島・rice | `town/land-rice-Claude.glb` | ground, turf, cliff, roots, vine | — | 38,468 | 439 KB |
| 浮島・valley | `town/land-valley-Claude.glb` | ground, turf, cliff, roots, vine | — | 37,876 | 435 KB |
| 浮島・market | `town/land-market-Claude.glb` | ground, turf, cliff, roots | — | 29,518 | 308 KB |
| 浮島・snow | `town/land-snow-Claude.glb` | ground, turf, cliff, roots | — | 28,990 | 299 KB |
| 浮島・flower | `town/land-flower-Claude.glb` | ground, turf, cliff, roots, vine | — | 39,044 | 448 KB |
| 浮島・star | `town/land-star-Claude.glb` | ground, turf, cliff, roots | — | 30,022 | 311 KB |
| 地塊接合岩 | `town/land-knob-Claude.glb` | ground, turf, cliff, roots | — | 1,648 | 32 KB |
| 島邊瀑布 | `town/waterfall-Claude.glb` | details, water, crown | — | 9,804 | 122 KB |
| 地景・雲上靈峰 | `town/scene-falls-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, ground2, turf2, ground3, turf3, moss, ground4, turf4, ground5, turf5, ground6, turf6, details, water, foam | — | 135,015 | 1555 KB |
| 地景・五重塔之島 | `town/scene-pagoda-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, details, water, foam, light_a, wall, roof0, roof0_trim, roof0_eaves, roof1, roof1_trim, roof1_eaves, roof2, roof2_trim, roof2_eaves, roof3, roof3_trim, roof3_eaves, roof4, roof4_trim, roof4_eaves | — | 114,458 | 1307 KB |
| 地景・雲海大鳥居 | `town/scene-gate-Claude.glb` | ground0, turf0, cliff, vine, details, water, foam | — | 13,761 | 194 KB |
| 地景・櫻之浮島 | `town/scene-grove-a-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, details, water, foam | — | 13,005 | 188 KB |
| 地景・紅葉浮島 | `town/scene-grove-b-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, details, water, foam | — | 21,719 | 302 KB |
| 地景・竹林瀑布 | `town/scene-bamboo-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, ground2, turf2, moss, ground3, turf3, details, water, foam | — | 58,665 | 701 KB |
| 地景・山坡梯田 | `town/scene-rice-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, water, bank, rice, ground2, turf2, ground3, turf3, ground4, turf4 | — | 81,782 | 1038 KB |
| 地景・溪谷大瀑布 | `town/scene-valley-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, ground2, turf2, ground3, turf3, moss, ground4, turf4, ground5, turf5, details, water, foam | — | 87,784 | 1022 KB |
| 地景・城山石垣 | `town/scene-market-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, ground2, turf2, details, details_g1, details_g2 | — | 44,960 | 518 KB |
| 地景・雪嶺冰瀑 | `town/scene-snow-Claude.glb` | ground0, turf0, cliff, ground1, turf1, ground2, turf2, ground3, turf3, ground4, turf4, details, ice | — | 60,660 | 695 KB |
| 地景・花之丘 | `town/scene-flower-Claude.glb` | ground0, turf0, cliff, vine, ground1, turf1, flowers, leafrow, ground2, turf2, ground3, turf3 | — | 73,340 | 878 KB |
| 地景・星見之岩 | `town/scene-star-Claude.glb` | ground0, turf0, cliff, ground1, turf1, ground2, turf2, ground3, turf3, details, water, foam, spark | — | 44,558 | 525 KB |
| 貓咪飛船 | `town/airship-Claude.glb` | details, balloon, fine, light_port, light_bow, propeller | — | 17,684 | 208 KB |
| 碎石路・彎道 | `town/path-gravel-l-Claude.glb` | details | — | 2,204 | 28 KB |
| 碎石路・三岔 | `town/path-gravel-t-Claude.glb` | details | — | 2,064 | 29 KB |
| 碎石路・十字 | `town/path-gravel-x-Claude.glb` | details | — | 1,844 | 27 KB |
| 石板路・二 | `town/path-stone-b-Claude.glb` | details | — | 300 | 9 KB |
| 石板路・三 | `town/path-stone-c-Claude.glb` | details | — | 300 | 9 KB |
| 神社石階 | `town/shrine-steps-Claude.glb` | details | — | 2,288 | 30 KB |
| 岩石・大 | `town/rock-a-Claude.glb` | details, moss | — | 420 | 11 KB |
| 岩石・小 | `town/rock-b-Claude.glb` | details | — | 240 | 6 KB |
| 芒草 | `town/susuki-Claude.glb` | noren_s | — | 1,088 | 13 KB |
| 竹林 | `town/bamboo-grove-Claude.glb` | details, fine, crown | — | 40,720 | 511 KB |
| 稻田 | `town/paddy-Claude.glb` | details, water, rice | — | 27,564 | 285 KB |
| 雪堆 | `town/snow-pile-Claude.glb` | details | — | 1,280 | 13 KB |
| 燈籠串 | `town/lantern-string-Claude.glb` | details, fine, light_lsg | — | 11,314 | 130 KB |
| 星光石 | `town/star-stone-Claude.glb` | details, light_a | — | 220 | 9 KB |
| 花田 | `town/flower-field-Claude.glb` | fine, details | — | 18,792 | 224 KB |
| 小鐵軌 | `town/track-Claude.glb` | details | — | 996 | 15 KB |
| 月見號・蒸汽機車 | `town/train-sl-engine-Claude.glb` | details, gold, boiler, light_head, light_low, ears, fine, wheel1, wheel2, wheel3, wheel4, wheel5, roda, rodb, window_a, cabtop, light_cab | — | 33,410 | 331 KB |
| 月見號・煤水車 | `town/train-sl-tender-Claude.glb` | details, gold, wheel1, wheel2, wheel3, wheel4, fine | — | 26,584 | 338 KB |
| 月見號・客車 | `town/train-sl-car-Claude.glb` | gold, details, window_a, top, fine, light_cb, light_ca, wheel1, wheel2, wheel3, wheel4 | — | 44,644 | 465 KB |
| 若葉號・車頭 | `town/train-leaf-head-Claude.glb` | details, gold, window_a, fine, top, nose, light_hd, sprout, leaf, wheel1, wheel2, wheel3, wheel4 | — | 93,682 | 985 KB |
| 若葉號・溫室車 | `town/train-leaf-garden-Claude.glb` | details, pane, leaf, bloom, fine, light_g, wheel1, wheel2, wheel3, wheel4 | — | 75,338 | 936 KB |
| 喵喵特急・車頭 | `town/train-neko-head-Claude.glb` | details, window_a, fine, top, nose, light_eye, gold, ears, wheel1, wheel2, wheel3, wheel4 | — | 52,034 | 532 KB |
| 喵喵特急・貓咪咖啡車 | `town/train-neko-car-Claude.glb` | details, window_a, fine, top, wheel1, wheel2, wheel3, wheel4 | — | 27,872 | 283 KB |
| 喵喵特急・車尾 | `town/train-neko-tail-Claude.glb` | details, window_a, fine, top, nose, light_eye, gold, ears, wheel1, wheel2, wheel3, wheel4, tail | — | 52,934 | 541 KB |
| 銀河夜行・車頭 | `town/train-night-head-Claude.glb` | details, gold, window_a, fine, top, nose, light_moon, light_side, wheel1, wheel2, wheel3, wheel4 | — | 38,726 | 398 KB |
| 銀河夜行・客車 | `town/train-night-car-Claude.glb` | details, window_a, fine, top, wheel1, wheel2, wheel3, wheel4 | — | 26,866 | 268 KB |
| 銀河夜行・觀星車 | `town/train-night-dome-Claude.glb` | details, gold, window_a, fine, top, pane, light_t1, light_t-1, wheel1, wheel2, wheel3, wheel4 | — | 31,012 | 340 KB |
| 大福丸・機車 | `town/train-cargo-head-Claude.glb` | details, gold, fine, window_a, top, light_f, light_fl, arm, wheel1, wheel2, wheel3, wheel4 | — | 26,754 | 274 KB |
| 大福丸・貨車 | `town/train-cargo-barrel-Claude.glb` | details, wheel1, wheel2, wheel3, wheel4, fine | — | 30,266 | 308 KB |
| 大福丸・樹苗車 | `town/train-cargo-tree-Claude.glb` | details, wheel1, wheel2, wheel3, wheel4, fine, crownsakura, crownmaple, light_cl, leaf | — | 64,592 | 800 KB |
| 大福丸・車長車 | `town/train-cargo-cab-Claude.glb` | details, window_a, gold, light_k1, light_k-1, top, wheel1, wheel2, wheel3, wheel4, fine | — | 22,414 | 218 KB |
| 車站月台加寬 | `town/rail-deck-Claude.glb` | details, base, gold, roof, roof_trim, roof_eaves, roof_gable, light_pfa, light_pc, leaf, fine, light_pfb | — | 60,764 | 591 KB |
| 車站月台加寬（兩格） | `town/rail-deck-wide-Claude.glb` | details, base, gold, roof, roof_trim, roof_eaves, roof_gable, light_pfa, light_pc, leaf, fine, light_pfb | — | 61,160 | 594 KB |
| 雲上鐵橋 | `town/rail-bridge-Claude.glb` | details, rail, cliff, leaf | — | 5,856 | 75 KB |
| 雲上鐵橋（靠月台） | `town/rail-bridge-open-Claude.glb` | details, rail, cliff, leaf | — | 5,502 | 72 KB |
| 草地上的軌道 | `town/rail-ground-Claude.glb` | details, rail | — | 1,920 | 27 KB |
| 軌道盡頭的車擋 | `town/rail-buffer-Claude.glb` | details, light_b, leaf | — | 5,820 | 75 KB |
| 軌道盡頭的車擋（橋上） | `town/rail-buffer-air-Claude.glb` | details, light_b | — | 1,328 | 17 KB |
| 軌道盡頭 | `town/rail-end-Claude.glb` | details, cliff, leaf, rail, light_e | — | 4,560 | 73 KB |
| 高架橋面 | `town/rail-high-Claude.glb` | details, rail | — | 968 | 13 KB |
| 高架橋面（靠月台） | `town/rail-high-open-Claude.glb` | details, rail | — | 792 | 11 KB |
| 高架橋柱 | `town/rail-post-Claude.glb` | details | — | 132 | 3 KB |
| 高架橋柱（頂端） | `town/rail-post-top-Claude.glb` | details, gold | — | 380 | 8 KB |
| 高架月台 | `town/rail-high-platform-Claude.glb` | details, gold, light_hpb, light_hpa | — | 12,158 | 168 KB |
| 月台電梯 | `town/rail-lift-Claude.glb` | details, window_a | — | 704 | 11 KB |
| 月台電梯（入口） | `town/rail-lift-door-Claude.glb` | details, gold | — | 884 | 13 KB |
| 月台電梯（頂端） | `town/rail-lift-top-Claude.glb` | details, window_a, lroof, lroof_trim, lroof_eaves, light_lf | — | 16,868 | 203 KB |
| 月見糰子攤 | `town/fest-stall-dango-Claude.glb` | details, noren_top, light_s1, light_s-1 | — | 14,644 | 160 KB |
| 花市攤 | `town/fest-stall-flower-Claude.glb` | details, noren_top, light_s1, light_s-1, leaf, fine | — | 33,428 | 305 KB |
| 貓咪鯛魚燒攤 | `town/fest-stall-fish-Claude.glb` | details, noren_top, light_s1, light_s-1 | — | 15,128 | 165 KB |
| 星星糖攤 | `town/fest-stall-star-Claude.glb` | details, noren_top, light_s1, light_s-1, jar | — | 12,148 | 139 KB |
| 古道具攤 | `town/fest-stall-antique-Claude.glb` | details, noren_top, light_s1, light_s-1, fine, arm, light_aq | — | 17,614 | 194 KB |
| 天燈 | `town/fest-lantern-Claude.glb` | details, light_a, light_f | — | 2,386 | 18 KB |
| 祭典拱門 | `town/fest-arch-Claude.glb` | details, gold, fine, light_gag | — | 9,094 | 123 KB |
| 太鼓台 | `town/fest-drum-Claude.glb` | details, roof, roof_trim, roof_eaves, light_d11, light_d1-1, light_d-11, light_d-1-1 | — | 27,614 | 404 KB |
