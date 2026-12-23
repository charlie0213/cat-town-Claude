// Made by Claude — 產生主畫面圖示（自行繪製，與遊戲同一套平塗配色）。node tools/icons.mjs
import sharp from 'sharp'; import fs from 'node:fs';
const cat = `<g stroke="#8d4a2b" stroke-width="7" transform="translate(0 -24)"><path d="M150 392 Q256 438 362 392 L356 422 Q256 464 156 422 Z" fill="#d98450"/><circle cx="256" cy="442" r="24" fill="#e6bd4f" stroke="#8a6420"/><path d="M238 444 L274 444 M256 446 L256 460" stroke="#8a6420" stroke-width="6" stroke-linecap="round"/></g>
<g stroke="#3a2723" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<path d="M133 236 L126 128 Q127 112 141 119 L214 163 Q256 152 298 163 L371 119 Q385 112 386 128 L379 236 Q396 272 388 312 Q366 398 256 400 Q146 398 124 312 Q116 272 133 236 Z" fill="#6b4a3d"/>
<path d="M150 208 L146 148 L190 174 Q166 188 150 208 Z M362 208 L366 148 L322 174 Q346 188 362 208 Z" fill="#d9a08c" stroke="none"/>
<path d="M256 262 Q222 272 200 306 Q186 342 208 370 Q230 394 256 396 Q282 394 304 370 Q326 342 312 306 Q290 272 256 262 Z" fill="#f4e6d2" stroke="none"/>
<path d="M226 176 L236 214 M256 172 L256 222 M286 176 L276 214" stroke="#4d342c" stroke-width="12" fill="none"/>
<path d="M154 284 Q160 240 196 242 Q228 246 230 288 Q214 312 190 310 Q164 308 154 284 Z M358 284 Q352 240 316 242 Q284 246 282 288 Q298 312 322 310 Q348 308 358 284 Z" fill="#cfd87a"/>
<ellipse cx="196" cy="277" rx="19" ry="26" fill="#2c1c1a" stroke="none"/><ellipse cx="316" cy="277" rx="19" ry="26" fill="#2c1c1a" stroke="none"/><circle cx="203" cy="266" r="8" fill="#fff" stroke="none"/><circle cx="323" cy="266" r="8" fill="#fff" stroke="none"/><circle cx="190" cy="290" r="4" fill="#fff" stroke="none"/><circle cx="310" cy="290" r="4" fill="#fff" stroke="none"/>
<path d="M243 320 Q256 314 269 320 Q266 334 256 337 Q246 334 243 320 Z" fill="#c97f73" stroke-width="5"/><path d="M256 338 Q254 360 228 352 M256 338 Q258 360 284 352" fill="none" stroke-width="6"/>
<path d="M176 330 L110 320 M176 346 L114 354 M336 330 L402 320 M336 346 L398 354" stroke="#f7ead9" stroke-width="5" fill="none"/></g>
`;
const svg = (r, k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${r}" fill="#b9a9d6"/><circle cx="256" cy="270" r="208" fill="#cfc3e4"/><g transform="translate(256 262) scale(${k}) translate(-256 -286)">${cat}</g></svg>`;
fs.mkdirSync('public/icons', { recursive: true }); for (const [n, s, r, k] of [['icon-192', 192, 112, .98], ['icon-512', 512, 112, .98], ['icon-maskable', 512, 0, .78], ['apple-touch-icon', 180, 0, .9]]) await sharp(Buffer.from(svg(r, k)), { density: 300 }).resize(s, s).png({ compressionLevel: 9 }).toFile(`public/icons/${n}.png`); console.log('圖示完成');