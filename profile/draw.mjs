// The drawings. Everything is made of GitHub's own square. On GitHub it means that something was done. Here it means that
// something was checked. Text in GitHub's voice uses the system's letters. Everything else is drawn as outlines.
import { begin, defs, face, fit, measure, outline } from './type.mjs';
export const THEMES = {
  light: { page: '#ffffff', ink: '#1f2328', quiet: '#59636e', line: '#d1d9e0', g: ['#eff2f5', '#aceebb', '#4ac26b', '#2da44e', '#116329'], add: '#dafbe1', gutter: '#aceebb', hot: '#bc4c00', tip: '#25292e', brick: '#59636e', mortar: '#ffffff' },
  dark: { page: '#0d1117', ink: '#f0f6fc', quiet: '#9198a1', line: '#3d444d', g: ['#151b23', '#033a16', '#196c2e', '#2ea043', '#56d364'], add: '#12261e', gutter: '#1c4428', hot: '#f4a759', tip: '#3d444d', brick: '#3d444d', mortar: '#f0f6fc' },
};
const UI = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;
export const tight = face('sans', { wdth: 62, wght: 640 }), broad = face('sans', { wdth: 118, wght: 440 }), plain = face('sans', { wdth: 88, wght: 480 });
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), r1 = (v) => String(Math.round(v * 10) / 10), r4 = (v) => String(+v.toPrecision(5));
export const words = (font, s, size, x, y, fill, { end = false, tracking = 0 } = {}) => `<g fill="${fill}">${outline(font, s, size, end ? x - measure(font, s, size, tracking) : x, y, tracking).d}</g>`;
export const ui = (s, size, x, y, fill, more = '') => `<text x="${x}" y="${y}" font-family="${UI}" font-size="${size}" fill="${fill}" ${more}>${esc(s)}</text>`;
export const square = (x, y, s, fill, more = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(s)}" height="${r1(s)}" rx="${r1(s * 0.18)}" fill="${fill}"${more}/>`;
export const svg = (w, h, title, body, style = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${style ? `<style>${style}</style>` : ''}${defs()}${body}</svg>\n`;
export const lines = (font, s, size, width) => { const out = ['']; for (const w of s.split(' ')) { const t = out.at(-1) ? `${out.at(-1)} ${w}` : w; if (measure(font, t, size) > width && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; };

/** Every formula of the workbook as one square, where it sits in the sheet. One wrong line lights up a single column. */
export function wall(cells, theme, narrow) {
  begin();
  const C = THEMES[theme], W = narrow ? 640 : 1200, p = narrow ? 41 : 46, s = Math.round(p * 0.84), left = narrow ? 34 : 40, T = narrow ? 128 : 116, col = (c) => c.charCodeAt(0);
  const at = cells.map((c) => { const [, a, n] = /^([A-Z])(\d+)$/.exec(c.cell); return { ...c, col: a, row: +n }; });
  const part = (sheet, x0, y0) => { const own = at.filter((c) => c.sheet === sheet), cols = [...new Set(own.map((c) => c.col))].sort(), rows = own.map((c) => c.row), lo = Math.min(...rows), hi = Math.max(...rows); let b = ''; const pos = (c) => [x0 + (c.row - lo) * p, y0 + cols.indexOf(c.col) * p];
    b += words(plain, sheet, narrow ? 24 : 26, x0, y0 - (narrow ? 34 : 38), C.ink); for (let r = lo; r <= hi; r++) if (true) b += ui(String(r), narrow ? 15 : 17, r1(x0 + (r - lo) * p + s / 2), y0 - 12, C.quiet, 'text-anchor="middle"');
    cols.forEach((c, i) => { b += ui(c, narrow ? 17 : 19, x0 - 12, r1(y0 + i * p + s * 0.66), C.quiet, 'text-anchor="end"'); });
    for (const c of own) { const [x, y] = pos(c); b += square(x, y, s, c.changed ? C.hot : C.g[3], c.changed ? ' class="h"' : ''); } return { b, w: (hi - lo + 1) * p, h: cols.length * p, pos }; };
  const o = part('Orders', left, T), k2 = at.find((c) => c.sheet === 'Orders' && c.cell === 'K2'), [kx, ky] = o.pos(k2); let b = o.b, H = T + o.h;
  if (narrow) { const y = H + 190, a = part('Summary', left, y), c = part('Customers', left + 9.6 * p, y); b += a.b + c.b; H = y + Math.max(a.h, c.h); } else { const x = left + o.w + 80, a = part('Summary', x, T), c = part('Customers', x, T + a.h + 96); b += a.b + c.b; }
  b = words(plain, 'One square is one formula of the workbook', narrow ? 26 : 30, 0, narrow ? 30 : 32, C.ink) + b;
  const cy = ky + s + (narrow ? 38 : 44); 
  b += `<path d="M${r1(kx + s / 2)} ${r1(ky + s + 4)}V${r1(cy - 20)}" stroke="${C.hot}" stroke-width="3"/>${words(plain, `K2 should be ${k2['saved in the workbook']}. Now it is ${k2['with + 0.01']}`, narrow ? 24 : 30, left, cy + (narrow ? 4 : 8), C.hot)}`;
  return svg(W, Math.round(Math.max(H, cy + 24) + 6), `${cells.length} squares, one for each formula in the workbook that can be checked. ${cells.filter((c) => c.changed).length} of them, all in column K of the sheet Orders, changed when one cent was added to every plus. K2 should be ${k2['saved in the workbook']} and became ${k2['with + 0.01']}.`, b,
    `@media(prefers-reduced-motion:no-preference){.h{animation:h 1.2s 1s ease-in-out backwards}}@keyframes h{from{fill:${C.g[3]}}}`);
}

/** The same decision, seen twice: as the program reports it, and as the model gave it. Like the language bar of a repository. */
export function mass(theme, narrow) {
  begin();
  const C = THEMES[theme], W = narrow ? 640 : 1200, h = narrow ? 34 : 38, big = narrow ? 30 : 36, small = narrow ? 21 : 23; let y = big, b = '';
  const bar = (id, y0, parts) => { let x = 0; const inner = parts.map(([v, c]) => { const r = `<rect x="${r1(x * W)}" y="${y0}" width="${r1(v * W - (x + v < 0.999 ? 3 : 0))}" height="${h}" fill="${c}"/>`; x += v; return r; }).join(''); return `<clipPath id="${id}"><rect y="${y0}" width="${W}" height="${h}" rx="${h / 2}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const key = (x, y0, c, bold, rest) => `<circle cx="${x + 7}" cy="${y0 - 7}" r="7" fill="${c}"/>${ui(bold, small, x + 22, y0, C.ink, 'font-weight="600"')}${ui(rest, small, r1(x + 22 + bold.length * small * 0.6 + 8), y0, C.quiet)}`;
  b += words(tight, 'What the program says', big, 0, y, C.ink); y += 18; b += bar('a', y, [[0.51, C.g[3]], [0.49, C.g[1]]]); y += h + 34; b += key(0, y, C.g[3], 'Yes', '51%') + key(narrow ? 190 : 220, y, C.g[1], 'No', '49%');
  y += narrow ? 72 : 84; b += words(tight, 'What the model was about to say', big, 0, y, C.ink); y += 18; b += bar('b', y, [[0.0918, C.g[3]], [0.0882, C.g[1]], [0.82, C.hot]]); y += h + 34; b += key(0, y, C.g[3], 'Yes', '9%') + key(narrow ? 190 : 220, y, C.g[1], 'No', '9%') + key(narrow ? 360 : 440, y, C.hot, narrow ? 'Neither' : 'Neither of them', '82%');
  return svg(W, y + 14, 'Two bars. In the first, the program reports yes with 51% and no with 49%. In the second, the same numbers as shares of everything that the model could have said next: yes 9%, no 9%, and neither of them 82%.', b);
}
