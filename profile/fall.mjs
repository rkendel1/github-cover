// The fall. Every repository is one brick. The wall hides two sentences. The bricks fall out of it in the order in which they were
// started, through one picture into the next, and each comes to rest on the question that it was asking. GitHub shows linked
// pictures without a gap, so one acceleration and one clock are enough: each picture knows when a brick arrives, and how fast.
import { begin, fit, measure } from './type.mjs';
import { THEMES, broad, esc, lines, r1, square, svg, tight, ui, words } from './draw.mjs';
const G = 3400, START = 1.1, DAYS = 24, day = (d) => Date.parse(`${d}T00:00Z`) / 864e5, r3 = (v) => String(Math.round(v * 1000) / 1000), MONTHS = ['August', 'September', 'October', 'November', 'December'];
export const LEVELS = [10, 25, 60], level = (n) => 1 + LEVELS.filter((l) => n >= l).length;
const TEXT = { light: ['', '#116329', '#0b2e13', '#ffffff', '#ffffff'], dark: ['', '#aceebb', '#ffffff', '#04260f', '#04260f'] };

/** Where every brick starts, where it lands, and when. The same for both themes. */
export function plan({ questions }, { repositories }, narrow) {
  const W = narrow ? 640 : 1200, cols = narrow ? 4 : 8, cw = W / cols, ch = narrow ? 38 : 50, gap = 6, w = cw - gap, h = ch - gap;
  const bricks = questions.flatMap((q, i) => Object.entries(q.repositories).map(([name, [started]]) => ({ name, started, q: i, level: level(repositories[name].commits) }))).sort((a, b) => a.started.localeCompare(b.started));
  const rows = Math.ceil((bricks.length + 1) / cols), hero = rows * ch + (narrow ? 62 : 60), size = narrow ? 41 : 39, per = narrow ? 4 : 5, left = narrow ? 0 : W - per * cw + gap;
  let S = hero; const strips = questions.map((q, i) => { const n = Object.keys(q.repositories).length, text = lines(tight, q.question, size, narrow ? W : left - 40), up = Math.ceil(n / per), head = text.length * size * 1.02, H = Math.round(narrow ? 20 + head + 16 + up * ch + 4 : Math.max(head + 30, up * ch + 20)), s = { ...q, i, n, text, H, top: S }; S += H; return s; });
  const seen = {}, last = {}; bricks.forEach((b, i) => {
    const s = strips[b.q], k = (seen[b.q] = (seen[b.q] ?? -1) + 1), same = (last[b.started] = (last[b.started] ?? -1) + 1);
    b.x = (i % cols) * cw; b.y = Math.floor(i / cols) * ch; b.lx = left + (k % per) * cw; b.ly = s.H - 6 - h - Math.floor(k / per) * ch; b.t0 = START + (day(b.started) - day(bricks[0].started)) / DAYS + same * 0.09; b.T = Math.sqrt((2 * (s.top + b.ly - b.y)) / G);
  });
  return { W, cw, ch, w, h, gap, bricks, strips, hero, size, left, rows, cols, end: Math.max(...bricks.map((b) => b.t0 + b.T)), narrow };
}
const label = (name, x, y, P, fill) => { const room = P.w - 14, size = (P.narrow ? [20, 18, 16, 14, 12.5] : [21, 18, 15.5, 13.5, 12]).find((s) => measure(tight, name, s) <= room) ?? 11; return words(tight, name, size, x + (P.w - measure(tight, name, size)) / 2, y + P.h / 2 + size * 0.34, fill); };
const face = (b, x, y, P, theme, named) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(P.w)}" height="${P.h}" rx="6" fill="${THEMES[theme].g[b.level]}"/>${named ? label(b.name, x, y, P, TEXT[theme][b.level]) : ''}`;
/** A stretch of one free fall, from distance a to distance b. A cubic curve can follow a parabola exactly. */
export const stretch = (b, from, to) => { const ta = Math.sqrt((2 * from) / G), tb = Math.sqrt((2 * to) / G), t = tb - ta, a = (G * ta * t) / (to - from), x = (v) => (b.lx - b.x) * (v / b.T); return { ta, tb, t, d: b.t0 + ta, p: a / 3, q: (1 + a) / 3, xa: x(ta), xb: x(tb) }; };
const falling = (s, u, v, more = '') => `--a:${r1(s.xa)}px;--b:${r1(s.xb)}px;--u:${r1(u)}px;--v:${r1(v)}px;--t:${r3(s.t)}s;--d:${r3(s.d)}s;--p:${r3(s.p)};--q:${r3(s.q)}${more}`;
const MOVE = '.x{animation:x var(--t) linear var(--d) both}.y{animation:y var(--t) cubic-bezier(.3333,var(--p),.6667,var(--q)) var(--d) both}.z{animation:z .26s ease-out calc(var(--d) + var(--t)) backwards}@keyframes x{from{transform:translateX(var(--a))}to{transform:translateX(var(--b))}}@keyframes y{from{transform:translateY(var(--u))}to{transform:translateY(var(--v))}}@keyframes z{40%{transform:translateY(-7px)}}';
const style = (more) => `.p{display:none}@media(prefers-reduced-motion:no-preference){.p{display:inline}${MOVE}${more}}`;

