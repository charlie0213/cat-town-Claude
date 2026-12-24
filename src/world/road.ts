// Made by Claude — 碎石路：看四周接了哪些路，決定用直線、彎道、三岔或十字，以及轉幾個 90 度
export type Has = (x: number, z: number) => boolean;
/** 轉 k 個 90 度後，原本朝東的開口依序朝北、西、南 */
const DIR = [[1, 0], [0, -1], [-1, 0], [0, 1]] as const;
/** 回傳模型、方向，以及是否已經跟旁邊的路接上（接上後方向自動決定） */
export function gravel(has: Has, x: number, z: number, r = 0): { id: string; r: number; joined: boolean } {
  const [e, n, w, s] = DIR.map(([a, b]) => has(x + a, z + b)), c = +e + +n + +w + +s;
  if (!c) return { id: 'path-gravel', r, joined: false };
  if (c === 4) return { id: 'path-gravel-x', r: 0, joined: true };
  // 三岔：模型缺口在北側
  if (c === 3) return { id: 'path-gravel-t', r: !n ? 0 : !w ? 1 : !s ? 2 : 3, joined: true };
  // 彎道：模型接東、南
  if (c === 2 && e !== w) return { id: 'path-gravel-l', r: e ? (s ? 0 : 1) : (n ? 2 : 3), joined: true };
  return { id: 'path-gravel', r: e || w ? 0 : 1, joined: true };
}
