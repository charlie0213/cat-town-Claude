// Made by Claude — 模型與圖片的內容版本：檔案一改網址就跟著變，瀏覽器不會拿新程式配舊模型
declare const __FILE_VER__: Record<string, string>;
const V: Record<string, string> = typeof __FILE_VER__ === 'undefined' ? {} : __FILE_VER__;
/** 例：models/humans/hair-long-Claude.glb → 加上 ?v=內容雜湊；開發時不加 */
export const ver = (path: string) => V[path] ? `${path}?v=${V[path]}` : path;
