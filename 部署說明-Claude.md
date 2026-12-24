<!-- Made by Claude -->
# 部署說明

網站分成兩部分：

| 部分 | 放在哪裡 | 沒設定時 |
| --- | --- | --- |
| 遊戲網頁與 3D 模型 | GitHub Pages | 不能玩 |
| 登入、雲端存檔、伺服器計時、抽獎、好友 | Supabase | 遊戲仍可玩，只有訪客模式 |

更新 `main` 分支後，GitHub 會自動測試、建置並發布，不用手動上傳。

## 一、GitHub Pages

1. 專案頁 **Settings → Pages → Build and deployment**，Source 選 **GitHub Actions**。
2. 推送到 `main`，或到 **Actions → 測試並發布 → Run workflow** 手動執行。
3. 網址是 `https://你的帳號.github.io/cat-town-Claude/`。

免費帳號的 GitHub Pages 需要公開的專案。

## 二、Supabase（登入與雲端存檔）

選 Supabase 的理由：它同時有成熟的登入服務、PostgreSQL 資料庫、逐列存取規則和後端函式，免費方案就能用。Firebase 也可行，但它的後端函式需要改用付費的 Blaze 方案。

### 1. 建立專案

1. 到 [supabase.com](https://supabase.com) 註冊並建立新專案，名稱建議 `cat-town-claude`，地區選離玩家近的（例如 Tokyo）。
2. 資料庫密碼自己保管，不要貼到這個專案或任何對話裡。

### 2. 建立資料表與存取規則

1. 左側 **SQL Editor**，新增一個查詢。
2. 把 [`supabase/migrations/20261224000000_init.sql`](supabase/migrations/20261224000000_init.sql) 的內容整份貼上，按 **Run**。

### 3. 部署後端函式

1. 左側 **Edge Functions → Deploy a new function → Via Editor**。
2. 函式名稱填 `game`（要完全一樣）。
3. 把 [`supabase/functions/game/index.ts`](supabase/functions/game/index.ts) 整份貼上，按 **Deploy function**。
4. JWT 驗證（Verify JWT）維持開啟。

函式需要的金鑰由 Supabase 自動提供，不必自己填。

> 之後若改了遊戲規則（`src/engine`、`src/data`）或 `backend/`，先執行 `npm run build:edge`，再把新的 `index.ts` 貼上重新部署。自動測試會檢查打包檔是不是最新的。

### 4. 設定網址

**Authentication → URL Configuration**：

- **Site URL**：`https://你的帳號.github.io/cat-town-Claude/`
- **Redirect URLs**：加入同一個網址。要在自己電腦測試時，再加 `http://localhost:5199/`。

### 5. Email 登入

遊戲用信箱驗證碼登入，不使用密碼，所以沒有密碼會外洩。

1. **Authentication → Email Templates**，修改 **Magic link or OTP** 與 **Confirm sign up** 兩個範本，內容要包含 `{{ .Token }}`，例如：

   ```html
   <h2>貓咪小鎮的驗證碼</h2>
   <p>{{ .Token }}</p>
   <p>一小時內有效。如果不是你本人操作，請忽略這封信。</p>
   ```

2. **一定要設定自己的寄信服務（SMTP）**。Supabase 內建的寄信每小時只有 2 封，而且只寄給專案成員。到 **Authentication → Emails → SMTP Settings** 填入寄信服務提供的主機、帳號與密碼。
   - 有自己的網域：可用 Resend 等服務。
   - 沒有網域：可用一個遊戲專用的 Gmail 開啟兩步驟驗證後產生「應用程式密碼」，主機 `smtp.gmail.com`、連接埠 `465`。這個方式我還沒有實際測試過。

### 6. Google 登入

1. [Google Cloud Console](https://console.cloud.google.com) 建立專案，到 **Google Auth Platform** 填好應用程式名稱與聯絡信箱。
2. **Clients → Create client → Web application**。
3. 在 Supabase 的 **Authentication → Providers → Google** 頁面複製 Callback URL，貼到 Google 的 **Authorized redirect URIs**。
4. 把 Google 給的 Client ID 與 Client Secret 填回 Supabase 同一頁並啟用。Client Secret 只能放在 Supabase，不能放進 GitHub。

### 7. 讓網站連上 Supabase

GitHub 專案頁 **Settings → Secrets and variables → Actions → Variables**，新增兩個變數：

| 名稱 | 內容 |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase 專案網址，例如 `https://xxxx.supabase.co` |
| `VITE_SUPABASE_KEY` | **Publishable key**（`sb_publishable_` 開頭） |

然後到 **Actions** 重新執行一次「測試並發布」。這兩個值本來就會出現在網頁裡，可以公開；真正的保護在資料庫存取規則與後端函式。

**絕對不要**把 `sb_secret_…`、`service_role`、資料庫密碼、SMTP 密碼或 Google Client Secret 放進 GitHub 或前端程式。

### 8. 檢查

1. 開啟網站 → 設定 → 登入，用信箱收驗證碼。
2. 開始一次 15 分鐘的專注，看到「可以放心離開」後關掉網頁。
3. 用另一台裝置登入同一個帳號，應該看到同一場專注。
4. 用另一個帳號登入，應該看不到前一個帳號的任何資料。

## 三、免費方案的限制

2026 年 12 月 24 日查詢的內容，實際以官網為準。

| 服務 | 免費方案 | 對這個遊戲的影響 |
| --- | --- | --- |
| GitHub Pages | 網站最多 1 GB，每月約 100 GB 流量 | 模型合計約 143 MB，只在需要時下載，並會存在玩家的瀏覽器 |
| Supabase | 資料庫 500 MB、每月 5 萬名活躍使用者、每月 50 萬次函式呼叫、每月 5 GB 流量 | 一份存檔只有幾十 KB，個人與朋友使用綽綽有餘 |
| Supabase | **連續一週沒有使用會暫停**，沒有自動備份，最多 2 個使用中的專案 | 暫停後要到後台按恢復；進度不會消失 |

Supabase 付費方案每月 25 美元起，不會暫停並有每日備份。沒有升級就不會產生費用。

來源：[Supabase 價格](https://supabase.com/pricing)、[SMTP 說明](https://supabase.com/docs/guides/auth/auth-smtp)、[GitHub Pages 限制](https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits)。

## 四、在自己的電腦執行

需要 Node.js 22 以上。

```bash
npm ci          # 安裝套件
npm run dev     # 開發伺服器
npm test        # 規則、抽獎機率、後端與權限測試
npm run build   # 建置正式版到 dist/
```

不想連真正的 Supabase，也能測試登入與雲端：開發伺服器網址後面加 `?mock`，會使用本機的測試資料庫（PGlite）與同一份後端程式。

重新產生 3D 模型：

```bash
npm run models:cats
npm run models:wear
npm run models:humans
npm run models:decor
npm run models:buildings
npm run models:rooms
```
