<!-- Made by Claude -->
# 素材來源

## 自製素材

| 項目 | 做法 |
| --- | --- |
| 全部 3D 模型（貓、人物、髮型、和服、配件、建築、裝飾、植物、地形、交通工具、扭蛋機） | 由 `tools/models/` 的程式以幾何運算逐一建模，輸出成獨立 GLB。沒有下載或購買任何現成模型 |
| 貓與人物的動作 | `tools/models/cat-anim.ts`、`tools/models/human-anim.ts`，以反向運動學與慣性模擬產生 |
| 材質、描邊、光影、天氣與粒子 | `src/gfx/`，沒有使用圖片貼圖 |
| 音樂、環境音、音效、貓叫聲與呼嚕聲 | `src/audio/audio.ts`，由瀏覽器即時合成，沒有錄音檔 |
| 介面圖示 | 程式繪製的向量圖 |
| 網站圖示與模型縮圖 | 由遊戲裡的模型算圖產生 |

畫風參考了使用者提供的一張貓咪插畫（平塗色塊、低彩度暖色、同色系細線）。只參考風格，沒有使用或描摹那張圖。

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
