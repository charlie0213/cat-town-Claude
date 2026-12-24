// Made by Claude — 把後端與規則打包成 cloudflare/dist/_worker.js，供 Cloudflare Pages 部署。npm run build:api
import { build } from 'esbuild';
const out = 'cloudflare/dist/_worker.js', r = await build({ entryPoints: ['backend/worker.ts'], outfile: out, bundle: true, format: 'esm', target: 'es2022', minify: true, charset: 'utf8', metafile: true, banner: { js: '// Made by Claude' } });
console.log(out, (Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(0) + ' KB');
