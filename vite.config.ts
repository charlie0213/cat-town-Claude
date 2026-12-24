// Made by Claude — 建置設定：GitHub Pages 子路徑、離線快取與本機測試後端
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

/** 每個模型與縮圖的內容雜湊；只用在正式建置 */
const fileVer = () => Object.fromEntries(['models', 'thumbs']
  .flatMap(d => readdirSync('public/' + d, { recursive: true, encoding: 'utf8' }).map(f => d + '/' + f.split('\\').join('/')))
  .filter(f => /\.(glb|webp)$/.test(f) && !f.startsWith('models/dev/')).sort()
  .map(f => [f, createHash('md5').update(readFileSync('public/' + f)).digest('hex').slice(0, 6)]));

/** 開發時的本機後端：用同一份雲端程式與測試資料庫，方便多裝置測試 */
const mock = (): Plugin => ({
  name: 'cat-town-mock', apply: 'serve', configureServer(s) {
    let core: Promise<any> | null = null; s.middlewares.use('/__mock', (q, r) => { let b = ''; q.on('data', d => { b += d; }); q.on('end', async () => { r.setHeader('content-type', 'application/json'); try { if (!existsSync('dev/mock.ts')) throw new Error('沒有本機後端'); core ??= s.ssrLoadModule('/dev/mock.ts'); const m = await core; const o = await m.handle(q.url ?? '/', q.headers.authorization ? { authorization: q.headers.authorization } : {}, b); r.statusCode = o.status; r.end(o.body); } catch (e) { r.statusCode = 500; r.end(JSON.stringify({ error: String((e as Error).message) })); } }); });
  },
});
export default defineConfig(({ command }) => ({
  define: { /** 建置時間，顯示在設定頁，方便確認是不是新版 */ __BUILT__: JSON.stringify(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Taipei' }).slice(0, 16)), __FILE_VER__: JSON.stringify(command === 'build' ? fileVer() : {}) },
  base: process.env.BASE_PATH ?? '/', build: { target: 'es2022', chunkSizeWarningLimit: 1500, rollupOptions: { output: { manualChunks: (id: string) => id.includes('node_modules/three') ? 'three' : undefined } } },
  plugins: [mock(), VitePWA({
    registerType: 'autoUpdate', injectRegister: false, includeAssets: ['icons/*.png'],
    manifest: { name: '貓咪小鎮', short_name: '貓咪小鎮', description: '專心一會兒，小鎮就亮起一盞燈。Made by Claude', lang: 'zh-Hant-TW', display: 'standalone', orientation: 'any', background_color: '#cfc3e0', theme_color: '#cfc3e0', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] },
    /* 新版下載好就立刻接手；少了這兩項，要關掉所有分頁才會更新 */
    workbox: { skipWaiting: true, clientsClaim: true, globPatterns: ['**/*.{js,css,html,woff2,png}'], globIgnores: ['**/thumbs/**'], maximumFileSizeToCacheInBytes: 4e6, runtimeCaching: [{ urlPattern: /\/(models|thumbs)\/.*\.(glb|webp|json)/, handler: 'CacheFirst', options: { cacheName: 'cat-town-models-2', expiration: { maxEntries: 1500, purgeOnQuotaError: true } } }] },
  })],
}));
