// The plates. Each shows what one repository proves, the test that shows it, and what happens when one line of it is broken.
import { good } from './state.mjs';
import { begin, defs, face, fit, measure, outline, plain, said, saidItalic, wide } from './type.mjs';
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
// The thread is drawn once. If a viewer asks for less motion, or CSS does not run, it is simply there.
const draws = `.t{stroke-dasharray:1;stroke-dashoffset:0;animation:t 1.8s cubic-bezier(.3,0,.2,1) .3s backwards}@keyframes t{from{stroke-dashoffset:1}}@media(prefers-reduced-motion:reduce){.t{animation:none}}`;

export const TAG = 'Seven demonstrations. Run each test, then watch it fail on purpose.';
export function header(narrow) {
  begin();
  const W = narrow ? 640 : 1200, M = narrow ? 32 : 48, inner = W - 2 * M;
  const title = 'Software was never the destination. Making capability accessible is. Cross-examine me.';
  let b = '', y;
  if (narrow) {
    y = 76; for (const l of ['Software was never', 'the destination.']) { b += text(said(46), l, 46, M, y, C.text); y += 54; }
    y += 6; for (const l of ['Making capability', 'accessible is.']) { b += text(saidItalic(46), l, 46, M, y, C.text); y += 54; }
  } else {
    b += text(said(50), 'Software was never the destination.', 50, M, 92, C.text);
    b += text(saidItalic(50), 'Making capability accessible is.', 50, M, 156, C.text);
    y = 170;
  }
  const f = wide(820), lines = narrow ? ['Cross-', 'examine', 'me'] : ['Cross-examine', 'me'];
  const size = fit(f, narrow ? 'examine' : 'Cross-examine', inner + (narrow ? 6 : 8)), step = size * 0.94;
  y += size * (narrow ? 0.86 : 1.02); let last;
  for (const l of lines) { last = outline(f, l, size, M - size * 0.05, y); b += path(last.d, C.text); y += step; }
  y -= step;
  const r = size * 0.095, cx = M - size * 0.05 + last.width + r * 1.75, cy = y - r, end = W - M;
  b += `<path class="t" pathLength="1" d="M${cx} ${cy}H${end}" stroke="${C.thread}" stroke-width="${narrow ? 5 : 6}" fill="none"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.thread}"/>`;
  const small = narrow ? 27 : 30; y += narrow ? 72 : 82;
  for (const l of narrow ? ['Seven demonstrations. Run each test,', 'then watch it fail on purpose.'] : [TAG]) { b += text(plain(560), l, small, M, y, C.text); y += 42; }
  return svg(W, Math.round(y - 42 + (narrow ? 44 : 50)), `${title} ${TAG}`, b, draws);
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

export function door(word, line, narrow) {
  begin();
  const W = narrow ? 640 : 1200, M = narrow ? 32 : 48, H = narrow ? 168 : 132;
  const size = narrow ? 50 : 54;
  let b = text(wide(780), word, size, M, narrow ? 76 : 84, C.text);
  if (narrow) b += text(said(27), line, 27, M, 122, C.quiet); else b += text(said(28), line, 28, 470, 82, C.quiet);
  const ax = W - M - 34, ay = narrow ? 58 : 66;
  b += `<path d="M${ax} ${ay}h32m-13 -13l13 13l-13 13" stroke="${C.thread}" stroke-width="4" fill="none"/>`;
  b += `<path d="M${M} ${H - 1}H${W - M}" stroke="${C.line}" stroke-width="2"/>`;
  return svg(W, H, `${word}. ${line}`, b);
}
