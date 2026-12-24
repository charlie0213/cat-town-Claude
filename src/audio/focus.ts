// Made by Claude — 專注時的輕音樂與白噪音：全部即時合成，兩者可以一起播、各自調音量，切到別的分頁也會繼續
import type { AudioBox } from './audio';
export type Tune = 'off' | 'lofi' | 'piano' | 'koto' | 'box';
export type Noise = 'off' | 'town' | 'rain' | 'stream' | 'wave' | 'fire' | 'night' | 'purr' | 'white' | 'brown';
export const TUNES: [Tune, string][] = [['off', '不放音樂'], ['lofi', '午後小店'], ['piano', '窗邊鋼琴'], ['koto', '庭院古箏'], ['box', '星空音樂盒']];
export const NOISES: [Noise, string][] = [['off', '安靜'], ['town', '小鎮的聲音'], ['rain', '雨聲'], ['stream', '小溪'], ['wave', '海浪'], ['fire', '柴火'], ['night', '夏夜蟲鳴'], ['purr', '貓咪呼嚕'], ['white', '白噪音'], ['brown', '低沉噪音']];
export interface Pick { tune: Tune; noise: Noise; tv: number; nv: number }
const KEY = 'cat-town-claude/focus-sound', hz = (n: number) => 440 * Math.pow(2, (n - 69) / 12), rnd = Math.random;
type Voice = 'piano' | 'ep' | 'box';
/** 每種樂器的泛音：[倍數, 音量, 衰減秒數] */
const VOICE: Record<Voice, { p: [number, number, number][]; at: number; len: number }> = {
  piano: { p: [[1, 1, 1.5], [2.001, .42, 1.05], [3.004, .2, .75], [4.01, .1, .5], [5.02, .05, .35], [6.04, .025, .25]], at: .007, len: 4.2 },
  ep: { p: [[1, 1, 1.3], [2, .13, .8], [3, .05, .4], [7.1, .035, .09]], at: .01, len: 3.4 },
  box: { p: [[1, 1, 1.1], [2.76, .16, .5], [5.4, .08, .2], [8.9, .03, .08]], at: .002, len: 3.2 },
};
/** 和弦：第一個是低音，其餘是上方的音 */
const CH: Record<'lofi' | 'piano' | 'box', number[][][]> = {
  lofi: [[[41, 57, 60, 64, 67], [40, 55, 59, 62, 67], [38, 53, 57, 60, 64], [36, 52, 55, 59, 62]], [[38, 53, 57, 60, 64], [43, 53, 57, 59, 64], [36, 52, 55, 59, 62], [45, 55, 59, 60, 64]], [[45, 55, 59, 60, 64], [41, 57, 60, 64, 67], [36, 52, 55, 59, 64], [43, 55, 59, 62, 64]]],
  piano: [[[38, 50, 57, 62, 66], [47, 54, 57, 62, 66], [43, 50, 59, 62, 66], [45, 52, 57, 62, 64]], [[40, 52, 55, 59, 66], [43, 50, 57, 59, 62], [42, 50, 57, 62, 64], [45, 52, 57, 61, 64]], [[43, 50, 59, 62, 66], [45, 52, 57, 61, 64], [42, 54, 57, 61, 64], [47, 54, 57, 62, 66]]],
  box: [[[43, 55, 59, 62, 66], [40, 55, 59, 62, 64], [48, 55, 60, 64, 67], [50, 57, 60, 62, 66]], [[48, 55, 60, 64, 71], [47, 55, 59, 62, 67], [45, 55, 60, 64, 67], [50, 57, 62, 64, 66]]],
};
const SET: Record<Exclude<Tune, 'off'>, { bpm: number; scale: number[]; root: number; dens: number; vol: number }> = { lofi: { bpm: 70, scale: [0, 2, 4, 7, 9], root: 72, dens: .4, vol: .9 }, piano: { bpm: 58, scale: [0, 2, 4, 7, 9], root: 74, dens: .34, vol: 1 }, koto: { bpm: 54, scale: [0, 2, 5, 7, 9], root: 62, dens: .46, vol: 2 }, box: { bpm: 60, scale: [0, 2, 4, 7, 9], root: 79, dens: .42, vol: 2 } };
export class FocusSound {
  pick: Pick = { tune: 'lofi', noise: 'town', tv: .5, nv: .5 }; on = false; private out: GainNode | null = null; private nout: GainNode | null = null; private grp: GainNode | null = null; private src: { s: AudioBufferSourceNode; g: GainNode } | null = null; private notes = new Map<string, AudioBuffer>(); private beat = 0; private nextT = 0; private motif: number[] = []; private prog = 0; private timer = 0; private until = 0; private rung = false; private seq = 0;
  constructor(private au: AudioBox) { try { Object.assign(this.pick, JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* 沒有存過 */ } }
  /** ends：這場專注結束的時間。分頁在背景時，時間到會輕輕敲鈴再停 */
  start(ends: number) { this.until = ends; this.rung = false; if (this.on) return; this.on = true; this.timer = window.setInterval(() => this.tick(), 200); this.apply(); }
  stop() { if (!this.on) return; this.on = false; clearInterval(this.timer); const a = this.au; a.hush(1, 1); a.keep = false; this.fade(this.grp, .8); this.grp = null; this.noise('off'); if (document.hidden) a.ctx?.suspend().catch(() => { }); }
  set(p: Partial<Pick>) { Object.assign(this.pick, p); try { localStorage.setItem(KEY, JSON.stringify(this.pick)); } catch { /* 無痕模式 */ } if (!this.on) return; if (p.tune !== undefined || p.noise !== undefined) this.apply(); else this.level(); }
  private level() { const c = this.au.ctx; if (!c || !this.out) return; this.out.gain.setTargetAtTime(this.pick.tv * 1.5, c.currentTime, .08); this.nout!.gain.setTargetAtTime(this.pick.nv * 1.2, c.currentTime, .08); if (this.pick.noise === 'town') this.au.hush(0, this.pick.nv * 2); }
  private wire(): AudioContext | null { const a = this.au, c = a.ctx; if (!c) return null; if (!this.out) { this.out = c.createGain(); this.nout = c.createGain(); this.out.gain.value = this.nout.gain.value = 0; this.out.connect(a.master); this.nout.connect(a.master); } return c; }
  private fade(g: GainNode | null, s: number) { const c = this.au.ctx; if (!g || !c) return; g.gain.setTargetAtTime(0, c.currentTime, s / 4); setTimeout(() => g.disconnect(), s * 1000 + 400); }
  private cur: Tune = 'off'; private curN: Noise = 'off';
  private apply() { const c = this.wire(); if (!c) return; const p = this.pick; this.au.hush(0, p.noise === 'town' ? p.nv * 2 : 0); this.au.keep = p.tune !== 'off' || p.noise !== 'off'; this.level(); if (this.cur !== p.tune || !this.grp) { this.fade(this.grp, .8); this.grp = null; this.cur = p.tune; if (p.tune !== 'off') { this.group(p.tune); this.nextT = c.currentTime + .25; this.beat = 0; this.motif = []; } } this.noise(p.noise); }
  /** 一首曲子一個群組：換曲時整組淡出 */
  group(t: Tune) { const c = this.au.ctx!, g = this.grp = c.createGain(), f = c.createBiquadFilter(), w = c.createGain(), r = c.createConvolver(); g.gain.value = SET[t as 'lofi'].vol; f.type = 'lowpass'; f.frequency.value = t === 'lofi' ? 2600 : t === 'piano' ? 4200 : 8000; r.buffer = this.au.rev.buffer; w.gain.value = t === 'lofi' ? .1 : .3; g.connect(f); f.connect(this.out!); f.connect(r).connect(w).connect(this.out!); }
  private tick() {
    const c = this.wire(); if (!c) return; if (!this.grp && this.pick.tune !== 'off' || this.curN !== this.pick.noise) this.apply(); if (Date.now() >= this.until && document.hidden) { if (!this.rung) { this.rung = true; this.au.play('bell'); setTimeout(() => this.au.play('bell'), 1800); setTimeout(() => this.au.play('bell'), 3600); this.fade(this.grp, 3); this.noise('off'); setTimeout(() => { if (document.hidden && this.rung) { this.au.keep = false; c.suspend().catch(() => { }); } }, 7000); } return; }
    if (c.state !== 'running' || !this.grp || this.rung) return; this.fill(c.currentTime + (document.hidden ? 3.2 : 1));
  }
  /** 把曲子寫到指定的時間為止 */
  fill(to: number) { const c = this.au.ctx!; if (this.nextT < c.currentTime) this.nextT = c.currentTime + .08; const t = this.cur; if (t === 'off') return; const S = SET[t], e = 30 / S.bpm; while (this.nextT < to) { this.step(t, this.beat, this.nextT, e); this.beat++; this.nextT += e; } }
  // ── 樂器 ──
  private note(v: Voice, n: number) { const k = v + n; let b = this.notes.get(k); if (b) return b; const c = this.au.ctx!, V = VOICE[v], sr = c.sampleRate, f = hz(n), kd = Math.pow(2, (60 - n) / 26), L = Math.floor(sr * Math.min(V.len * Math.min(1.3, kd), 5)); b = c.createBuffer(1, L, sr); const d = b.getChannelData(0); for (const [m, a, dc] of V.p) { const w = 2 * Math.PI * f * m / sr; if (w > 2.6) continue; const k2 = 2 * Math.cos(w), q = Math.exp(-1 / (sr * dc * kd)); let y1 = Math.sin(-w), y2 = Math.sin(-2 * w), g = a; for (let i = 0; i < L; i++) { const y = k2 * y1 - y2; y2 = y1; y1 = y; d[i] += y * g; g *= q; } } if (v === 'piano') { let lp = 0; for (let i = 0; i < sr * .04; i++) { lp += ((rnd() * 2 - 1) - lp) * .12; d[i] += lp * .22 * (1 - i / (sr * .04)); } } const at = V.at * sr, end = sr * .25; for (let i = 0; i < L; i++) d[i] *= Math.min(1, i / at) * Math.min(1, (L - i) / end) * .5; this.notes.set(k, b); return b; }
  private hit(v: Voice, n: number, t: number, a: number, pan = 0) { const c = this.au.ctx!, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.note(v, n); g.gain.value = a * (.9 + rnd() * .2); p.pan.value = pan; s.connect(g).connect(p).connect(this.grp!); s.start(Math.max(c.currentTime, t + (rnd() - .5) * .016)); }
  private pad(n: number, t: number, d: number, a: number) { const c = this.au.ctx!; for (const u of [-5, 5]) { const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = hz(n); o.detune.value = u; f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + d * .4); g.gain.linearRampToValueAtTime(0, t + d * 1.15); o.connect(f).connect(g).connect(this.grp!); o.start(t); o.stop(t + d * 1.15 + .05); } }
  private kick(t: number, a: number) { const c = this.au.ctx!, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(46, t + .1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(this.grp!); o.start(t); o.stop(t + .3); }
  private brush(t: number, a: number, f: number, d: number) { const c = this.au.ctx!, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.au.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(this.grp!); s.start(t, rnd() * 1.5); s.stop(t + d + .02); }
  // ── 編曲：四小節一組和弦，旋律兩小節一個動機，重複、變化、留白 ──
  private step(t: Exclude<Tune, 'off'>, b: number, T: number, e: number) {
    const S = SET[t], i = b % 8, bar = Math.floor(b / 8), sec = bar % 16; if (t === 'lofi' && i % 2) T += e * .18;
    if (i === 0 && bar % 8 === 0) { const n = t === 'koto' ? 1 : CH[t].length; this.prog = bar === 0 ? 0 : (this.prog + 1 + Math.floor(rnd() * (n - 1))) % n; }
    if (i === 0 && bar % 4 === 0) { let p = 2 + Math.floor(rnd() * 3); this.motif = Array.from({ length: 16 }, (_, k) => { if (rnd() > S.dens * (k % 2 ? .7 : 1.25) || k > 13) return -1; p = Math.max(0, Math.min(8, p + [-2, -1, -1, 1, 1, 2][Math.floor(rnd() * 6)])); return p; }); if (this.motif.every(x => x < 0)) this.motif[0] = 4; }
    const deg = (k: number) => S.root + 12 * Math.floor(k / 5) + S.scale[k % 5], k = this.motif[(bar % 2) * 8 + i], sing = sec < 14 && !(bar % 4 === 3 && i > 3) && bar > 0 && k >= 0;
    if (t === 'koto') { const lo = [38, 45, 43, 45][bar % 4]; if (i === 0) { this.au.koto(lo, T, .4, -.2, this.grp!); this.pad(lo + 12, T, e * 8, .012); } if (i === 3) this.au.koto(lo + 7, T, .2, -.1, this.grp!); if (i === 4 && bar % 2) this.au.koto(lo + 12, T, .2, -.1, this.grp!); if (sing || bar === 0 && i === 4) { const n = deg(Math.max(0, k)); this.au.koto(n, T, .3, .2, this.grp!); if (rnd() < .14) this.au.koto(n + 12, T + e * .5, .1, .3, this.grp!); } return; }
    const C = CH[t][this.prog][bar % 4], top = C.slice(1);
    // 強拍的旋律靠向和弦裡的音
    let n = k >= 0 ? deg(k) : 0; if (sing && i % 4 === 0) n = top.flatMap(x => [x + 12, x + 24]).filter(x => x >= S.root - 5 && x <= S.root + 14).sort((x, y) => Math.abs(x - n) - Math.abs(y - n))[0] ?? n;
    if (t === 'lofi') { if (i === 0) { top.forEach((x, j) => this.hit('ep', x, T + j * .018, .14, (j - 1.5) * .15)); this.hit('ep', C[0], T, .34); } if (i === 5 && bar % 2 === 0) top.slice(1).forEach((x, j) => this.hit('ep', x, T + j * .012, .08, (j - 1) * .15)); if (i === 5) this.hit('ep', C[0] + (rnd() < .5 ? 0 : 7), T, .2); if (sec > 1) { if (i === 0 || i === 5 || i === 3 && bar % 4 === 3) this.kick(T, i ? .26 : .36); if (i === 2 || i === 6) this.brush(T, .1, 1500, .17); if (i % 2 || rnd() < .4) this.brush(T, .022 + rnd() * .012, 7000, .05); } if (sing) this.hit('piano', n, T, .17, .2); }
    if (t === 'piano') { const a = [0, 1, 2, 3, 4, 3, 2, 3][i]; if (i === 0) { this.hit('piano', C[0], T, .34, -.2); this.pad(C[1], T, e * 8, .012); } else if (!(sec > 13 && i > 4)) this.hit('piano', C[a], T, .12 + (i === 4 ? .03 : 0), -.12 + a * .06); if (sing) this.hit('piano', n, T, .25, .18); }
    if (t === 'box') { if (i === 0) { this.pad(C[1], T, e * 8, .02); this.pad(C[2], T, e * 8, .015); this.hit('box', C[1] + 12, T, .13, -.2); } if (i === 3 || i === 5) this.hit('box', C[2 + (i === 5 ? 1 : 0)] + 12, T, .08, -.1); if (sing) this.hit('box', n, T, .2, .15); }
  }
  // ── 白噪音 ──
  private noise(k: Noise) { const c = this.au.ctx; if (!c || this.curN === k) return; this.curN = k; const id = ++this.seq; if (this.src) { const o = this.src; o.g.gain.setTargetAtTime(0, c.currentTime, .3); setTimeout(() => { o.s.stop(); o.g.disconnect(); }, 1600); this.src = null; } if (k === 'off' || k === 'town') return; setTimeout(() => { if (id !== this.seq) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = noiseLoop(c, k); s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, .5); s.connect(g).connect(this.nout!); s.start(); this.src = { s, g }; }, 30); }
}
/** 產生一段可以無縫循環的聲音 */
export function noiseLoop(c: BaseAudioContext, k: Exclude<Noise, 'off' | 'town'>): AudioBuffer {
  const sr = c.sampleRate, L = k === 'wave' ? 19 : k === 'purr' ? 8 : 13, N = Math.floor(L * sr), X = Math.floor(sr * .6), out = c.createBuffer(2, N, sr);
  // 兩聲道共用事件（雨滴、柴火爆裂），各自有些微差異
  const ev = (rate: number, f: (t: number, pan: number, put: (i: number, l: number, r: number) => void) => void, E: Float32Array[]) => { for (let q = 0; q < rate * L; q++) f(rnd() * L, rnd(), (i, l, r) => { const j = ((i % N) + N) % N; E[0][j] += l; E[1][j] += r; }); };
  const E = [new Float32Array(N), new Float32Array(N)];
  const ping = (rate: number, f0: () => number, d: () => number, a: () => number, slide = 1) => ev(rate, (t, pn, put) => { const f = f0(), D = d(), A = a() * rnd(), s0 = Math.floor(t * sr), M = Math.floor(D * 5 * sr); let ph = 0; for (let i = 0; i < M; i++) { const u = i / sr; ph += 2 * Math.PI * f * (1 + (slide - 1) * Math.min(1, u / (D * 3))) / sr; const v = Math.sin(ph) * Math.exp(-u / D) * Math.min(1, i / 40) * A; put(s0 + i, v * (1 - pn * .7), v * (.3 + pn * .7)); } }, E);
  const snap = (rate: number, a: number) => ev(rate, (t, pn, put) => { const s0 = Math.floor(t * sr), D = .0012 + rnd() * .005, A = a * Math.pow(rnd(), 2.5), M = Math.floor(D * 6 * sr); let lp = 0; for (let i = 0; i < M; i++) { lp += ((rnd() * 2 - 1) - lp) * .5; const v = lp * Math.exp(-i / sr / D) * A; put(s0 + i, v * (1 - pn * .6), v * (.4 + pn * .6)); } }, E);
  if (k === 'rain') ping(26, () => 1400 + rnd() * 2600, () => .006 + rnd() * .012, () => .16); if (k === 'stream') ping(17, () => 380 + rnd() * 900, () => .018 + rnd() * .03, () => .2, 1.5); if (k === 'fire') { snap(11, 1.3); snap(1.1, 2); }
  if (k === 'night') for (const [f, per, pn] of [[4250, .62, .2], [3650, .9, .85], [4800, 1.37, .55]]) { const n = Math.floor(L / per), P = L / n; for (let q = 0; q < n; q++) for (let j = 0; j < 4; j++) { const s0 = Math.floor((q * P + j * .045 + rnd() * .004) * sr), M = Math.floor(.032 * sr); for (let i = 0; i < M; i++) { const v = Math.sin(2 * Math.PI * f * i / sr) * Math.sin(Math.PI * i / M) * .05, o = (s0 + i) % N; E[0][o] += v * (1 - pn); E[1][o] += v * pn; } } }
  for (let ch = 0; ch < 2; ch++) {
    const a = new Float32Array(N + X); let b0 = 0, b1 = 0, b2 = 0, br = 0, l1 = 0, l2 = 0, h1 = 0;
    for (let i = 0; i < N + X; i++) {
      const w = rnd() * 2 - 1, t = i / sr, u = 2 * Math.PI * t / L; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; const pink = (b0 + b1 + b2 + w * .1848) * .16; br = (br + .02 * w) / 1.02; const brown = br * 3; let v = 0;
      if (k === 'white') { l1 += (w - l1) * .62; v = l1 * .3; } else if (k === 'brown') v = brown * .8;
      else if (k === 'rain') { h1 += (pink - h1) * .06; l1 += (pink - h1 - l1) * .55; v = l1 * (.9 + .12 * Math.sin(u * 2 + ch)) + brown * .14; }
      else if (k === 'stream') { l1 += (w - l1) * (.09 + .03 * Math.sin(u * 7 + ch) + .02 * Math.sin(u * 17)); l2 += (l1 - l2) * .02; v = (l1 - l2) * .55 + brown * .1; }
      else if (k === 'wave') { const s = Math.pow(.5 + .5 * Math.sin(u * 2 - 1.2 + ch * .16), 2.4) * .8 + Math.pow(.5 + .5 * Math.sin(u * 3 + 1.4), 4) * .35; l1 += (w - l1) * (.03 + .2 * s); v = l1 * (.12 + s * .75) + brown * .22; }
      else if (k === 'fire') v = brown * (.34 + .12 * Math.sin(u * 5 + ch) + .08 * Math.sin(u * 11)) + pink * .05;
      else if (k === 'night') { l1 += (pink - l1) * .12; v = l1 * .12; }
      else if (k === 'purr') { const br2 = .62 + .38 * Math.sin(2 * Math.PI * t / 2), f = 25; l1 += (w - l1) * .035; l2 += (l1 - l2) * .06; v = l2 * (.18 + Math.pow(.5 + .5 * Math.sin(2 * Math.PI * f * t), 2)) * br2 * 4.2; }
      a[i] = v;
    }
    const d = out.getChannelData(ch); for (let i = 0; i < N; i++) { let v = a[i]; if (i < X) { const q = i / X; v = v * Math.sqrt(q) + a[N + i] * Math.sqrt(1 - q); } d[i] = v + E[ch][i]; }
  }
  // 各種聲音調到差不多的響度
  let r = 0, pk = 0; for (let ch = 0; ch < 2; ch++) { const d = out.getChannelData(ch); for (let i = 0; i < N; i++) { r += d[i] * d[i]; pk = Math.max(pk, Math.abs(d[i])); } } r = Math.sqrt(r / N / 2); const m = Math.min((k === 'fire' || k === 'night' ? .05 : k === 'white' ? .06 : .085) / r, .85 / pk); for (let ch = 0; ch < 2; ch++) { const d = out.getChannelData(ch); for (let i = 0; i < N; i++) d[i] *= m; } return out;
}
