// Made by Claude — 把後端與規則打包成一個檔案，可直接貼到 Supabase 網頁編輯器或用 CLI 部署
import { build } from 'esbuild'; import fs from 'node:fs';
const ver = JSON.parse(fs.readFileSync('node_modules/@supabase/supabase-js/package.json', 'utf8')).version, out = 'supabase/functions/game/index.ts';
const r = await build({ entryPoints: ['backend/edge.ts'], bundle: true, format: 'esm', target: 'es2022', minifySyntax: true, minifyWhitespace: true, charset: 'utf8', write: false, banner: { js: '// Made by Claude — 自動產生，請勿直接修改；原始碼在 backend/ 與 src/engine/，用 npm run build:edge 重新產生\n// @ts-nocheck' }, plugins: [{ name: 'npm', setup(b) { b.onResolve({ filter: /^@supabase\/supabase-js$/ }, () => ({ path: 'npm:@supabase/supabase-js@' + ver, external: true })); } }] });
fs.mkdirSync('supabase/functions/game', { recursive: true }); const text = r.outputFiles[0].text; const old = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
if (process.argv.includes('--check')) { if (old !== text) { console.error('後端打包檔不是最新，請執行 npm run build:edge'); process.exit(1); } console.log('後端打包檔是最新的'); } else { fs.writeFileSync(out, text); console.log(out, (text.length / 1024).toFixed(0) + ' KB'); }
