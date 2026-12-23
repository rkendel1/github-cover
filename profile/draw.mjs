// The drawings. Everything is made of GitHub's own square. On GitHub it means that something was done. Here it means that
// something was checked. Text in GitHub's voice uses the system's letters. Everything else is drawn as outlines.
import { begin, defs, face, fit, measure, outline } from './type.mjs';
export const THEMES = {
  light: { page: '#ffffff', ink: '#1f2328', quiet: '#59636e', line: '#d1d9e0', g: ['#eff2f5', '#aceebb', '#4ac26b', '#2da44e', '#116329'], add: '#dafbe1', gutter: '#aceebb', hot: '#bc4c00', tip: '#25292e' },
  dark: { page: '#0d1117', ink: '#f0f6fc', quiet: '#9198a1', line: '#3d444d', g: ['#151b23', '#033a16', '#196c2e', '#2ea043', '#56d364'], add: '#12261e', gutter: '#1c4428', hot: '#f4a759', tip: '#3d444d' },
};
const UI = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`, MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`;
const tight = face('sans', { wdth: 62, wght: 640 }), broad = face('sans', { wdth: 118, wght: 440 }), plain = face('sans', { wdth: 88, wght: 480 });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), r1 = (v) => String(Math.round(v * 10) / 10), r4 = (v) => String(+v.toPrecision(5));
const words = (font, s, size, x, y, fill, { end = false, tracking = 0 } = {}) => `<g fill="${fill}">${outline(font, s, size, end ? x - measure(font, s, size, tracking) : x, y, tracking).d}</g>`;
const ui = (s, size, x, y, fill, more = '') => `<text x="${x}" y="${y}" font-family="${UI}" font-size="${size}" fill="${fill}" ${more}>${esc(s)}</text>`;
/** Code keeps its width, whatever font the visitor's system has. */
const mono = (s, size, x, y, fill, more = '') => `<text x="${r1(x)}" y="${r1(y)}" font-family="${MONO}" font-size="${size}" fill="${fill}" textLength="${r1(s.length * size * 0.6)}" lengthAdjust="spacingAndGlyphs" xml:space="preserve" ${more}>${esc(s)}</text>`;
const square = (x, y, s, fill, more = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(s)}" height="${r1(s)}" rx="${r1(s * 0.18)}" fill="${fill}"${more}/>`;
const svg = (w, h, title, body, style = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${style ? `<style>${style}</style>` : ''}${defs()}${body}</svg>\n`;
const lines = (font, s, size, width) => { const out = ['']; for (const w of s.split(' ')) { const t = out.at(-1) ? `${out.at(-1)} ${w}` : w; if (measure(font, t, size) > width && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; };

/** The opening: two sentences, and then a fall. From a year of squares through one day, to a commit that this day does not count, and to one line of it. */
export function opening({ graph, commit, code }, theme, narrow) {
  begin();
  const C = THEMES[theme], W = narrow ? 640 : 1200, title = 'Software was never the destination. Making capability accessible is. Below it, a contribution graph with 8,312 contributions in the last year. The view falls through one square, 21 December 2026, with 22 contributions. Behind it is a commit that is not one of the 22: a coding agent added 10,405 lines the same day. The view stops at one of those lines: case "+": return a + b;';
  let top = '', y = 0;
  const say = narrow ? ['Software was never', 'the destination.'] : ['Software was never the destination.'], big = fit(tight, say[0], W) * 0.99, second = narrow ? 44 : 60;
  y = big * 0.76; for (const l of say) { top += words(tight, l, big, 0, y, C.ink, { tracking: -big * 0.008 }); y += big * 0.9; }
  y += second * (narrow ? 0.18 : 0.02); for (const l of narrow ? ['Making capability', 'accessible is.'] : ['Making capability accessible is.']) { top += words(broad, l, second, 0, y, C.hot); y += second * 1.14; }
  // The window. Its own coordinates start at its corner.
  const Y = Math.round(y - second * 0.4), H = narrow ? 400 : 330, head = narrow ? 58 : 56;
  // 1. The year.
  const cols = narrow ? 27 : 53, last = Math.max(...graph.days.map((d) => d[0])), first = last - cols + 1, left = narrow ? 24 : 66, pitch = (W - left - 24) / cols, s = pitch * 0.85, gy = (H - 7 * pitch) / 2 + (narrow ? 22 : 26);
  const at = (x, row) => [left + (x - first) * pitch, gy + (row - 1) * pitch];
  let year = graph.days.filter((d) => d[0] >= first).map(([x, row, level]) => square(...at(x, row), s, C.g[level])).join('');
  graph.months.forEach(([x, m], i) => { if (x >= first && x < last - 1 && (graph.months[i + 1]?.[0] ?? 99) - x > 2) year += ui(m, 17, r1(at(x, 1)[0]), r1(gy - 12), C.ink); });
  if (!narrow) [['Mon', 2], ['Wed', 4], ['Fri', 6]].forEach(([d, row]) => { year += ui(d, 17, 22, r1(at(0, row)[1] + s * 0.8), C.ink); });
  const ly = gy + 7 * pitch + 28; C.g.forEach((c, i) => { year += square(W - 172 + i * pitch, ly - s * 0.8, s, c); }); year += ui('Less', 17, W - 182, r1(ly), C.quiet, 'text-anchor="end"') + ui('More', 17, W - 168 + 5 * pitch, r1(ly), C.quiet);
  // 2. The commit. Every one of its new lines, in order, with its real indentation and length.
  const n = commit.lines.length, per = narrow ? 104 : 86, wide = (W - 24) / Math.ceil(n / per), step = (H - head - 14) / per, place = (i) => [12 + Math.floor(i / per) * wide, head + 2 + (i % per) * step], k = (wide * 0.88) / 110;
  let d = '', px = 0, py = 0; commit.lines.forEach(([ind, len], i) => { if (!len) return; const [x, yy] = place(i), a = Math.round((x + Math.min(ind, 60) * k) * 10), b = Math.round((yy + step / 2) * 10), l = Math.max(3, Math.round(Math.min(len, 108 - Math.min(ind, 60)) * k * 10)); d += `m${a - px} ${b - py}h${l}`; px = a + l; py = b; });
  const [tx, ty] = place(commit.target), [ind, len] = commit.lines[commit.target], bar = { x: tx + ind * k, y: ty + step / 2, w: len * k };
  const made = `<g transform="scale(.1)"><path d="M0 0${d}" stroke="${theme === 'light' ? C.g[3] : C.g[4]}" stroke-width="${r1(step * 6)}" fill="none"/></g><rect class="t" x="${r1(bar.x)}" y="${r4(bar.y - step * 0.42)}" width="${r4(bar.w)}" height="${r4(step * 0.84)}" fill="${C.hot}"/>`;
  // 3. The line, with its neighbours.
  const size = narrow ? 40 : 62, lead = size * 1.5, mid = head + (H - head) / 2 + 4, gut = narrow ? 0 : 92, tab = 4 * size * 0.6 * (narrow ? 0.2 : 0.5), cx = gut + tab + (narrow ? 14 : 26), full = code.lines[code.at].trim(), cw = size * 0.6;
  let text = ''; code.lines.forEach((l, i) => { const yy = mid + (i - code.at) * lead, hit = i === code.at; if (yy < head + 6 || yy > H + size) return; text += `<g${hit ? '' : ' class="o"'}>${gut ? `<rect x="0" y="${r1(yy - lead * 0.68)}" width="${gut - 10}" height="${r1(lead)}" fill="${C.gutter}"/>${mono(String(code.first + i), 24, 18, yy - 8, C.quiet)}` : ''}${mono(l.trim(), size, cx, yy, C.ink)}</g>`; });
  const from = full.indexOf('a + b'), bx = cx + from * cw - 12, bw = 5 * cw + 14, hook = narrow ? 12 : 18, up = mid - size * 0.98, down = mid + size * 0.36;
  text += `<path class="b" d="M${r1(bx + hook)} ${r1(up)}H${r1(bx)}V${r1(down)}h${hook}M${r1(bx + bw - hook)} ${r1(up)}h${hook}V${r1(down)}h${-hook}" stroke="${C.hot}" stroke-width="${narrow ? 4 : 5}" fill="none"/>`;
  // The camera. It moves towards one point of each layer, and the next layer sits inside that point.
  const T = 9, A = [2.6, 4.5], B = [6, 8.1], q = [at(last, 2)[0] + s / 2, at(last, 2)[1] + s / 2], centre = [W / 2, H / 2], z1 = W / s, z2 = (full.length * cw) / bar.w, into = [cx + (full.length * cw) / 2, mid - size * 0.3], aim = [bar.x + bar.w / 2, bar.y];
  const ease = (v) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2), part = (t, [a, b]) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
  const cam = (v, zoom, focus, end) => { const z = zoom ** v, m = Math.min(1, v * 1.25), c = [focus[0] + (end[0] - focus[0]) * m, focus[1] + (end[1] - focus[1]) * m]; return { z, c }; };
  const put = (z, c, f) => `translate(${r4(c[0] - f[0] * z)}px,${r4(c[1] - f[1] * z)}px) scale(${r4(z)})`;
  const N = 60, when = Array.from({ length: N + 1 }, (_, i) => (i / N) * T), frames = { y: [], m: [], l: [] };
  for (const t of when) {
    const a = cam(part(t, A), z1, q, centre), b = cam(part(t, B), z2, aim, into), pct = `${r1((t / T) * 100)}%`, inner = a.z / z1, inner2 = b.z / z2;
    if (t <= A[1] + 0.2 && t >= A[0] - 0.3) frames.y.push(`${pct}{transform:${put(a.z, a.c, q)}}`);
    if (t >= A[0] - 0.3 && t <= B[1] + 0.2) frames.m.push(`${pct}{transform:${t < B[0] ? put(inner, a.c, centre) : put(b.z, b.c, aim)}}`);
    if (t >= B[0] - 0.3) frames.l.push(`${pct}{transform:${put(inner2, b.c, into)}}`);
  }
  const show = (id, stops) => `@keyframes ${id}{${stops.map(([t, v]) => `${r1((t / T) * 100)}%{opacity:${v}}`).join('')}}`, both = `${T}s linear both`;
  const cap = narrow ? 24 : 26, line = (id, s) => `<g class="${id}">${ui(s, cap, 24, head - 20, C.ink)}</g>`, tip = narrow ? 250 : 318, tipx = Math.min(q[0] - tip / 2, W - tip - 10);
  const style = [`.y,.m,.c1,.c2,.p{opacity:0}`, `@media(prefers-reduced-motion:no-preference){`,
    `.y{animation:y ${both},yo ${both}}.m{animation:m ${both},mo ${both}}.l{animation:l ${both},lo ${both}}.t{animation:to ${both},tf ${both}}.o{animation:oo ${both}}.b{animation:bo ${both}}.p{animation:po ${both}}.c1{animation:c1 ${both}}.c2{animation:c2 ${both}}.c3{animation:c3 ${both}}`,
    `@keyframes y{${frames.y.join('')}}@keyframes m{${frames.m.join('')}}@keyframes l{${frames.l.join('')}}`,
    show('yo', [[0, 1], [A[1] - 0.55, 1], [A[1] - 0.2, 0], [T, 0]]), show('mo', [[0, 0], [A[1] - 1, 0], [A[1] - 0.6, 1], [B[1] - 0.5, 1], [B[1] - 0.15, 0], [T, 0]]), show('lo', [[0, 0], [B[1] - 0.75, 0], [B[1] - 0.4, 1], [T, 1]]),
    `@keyframes tf{0%,${r1(((B[0] + 0.7) / T) * 100)}%{fill:${C.hot}}${r1(((B[1] - 0.75) / T) * 100)}%,100%{fill:${C.add}}}`, show('to', [[0, 0], [A[1] + 0.5, 0], [A[1] + 0.7, 1], [T, 1]]), show('oo', [[0, 1], [B[1] + 0.2, 1], [T, 0.34]]), show('bo', [[0, 0], [B[1] + 0.15, 0], [B[1] + 0.4, 1], [T, 1]]), show('po', [[0, 0], [0.9, 0], [1.1, 1], [A[0], 1], [A[0] + 0.15, 0], [T, 0]]),
    show('c1', [[0, 1], [A[0] + 0.6, 1], [A[0] + 0.9, 0], [T, 0]]), show('c2', [[0, 0], [A[1] - 0.6, 0], [A[1] - 0.3, 1], [B[0] + 0.5, 1], [B[0] + 0.8, 0], [T, 0]]), show('c3', [[0, 0], [B[1] - 0.5, 0], [B[1] - 0.2, 1], [T, 1]]), `}.o{opacity:.34}`].join('');
  const pin = `<g class="p"><rect x="${r1(q[0] - s / 2 - 3)}" y="${r1(q[1] - s / 2 - 3)}" width="${r1(s + 6)}" height="${r1(s + 6)}" rx="6" fill="none" stroke="${C.hot}" stroke-width="3"/><rect x="${r1(tipx)}" y="${r1(q[1] - s / 2 - 52)}" width="${tip}" height="38" rx="8" fill="${C.tip}"/>${ui(graph.day.tip, narrow ? 15 : 18, r1(tipx + tip / 2), r1(q[1] - s / 2 - 27), '#fff', 'text-anchor="middle"')}</g>`;
  const body = `${top}<svg x="0" y="${Y}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><clipPath id="w"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="9"/></clipPath><g clip-path="url(#w)"><rect width="${W}" height="${H}" fill="${C.page}"/>
<g class="y">${year}</g><g class="m"><rect x="0" y="${(H - W) / 2}" width="${W}" height="${W}" rx="${r1(W * 0.18)}" fill="${C.g[1]}"/>${made}</g><g class="l"><rect x="${-W}" y="${-W}" width="${3 * W}" height="${3 * W}" fill="${C.add}"/>${text}</g>${pin}
${line('c1', `${graph.total.toLocaleString('en-US')} contributions in the year to 23 December 2026`)}${line('c2', narrow ? 'Same day, a coding agent: 10,405 new lines' : 'The same day, one commit by a coding agent: 10,405 new lines. It is not one of the 22.')}${line('c3', 'One of the 10,405. Who checks it?')}</g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="9" fill="none" stroke="${C.line}" stroke-width="2"/></svg>`;
  return svg(W, Y + H + 2, title, body, style);
}

const mark = (x, y, s, result, C) => (result === 'past' ? `<rect x="${r1(x + 1.5)}" y="${r1(y + 1.5)}" width="${s - 3}" height="${s - 3}" rx="${r1(s * 0.16)}" fill="none" stroke="${C.hot}" stroke-width="3"/>` : square(x, y, s, C.g[3]));
/** One question of the index, as a strip that can be clicked. A filled square is a change that the tests noticed. */
export function strip({ question, marks, note }, theme, narrow, first) {
  begin();
  const C = THEMES[theme], W = narrow ? 640 : 1200, size = narrow ? 42 : 47, s = narrow ? 24 : 26, gap = 7, room = narrow ? W - 8 : 800, rows = lines(tight, question, size, room), top = first ? 2 : 0;
  const H = (narrow ? 84 : 60) + rows.length * size * 1.08 + top, mid = narrow ? H - 34 : (H - 2 + top) / 2;
  let b = first ? `<rect width="${W}" height="2" fill="${C.line}"/>` : ''; rows.forEach((l, i) => { b += words(tight, l, size, 0, top + (narrow ? 20 : 28) + size * 0.8 + i * size * 1.08, C.ink); });
  const wide = marks.length * (s + gap) - gap, x0 = narrow ? 0 : W - wide - 44;
  marks.forEach((m, i) => { b += mark(x0 + i * (s + gap), mid - s / 2, s, m, C); });
  if (note) b += ui(note, narrow ? 22 : 21, narrow ? 0 : W - 44, r1(mid + 7), C.quiet, narrow ? '' : 'text-anchor="end"');
  b += `<path d="M${W - 20} ${r1(mid - 9)}l9 9l-9 9" stroke="${C.quiet}" stroke-width="3" fill="none"/><rect y="${r1(H - 2)}" width="${W}" height="2" fill="${C.line}"/>`;
  return svg(W, Math.round(H), note ? `${question} ${note}` : `${question} ${marks.filter((m) => m === 'caught').length} changes were noticed, ${marks.filter((m) => m === 'past').length} got past.`, b);
}

/** Every formula of the workbook as one square, where it sits in the sheet. One wrong line lights up a single column. */
export function wall(cells, theme, narrow) {
  begin();
  const C = THEMES[theme], W = narrow ? 640 : 1200, p = narrow ? 41 : 46, s = Math.round(p * 0.84), left = narrow ? 34 : 40, T = narrow ? 128 : 116, col = (c) => c.charCodeAt(0);
  const at = cells.map((c) => { const [, a, n] = /^([A-Z])(\d+)$/.exec(c.cell); return { ...c, col: a, row: +n }; });
  const part = (sheet, x0, y0) => { const own = at.filter((c) => c.sheet === sheet), cols = [...new Set(own.map((c) => c.col))].sort(), rows = own.map((c) => c.row), lo = Math.min(...rows), hi = Math.max(...rows); let b = ''; const pos = (c) => [x0 + (c.row - lo) * p, y0 + cols.indexOf(c.col) * p];
    b += words(plain, sheet, narrow ? 24 : 26, x0, y0 - (narrow ? 34 : 38), C.ink); for (let r = lo; r <= hi; r++) if (true) b += ui(String(r), narrow ? 15 : 17, r1(x0 + (r - lo) * p + s / 2), y0 - 12, C.quiet, 'text-anchor="middle"');
    cols.forEach((c, i) => { b += ui(c, narrow ? 17 : 19, x0 - 12, r1(y0 + i * p + s * 0.66), C.quiet, 'text-anchor="end"'); });
    for (const c of own) { const [x, y] = pos(c); b += square(x, y, s, c.noticed ? C.hot : C.g[3], c.noticed ? ' class="h"' : ''); } return { b, w: (hi - lo + 1) * p, h: cols.length * p, pos }; };
  const o = part('Orders', left, T), k2 = at.find((c) => c.sheet === 'Orders' && c.cell === 'K2'), [kx, ky] = o.pos(k2); let b = o.b, H = T + o.h;
  if (narrow) { const y = H + 190, a = part('Summary', left, y), c = part('Customers', left + 9.6 * p, y); b += a.b + c.b; H = y + Math.max(a.h, c.h); } else { const x = left + o.w + 80, a = part('Summary', x, T), c = part('Customers', x, T + a.h + 96); b += a.b + c.b; }
  b = words(plain, 'One square is one formula of the workbook', narrow ? 26 : 30, 0, narrow ? 30 : 32, C.ink) + b;
  const cy = ky + s + (narrow ? 38 : 44); 
  b += `<path d="M${r1(kx + s / 2)} ${r1(ky + s + 4)}V${r1(cy - 20)}" stroke="${C.hot}" stroke-width="3"/>${words(plain, `K2 should be ${k2['saved in the workbook']}. Now it is ${k2['with + 0.01']}`, narrow ? 24 : 30, left, cy + (narrow ? 4 : 8), C.hot)}`;
  return svg(W, Math.round(Math.max(H, cy + 24) + 6), `${cells.length} squares, one for each formula in the workbook that can be checked. ${cells.filter((c) => c.noticed).length} of them, all in column K of the sheet Orders, changed when one cent was added to every plus. K2 should be ${k2['saved in the workbook']} and became ${k2['with + 0.01']}.`, b,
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
