<!-- Made by Claude -->
# 部署說明

網站分成兩部分：

| 部分 | 放在哪裡 | 沒設定時 |
| --- | --- | --- |
| 遊戲網頁與 3D 模型 | GitHub Pages | 不能玩 |
| 登入、雲端存檔、伺服器計時、抽獎、好友 | Cloudflare Pages 與 D1 | 遊戲仍可玩，只有訪客模式 |

更新 `main` 分支後，GitHub 會自動測試、建置並發布網頁。後端要另外部署，見第二節。

玩家開著的網頁每 10 分鐘會檢查一次新版，沒有在操作時自動換上。設定頁最下面的「版本」是建置時間，可以用來確認是不是最新版。

## 一、GitHub Pages

1. 專案頁 **Settings → Pages → Build and deployment**，Source 選 **GitHub Actions**。
2. 推送到 `main`，或到 **Actions → 測試並發布 → Run workflow** 手動執行。
3. 網址是 `https://你的帳號.github.io/cat-town-Claude/`。

免費帳號的 GitHub Pages 需要公開的專案。

## 二、Cloudflare（登入與雲端存檔）

後端是一個 Cloudflare Pages 專案加一個 D1 資料庫，網址是 `https://cat-town-claude-api.pages.dev`。玩家自己取帳號和密碼，不需要信箱。

### 安全設計

- 密碼只存加鹽雜湊（PBKDF2-SHA256，十萬次），不存明文。登入權杖在資料庫裡也只存雜湊。
- 同一個網路對同一個帳號，10 分鐘內輸錯 5 次會暫時鎖住。
- 登入維持 180 天，常玩會自動延長。換密碼後，其他裝置要重新登入。
- 沒有信箱，所以**忘記密碼無法找回**。建立帳號的畫面有提醒。
- 後端只接受 `cloudflare/wrangler.jsonc` 的 `ORIGINS` 所列網站，每個帳號只能讀寫自己的存檔。
- 這個後端不需要任何金鑰。登入 Cloudflare 用的憑證只留在自己的電腦，不要放進 GitHub。

### 第一次建立

在 `cloudflare/` 資料夾執行：

```bash
npx wrangler login
npx wrangler d1 create cat-town-claude-db
npx wrangler d1 migrations apply cat-town-claude-db --remote
npx wrangler pages project create cat-town-claude-api --production-branch main --force
```

第二行會顯示資料庫編號，填進 `wrangler.jsonc` 的 `database_id`。換成別的後端網址時，建置網站前設定環境變數 `VITE_CLOUD_URL`。

### 更新後端

推送到 GitHub 只會更新網頁，**不會更新後端**。改了 `backend/`、`src/engine/` 或 `src/data/` 之後，要在專案資料夾執行：

```bash
npm run build:api
cd cloudflare
npx wrangler pages deploy --branch main
cd ..
node tools/check-api.mjs
```

最後一行會用臨時帳號檢查正式後端，做完自動刪除。剛部署的幾分鐘內可能出現 522，稍等再試。

## 三、免費方案的限制

2026 年 12 月 24 日查詢的內容，實際以官網為準。

| 服務 | 免費方案 | 對這個遊戲的影響 |
| --- | --- | --- |
| GitHub Pages | 網站最多 1 GB，每月約 100 GB 流量 | 模型只在需要時下載，並會存在玩家的瀏覽器 |
| Cloudflare 後端 | 每天 10 萬次要求，**同一個帳號的所有專案共用** | 超過後當天無法登入與同步，台灣時間早上 8 點恢復 |
| Cloudflare 後端 | 每次要求 10 毫秒運算時間，偶爾超過可以接受 | 登入要計算密碼雜湊，比較花時間；短時間很多人同時登入時，可能有人要再按一次 |
| D1 資料庫 | 每天讀 500 萬列、寫 10 萬列，單一資料庫 500 MB | 一份存檔只有幾十 KB，個人與朋友使用足夠 |
| D1 資料庫 | 可還原到 7 天內的任一時間 | 誤刪資料時可以救回 |

沒有升級付費方案，就不會產生費用。

來源：[D1 價格](https://developers.cloudflare.com/d1/platform/pricing/)、[D1 限制](https://developers.cloudflare.com/d1/platform/limits/)、[Workers 限制](https://developers.cloudflare.com/workers/platform/limits/)、[Pages Functions 計費](https://developers.cloudflare.com/pages/functions/pricing/)、[GitHub Pages 限制](https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits)。

## 四、在自己的電腦執行

需要 Node.js 22 以上。

```bash
npm ci          # 安裝套件
npm run dev     # 開發伺服器
npm test        # 規則、抽獎機率、後端與權限測試
npm run build   # 建置正式版到 dist/
```

不連正式後端也能測試登入與雲端：開發伺服器網址後面加 `?mock`，會使用本機的測試資料庫（Node.js 內建的 SQLite）與同一份後端程式。

重新產生 3D 模型：

```bash
npm run models:cats
npm run models:wear
npm run models:humans
npm run models:decor
npm run models:buildings
npm run models:rooms
```
