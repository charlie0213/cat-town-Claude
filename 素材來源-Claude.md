<!-- Made by Claude -->
# 素材來源

## 自製素材

| 項目 | 做法 |
| --- | --- |
| 貓、配件、建築、室內與家具、裝飾、植物、地形、交通工具、扭蛋機、道具的 3D 模型 | 由 `tools/models/` 的程式以幾何運算逐一建模，輸出成獨立 GLB，沒有使用現成模型 |
| 人物的和服、羽織、袴、腰帶、鞋襪、帽子、背包、髮飾 | 自製。`tools/models/human.ts` 建模，`tools/models/lib/cloth.ts` 以布料模擬做出垂墜與皺褶 |
| 人物的臉、身體與部分髮束 | 以第三方 CC0 範例模型為底改作，見下方「人物底模」 |
| 貓與人物的動作 | `tools/models/cat-anim.ts`、`tools/models/human-anim.ts`，以反向運動學與慣性模擬產生 |
| 材質、描邊、光影、體積雲、天氣與粒子 | `src/gfx/`。除了人物的四張貼圖，其餘都沒有使用圖片 |
| 音樂、環境音、音效、貓叫聲與呼嚕聲 | `src/audio/audio.ts`，由瀏覽器即時合成，沒有錄音檔 |
| 介面圖示 | 程式繪製的向量圖 |
| 網站圖示與模型縮圖 | 由遊戲裡的模型算圖產生 |

畫風參考了使用者提供的一張貓咪插畫（平塗色塊、低彩度暖色、同色系細線）。只參考風格，沒有使用或描摹那張圖。

## 人物底模

人物以 pixiv「VRoid Studio」的官方範例模型為底，從 OpenGameArt 的 [VRoid Studio CC0 models](https://opengameart.org/content/vroid-studio-cc0-models) 取得（作者標示為 VRoid Project，由 hecko 上傳）。該頁面把整組模型標為 **CC0 1.0（公眾領域）**，不要求標示作者；這裡仍列出來源。

| 使用的範例 | 用在哪裡 | 檔案內嵌的授權標記 |
| --- | --- | --- |
| HairSample Female | 臉部結構、身體、馬尾與雙馬尾的髮束 | CC0 |
| HairSample Male | 男生臉型、短髮的髮束 | CC0 |
| Base Female | 臉型、頭皮底層髮片與貼圖 | CC0 |
| AvatarSample D | 盤髮的瀏海、髮絲貼圖 | Other（條款見下） |
| AvatarSample E | 臉型、睫毛、鮑伯頭的髮束 | Other |
| AvatarSample F | 男生臉型 | Other |
| AvatarSample G | 臉型、五官與皮膚貼圖、捲髮的瀏海 | Other |
| Sakurada Fumiriya | 刺蝟短髮的髮束 | Other |
| Sendagaya Shino | 長髮、辮子的髮束 | Other |

標為 Other 的檔案，內嵌條款寫明所有人可用，允許商業使用、修改與再散布，不要求標示作者（Sendagaya Shino 沒有寫到標示這一項）。這與 OpenGameArt 頁面的 CC0 標示方向一致但寫法不同；VRoid 官方說明頁當時無法開啟，沒有直接核對到。

改作內容：混合數個範例調出三種臉型，重排五官貼圖並改成可換色，重新綁定骨架，換掉眼神光與下眼線，挑選並重組髮束，自製瀏海分線、髮髻、三股辮、捲髮與綁髮，再穿上自製和服、套用自製動作。遊戲裡沒有原封不動的範例模型。整理程式是 `tools/models/anime-extract.ts`，取出的資料在 `tools/models/base/`。

髮型與臉部的做法另外參考了 [CG Cookie 的頭髮建模教學](https://cgcookie.com/articles/how-to-model-hair-in-blender)、[80 Level 的動漫頭髮介紹](https://80.lv/articles/free-blender-tool-for-creating-stylized-anime-hair)與 [Clip Studio 的動漫頭部畫法](https://tips.clip-studio.com/en-us/articles/8014)，只參考方法，沒有使用其素材。

## 第三方素材與程式庫

保留原作者的授權，完整授權文字在各套件內。

| 名稱 | 用途 | 授權 |
| --- | --- | --- |
| [Huninn 粉圓體](https://github.com/justfont/Huninn)（The Huninn Project Authors） | 介面文字、招牌與燈籠上的立體文字 | SIL Open Font License 1.1 |
| [Three.js](https://threejs.org) | 3D 繪圖 | MIT |
| [supabase-js](https://github.com/supabase/supabase-js) | 登入與雲端連線 | MIT |
| [Workbox](https://github.com/GoogleChrome/workbox)、[vite-plugin-pwa](https://github.com/vite-pwa/vite-plugin-pwa) | 加入主畫面與離線快取 | MIT |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) | 模型壓縮與遠景簡化 | MIT |

只在開發與建置時使用，不會出現在網站上：

| 名稱 | 授權 |
| --- | --- |
| glTF Transform、opentype.js、three-mesh-bvh、Vite、Vitest、tsx、esbuild | MIT |
| TypeScript、sharp、Playwright、PGlite | Apache-2.0 |