export function wallOf(P, theme) {
  begin(); const C = THEMES[theme], { W, narrow: n } = P, wall = P.rows * P.ch; let b = '';
  const say = n ? ['Software', 'was never the', 'destination.'] : ['Software was never', 'the destination.'], big = Math.min(...say.map((l) => fit(tight, l, W))) * 0.99, two = n ? ['Making capability', 'accessible is.'] : ['Making capability accessible is.'], small = Math.min(...two.map((l) => fit(broad, l, n ? W : W * 0.83))), lead = big * (n ? 0.93 : 0.84);
  let y = big * 0.74; for (const l of say) { b += words(tight, l, big, 0, y, C.ink, { tracking: -big * 0.008 }); y += lead; } y += small * (n ? 0.45 : 0.14) - lead + big * 0.24 + small * 0.8; for (const l of two) { b += words(broad, l, small, 0, y, C.hot); y += small * 1.12; }
  // The brick that stays is this repository.
  const i = P.bricks.length, sx = (i % P.cols) * P.cw, sy = Math.floor(i / P.cols) * P.ch; b += `<rect x="${r1(sx + 1)}" y="${r1(sy + 1)}" width="${r1(P.w - 2)}" height="${P.h - 2}" rx="6" fill="none" stroke="${C.ink}" stroke-width="2"/>${label('github-cover', sx, sy, P, C.ink)}`;
  const foot = wall + (n ? 36 : 34), last = START + (day('2026-12-31') - day(P.bricks[0].started)) / DAYS, f = n ? 20 : 19, note = n ? 'This one stays. You are reading it.' : 'This one stays. It is the page that you are reading.'; b += `<g class="e">${ui(note, f, r1(sx - 14), r1(sy + P.h / 2 + 6), C.quiet, 'text-anchor="end"')}</g>`;
  const first = P.bricks[0].started, when = (m) => Math.max(0, START + (day(`2026-${String(m + 8).padStart(2, '0')}-01`) - day(first)) / DAYS), at = (m) => (m === 0 ? 0 : when(m)), to = (m) => (m === 4 ? P.end - 0.35 : when(m + 1));
  b += `<g class="e">${ui(n ? `${P.bricks.length} repositories since 4 August 2026` : `${P.bricks.length} public repositories since 4 August 2026. Each one fell to the question that it was asking.`, f, 0, foot, C.ink)}</g>`; MONTHS.forEach((m, k) => { b += `<g class="p m" style="--d:${r3(at(k))}s;--t:${r3(to(k) - at(k))}s">${ui(`${m} 2026`, f, 0, foot, C.ink)}</g>`; });
  const s = n ? 18 : 17, lx = W - 5 * (s + 5) - 44; if (!n) b += ui('Commits: less', f, r1(lx - 28), foot, C.quiet, 'text-anchor="end"') ; else b += ui('Less', f, r1(lx - 6), foot, C.quiet, 'text-anchor="end"'); [1, 2, 3, 4].forEach((l, k) => { b += square(lx + (n ? 4 : -16) + k * (s + 5), foot - s + 2, s, C.g[l]); }); b += ui(n ? 'More' : 'more', f, r1(lx + (n ? 4 : -16) + 4 * (s + 5) + 4), foot, C.quiet);
  // The last one to fall is painted first, so a brick on its way down passes in front of those that still hang.
  for (const q of [...P.bricks].reverse()) { const s = stretch(q, 0, P.hero - q.y); b += `<g class="p x" style="${falling(s, 0, P.hero - q.y)}"><g class="y">${face(q, q.x, q.y, P, theme, true)}</g></g>`; }
  return svg(W, P.hero, `A wall of ${P.bricks.length} bricks. Each is one public repository, from 4 August to 23 December 2026. They fall in the order in which they were started, and two sentences appear behind them: Software was never the destination. Making capability accessible is. One brick stays: github-cover, this page.`, b, style(`.m{animation:m var(--t) linear var(--d)}.e{animation:e .4s ${r3(P.end - 0.3)}s backwards}@keyframes m{from,99%{opacity:1}to{opacity:0}}@keyframes e{from{opacity:0}}`) + '.m{opacity:0}');
}

