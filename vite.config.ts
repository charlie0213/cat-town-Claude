// Made by Claude — 建置設定：GitHub Pages 子路徑、離線快取與本機測試後端
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { existsSync } from 'node:fs';

/** 開發時的本機後端：用同一份雲端程式與測試資料庫，方便多裝置測試 */
const mock = (): Plugin => ({
  name: 'cat-town-mock', apply: 'serve', configureServer(s) {
    let core: Promise<any> | null = null; s.middlewares.use('/__mock/game', (q, r) => { let b = ''; q.on('data', d => { b += d; }); q.on('end', async () => { r.setHeader('content-type', 'application/json'); try { if (!existsSync('dev/mock.ts')) throw new Error('沒有本機後端'); core ??= s.ssrLoadModule('/dev/mock.ts'); const m = await core; const o = await m.handle((q.headers.authorization ?? '').replace('Bearer ', ''), JSON.parse(b || '{}')); r.statusCode = o.status; r.end(JSON.stringify(o.body)); } catch (e) { r.statusCode = 500; r.end(JSON.stringify({ error: String((e as Error).message) })); } }); });
  },
});
export default defineConfig({
  base: process.env.BASE_PATH ?? '/', build: { target: 'es2022', chunkSizeWarningLimit: 1500, rollupOptions: { output: { manualChunks: (id: string) => id.includes('node_modules/three') ? 'three' : id.includes('@supabase') ? 'supabase' : undefined } } },
  plugins: [mock(), VitePWA({
    registerType: 'autoUpdate', injectRegister: false, includeAssets: ['icons/*.png'],
    manifest: { name: '貓咪小鎮', short_name: '貓咪小鎮', description: '專心一會兒，小鎮就亮起一盞燈。Made by Claude', lang: 'zh-Hant-TW', display: 'standalone', orientation: 'any', background_color: '#cfc3e0', theme_color: '#cfc3e0', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] },
    workbox: { globPatterns: ['**/*.{js,css,html,woff2,png}'], globIgnores: ['**/thumbs/**'], maximumFileSizeToCacheInBytes: 4e6, navigateFallbackDenylist: [/^\/functions/], runtimeCaching: [{ urlPattern: /\/(models|thumbs)\/.*\.(glb|webp|json)/, handler: 'StaleWhileRevalidate', options: { cacheName: 'cat-town-models', expiration: { maxEntries: 900, purgeOnQuotaError: true } } }] },
  })],
});
