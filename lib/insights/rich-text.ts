/** 12TMMS document schema. Only these structured fields reach the renderer. */
export type RichNode = string | {
  tag: string; children?: RichNode[]; style?: Record<string, string>; imageRow?: true;
  href?: string; photo?: number; width?: number; caption?: string;
  align?: 'left' | 'center' | 'right'; layout?: 'block' | 'wrap-left' | 'wrap-right';
};
const tags = new Set(['p','div','h2','h3','h4','span','strong','b','em','i','u','s','strike','sub','sup','blockquote','ul','ol','li','br','hr','table','thead','tbody','tr','td','th','a','img']);
const fonts = ['sans-serif', 'serif', 'monospace'];
const sizes = ['12px','14px','16px','18px','20px','24px','32px','48px'];
export function safeRichLink(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length > 2000) return;
  try { const url = new URL(value); if (['https:', 'http:', 'mailto:'].includes(url.protocol)) return url.href; } catch { /* Invalid links are discarded. */ }
}
export function normalizeRichDocument(value: unknown, imageCount: number): RichNode[] {
  let count = 0, length = 0;
  const invalid = (): never => { throw new Error('본문 서식이 올바르지 않습니다.'); };
  function walk(nodes: unknown, depth: number): RichNode[] {
    if (!Array.isArray(nodes) || depth > 20) return invalid();
    return nodes.map((node: unknown): RichNode => {
      if (++count > 3000) return invalid();
      if (typeof node === 'string') { length += node.length; if (length > 100000 || node.includes('\0')) return invalid(); return node; }
      if (!node || typeof node !== 'object' || Array.isArray(node)) return invalid();
      const n = node as Record<string, unknown>;
      if (typeof n.tag !== 'string' || !tags.has(n.tag)) return invalid();
      const out: Exclude<RichNode, string> = { tag: n.tag };
      if (n.imageRow !== undefined) {
        if (n.tag !== 'div' || n.imageRow !== true || !Array.isArray(n.children) || !n.children.length || n.children.length > 6 || n.children.some(c => !c || c.tag !== 'img')) return invalid();
        out.imageRow = true;
      }
      if (n.style && typeof n.style === 'object' && !Array.isArray(n.style)) {
        const style: Record<string,string> = {};
        for (const [key,v] of Object.entries(n.style)) {
          if (typeof v !== 'string') continue;
          if ((['color','backgroundColor'].includes(key) && /^#[\da-f]{6}$/i.test(v)) || (key === 'textAlign' && ['left','center','right','justify'].includes(v)) || (key === 'fontFamily' && fonts.includes(v)) || (key === 'fontSize' && sizes.includes(v))) style[key] = v;
        }
        if (Object.keys(style).length) out.style = style;
      }
      if (n.tag === 'a' || n.tag === 'img') { const href = safeRichLink(n.href); if (href) out.href = href; }
      if (n.tag === 'img') {
        if (typeof n.photo !== 'number' || !Number.isInteger(n.photo) || n.photo < 0 || n.photo >= imageCount) return invalid();
        out.photo = n.photo;
        if (n.width !== undefined) { if (typeof n.width !== 'number' || !Number.isInteger(n.width) || n.width < 20 || n.width > 100) return invalid(); out.width = n.width; }
        if (n.caption !== undefined) { if (typeof n.caption !== 'string' || n.caption.length > 300 || n.caption.includes('\0')) return invalid(); out.caption = n.caption; }
        if (n.align !== undefined) { if (!['left','center','right'].includes(String(n.align))) return invalid(); out.align = n.align as typeof out.align; }
        if (n.layout !== undefined) { if (!['block','wrap-left','wrap-right'].includes(String(n.layout))) return invalid(); out.layout = n.layout as typeof out.layout; }
      } else if (!['br','hr'].includes(n.tag)) out.children = walk(n.children ?? [], depth + 1);
      return out;
    });
  }
  const blank = (n: RichNode): boolean => typeof n === 'string' ? !n.trim() : n.tag === 'br' || (['p','div','span'].includes(n.tag) && (n.children || []).every(blank));
  function flow(nodes: RichNode[]): RichNode[] {
    const flat = nodes.flatMap(n => {
      if (typeof n === 'string' || !n.children) return [n];
      const children = flow(n.children), meaningful = children.filter(c => !blank(c));
      if (!n.imageRow && ['p','div','span'].includes(n.tag) && meaningful.length === 1 && typeof meaningful[0] !== 'string' && meaningful[0].tag === 'img') return meaningful;
      return [{ ...n, children }];
    });
    return flat.filter((n,i) => {
      if (!blank(n)) return true;
      let previous = i - 1; while (previous >= 0 && blank(flat[previous])) previous--;
      const image = flat[previous];
      return !(typeof image !== 'string' && image?.tag === 'img' && image.layout?.startsWith('wrap-') && flat.slice(i + 1).some(next => !blank(next)));
    });
  }
  return flow(walk(value, 0));
}
export function richPlainText(nodes: RichNode[]): string {
  return nodes.map(n => typeof n === 'string' ? n : n.tag === 'br' ? '\n' : n.tag === 'img' ? (n.caption ? n.caption + '\n' : '') : richPlainText(n.children || []) + (['p','div','h2','h3','h4','li','blockquote','tr'].includes(n.tag) ? '\n' : '')).join('');
}
export function richPhotoIndices(nodes: RichNode[]): number[] {
  return nodes.flatMap(n => typeof n === 'string' ? [] : n.tag === 'img' ? [n.photo!] : richPhotoIndices(n.children || []));
}