export function shelf(P, i, theme) {
  begin(); const C = THEMES[theme], s = P.strips[i], { W } = P; let b = '';
  const y0 = P.narrow ? 20 : (s.H - s.text.length * P.size * 1.02) / 2 - 3; s.text.forEach((l, k) => { b += words(tight, l, P.size, 0, y0 + P.size * 0.78 + k * P.size * 1.02, C.ink); });
  b += `<rect y="${s.H - 2}" width="${W}" height="2" fill="${C.line}"/>`;
  for (const q of P.bricks) {
    if (q.q < i) continue; const far = s.top - q.y;
    if (q.q > i) { const m = stretch(q, far - P.h, far + s.H); b += `<g class="p x" style="${falling(m, -P.h, s.H)}"><g class="y">${face(q, q.x, 0, P, theme, false)}</g></g>`; } else { const m = stretch(q, far - P.h, far + q.ly); m.xa += q.x - q.lx; m.xb = 0; b += `<g class="x" style="${falling(m, -P.h - q.ly, 0)}"><g class="y"><g class="z">${face(q, q.lx, q.ly, P, theme, true)}</g></g></g>`; }
  }
  return svg(W, s.H, `${s.question} ${s.n} repositories: ${P.bricks.filter((q) => q.q === i).map((q) => q.name).join(', ')}.`, b, style(''));
}

/** What everything stands on, and what a visitor cannot open. */
export function ground(P, under, theme) {
  begin(); const C = THEMES[theme], { W, narrow: n } = P, cols = n ? 3 : 7, cw = (W - 24) / cols, h = n ? 74 : 76, top = n ? 76 : 58, rows = Math.ceil(under.length / cols), H = top + rows * (h + 10) + 14; let b = `<rect width="${W}" height="${H}" rx="8" fill="${C.ink}"/><rect width="${W}" height="20" fill="${C.ink}"/>`;
  const f = n ? 20 : 19, dim = theme === 'light' ? '#b1bac4' : '#454c54'; b += ui(n ? 'Underneath, and private.' : 'Underneath, and private. The number is how many of the bricks above declare one of its packages.', f, 18, 36, C.page) + (n ? ui('The number: how many bricks declare its packages.', f, 18, 62, dim) : '');
  under.forEach(({ name, count }, k) => { const x = 18 + (k % cols) * cw, y = top + Math.floor(k / cols) * (h + 10); b += `<rect x="${r1(x)}" y="${y}" width="${r1(cw - 12)}" height="${h}" rx="6" fill="none" stroke="${dim}" stroke-width="2" stroke-dasharray="5 4"/>${words(tight, name, 26, x + 12, y + 31, C.page)}${count ? words(broad, String(count), 26, x + 12, y + 62, C.page) : ''}`; });
  return svg(W, H, `Underneath, and private: ${under.map((u) => (u.count ? `${u.name}, declared by ${u.count} of the ${P.bricks.length}` : u.name)).join('; ')}.`, b);
}
