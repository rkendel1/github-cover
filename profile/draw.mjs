// The plates. Each shows what one repository proves, the test that shows it, and what happens when one line of it is broken.
import { good } from './state.mjs';
import { begin, defs, face, fit, measure, outline, plain, said, wide } from './type.mjs';
const C = { ground: '#0f1f1a', line: '#3a544b', text: '#eceee4', quiet: '#a3b5ac', thread: '#f4a759' };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const path = (d, fill, more = '') => `<g fill="${fill}"${more}>${d}</g>`;
const text = (font, s, size, x, y, fill, { end = false, tracking = 0 } = {}) =>
  path(outline(font, s, size, end ? x - measure(font, s, size, tracking) : x, y, tracking).d, fill);
const wrap = (font, s, size, width) => {
  const lines = ['']; for (const w of s.split(' ')) { const t = lines.at(-1) ? `${lines.at(-1)} ${w}` : w; if (measure(font, t, size) > width && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = t; } return lines;
};
const svg = (w, h, title, body, style = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${style ? `<style>${style}</style>` : ''}${defs()}<rect width="${w}" height="${h}" fill="${C.ground}"/>${body}</svg>\n`;

/** The opening plate, in the look of the site: two statements, and a gap in a line where a visitor's own words go. */
export function header(narrow) {
  begin();
  const W = narrow ? 640 : 1200, M = narrow ? 32 : 48, tight = face('sans', { wdth: 62, wght: 640 }), broad = face('sans', { wdth: 118, wght: 440 });
  const title = 'Software was never the destination. Making capability accessible is. Cross-examine me.', big = fit(tight, 'Software was never', W - 2 * M - (narrow ? 0 : 190)), second = narrow ? 40 : 50, ask = narrow ? 58 : 76;
  let b = '', y = M + big * 0.78;
  for (const l of ['Software was never', 'the destination.']) { b += text(tight, l, big, M - big * 0.02, y, C.text, { tracking: -big * 0.012 }); y += big * 0.88; }
  y += second * (narrow ? 0.15 : 0.02); for (const l of narrow ? ['Making capability', 'accessible is.'] : ['Making capability accessible is.']) { b += text(broad, l, second, M, y, C.thread); y += second * 1.12; }
  y += narrow ? 72 : 78; const x = M + 24, width = measure(tight, 'Cross-examine me.', ask), top = y - ask * 0.92, end = y + ask * 0.3, right = x + width + 40, hook = 16;
  b += text(tight, 'Cross-examine me.', ask, x, y, C.text);
  b += `<path d="M${M + hook} ${top}H${M + 2}V${end}h${hook - 2}M${right - hook} ${top}h${hook}V${end}h-${hook}" stroke="${C.thread}" stroke-width="4" fill="none"/><path class="c" d="M${x + width + 12} ${top + 14}V${end - 14}" stroke="${C.thread}" stroke-width="4"/>`;
  return svg(W, Math.round(end + M), title, b, '.c{animation:c 1.2s steps(1) 4}@keyframes c{50%{opacity:0}}@media(prefers-reduced-motion:reduce){.c{animation:none}}');
}

const tick = (x, y, r) => `<path d="M${x - r} ${y}l${r * 0.75} ${r * 0.8}l${r * 1.3} ${-r * 1.6}" stroke="${C.thread}" stroke-width="4" fill="none"/>`;
const cross = (x, y, r) => `<path d="M${x - r * 0.8} ${y - r * 0.8}l${1.6 * r} ${1.6 * r}M${x + r * 0.8} ${y - r * 0.8}l${-1.6 * r} ${1.6 * r}" stroke="${C.thread}" stroke-width="4"/>`;
const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 0.72}" stroke="${C.quiet}" stroke-width="3.5" fill="none"/>`;
export function proofPlate(proof, result, narrow) {
  begin();
  const W = narrow ? 640 : 1200, M = narrow ? 32 : 48, inner = W - 2 * M, small = narrow ? 23 : 22, ok = good(result);
  let b = text(wide(650), proof.name, narrow ? 24 : 25, M, 56, C.thread), y = narrow ? 126 : 142;
  const size = narrow ? 48 : 60, set = narrow ? face('sans', { wdth: 100, wght: 780 }) : face('sans', { wdth: 112, wght: 780 });
  for (const l of wrap(set, proof.proves, size, inner)) { b += path(outline(set, l, size, M - size * 0.03, y).d, C.text); y += size * 1.07; }
  y += narrow ? 8 : 6; b += `<path d="M${M} ${y - 26}H${W - M}" stroke="${C.line}" stroke-width="2"/>`; y += 22;
  // The code as written, the same code with one line broken, and how far the test reaches.
  const n = (v) => `${v} test${v === 1 ? '' : 's'}`, bold = plain(640), rows = ok
    ? [[tick, 'As written', `${proof.holds}. ${n(result.intact.passed)} pass.`], [cross, 'One line broken', `${proof.broken} ${n(result.sabotaged.failed)} caught it.`], [ring, 'Shown with', `${proof.shown}.`]]
    : [[tick, 'As written', 'Waiting for its first run at this commit.']];
  for (const [mark, head, line] of rows) {
    b += mark(M + 10, y - small * 0.34, 10) + text(bold, head, small, M + 36, y, C.text);
    const x = narrow ? M + 36 : M + 250, w = W - M - x; if (narrow) y += 32;
    for (const l of wrap(plain(480), line, small, w)) { b += text(plain(480), l, small, x, y, C.quiet); y += 31; }
    y += narrow ? 14 : 12;
  }
  const alt = `${proof.name}: ${proof.proves} ${rows.map(([, h, l]) => `${h}: ${l}`).join(' ')}`;
  return { svg: svg(W, Math.round(y + 8), alt, b), alt };
}
