// The opening. A wall made of machinery hides two sentences. The machinery falls down, through every picture on the page, and
// lies in a heap at the bottom. The sentences stay. GitHub shows linked pictures without a gap, so one clock and one
// acceleration are enough: each picture knows when a brick passes, and how fast.
// Under it are the questions. In each one, the letters do what the question asks.
import { begin, face as cut, fit, measure, outline } from './type.mjs';
import { THEMES, broad, plain, r1, svg, tight, ui, words } from './draw.mjs';
import { LINES } from './lines.mjs';
export const MACHINERY = ['model', 'framework', 'vendor', 'session', 'server', 'browser', 'provider', 'container', 'cache', 'version', 'process', 'dashboard', 'prompt', 'runtime', 'database', 'token', 'cloud', 'screen', 'plugin', 'queue', 'index', 'language', 'kernel', 'network', 'SDK', 'cluster', 'device', 'compiler', 'hostname', 'sandbox', 'API', 'driver', 'region', 'license', 'port', 'format'];
const G = 3400, START = 1.2, SPREAD = 2.6, r3 = (v) => String(Math.round(v * 1000) / 1000);
/** The same numbers every time, so that the same input always gives the same file. */
const dice = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

/** Where every brick hangs, where it lands, and when. The same for both themes. With `lined`, there is room for the lines on the left. */
export function plan(questions, narrow, lined = false) {
  const W = narrow ? 640 : 1200, cols = narrow ? 4 : 6, rows = MACHINERY.length / cols, gap = 6, cw = (W + gap) / cols, ch = narrow ? 47 : 60, w = cw - gap, h = ch - gap, roll = dice(77), left = !lined ? 0 : narrow ? 112 : 150;
  const hero = Math.round(rows * ch + (narrow ? 44 : 40)), size = narrow ? (lined ? 45 : 47) : Math.min(...questions.map((q) => fit(tight, q.question, W - left - 46))) * 0.995, strips = []; let top = hero;
  const invite = { id: 'invite', H: narrow ? 222 : 182, top }; top += invite.H;
  for (const q of questions) { const s = { ...q, top, size, ...room(q, size, W - left, narrow, lined ? LINES.filter((l) => q.id in l.stops) : []) }; strips.push(s); top += s.H; }
  const order = MACHINERY.map((name, i) => ({ name, i, r: Math.floor(i / cols) * 0.35 + roll() })).sort((a, b) => b.r - a.r), per = narrow ? 4 : 6, head = narrow ? 118 : 82, floor = head + Math.ceil(MACHINERY.length / per) * (h - 2) + 14, tall = new Array(per).fill(0);
  const bricks = order.map(({ name, i }, k) => {
    const c = k % per === 0 ? (order.free = [...Array(per).keys()].sort(() => roll() - 0.5))[0] : order.free[k % per], level = tall[c]++, turn = (roll() - 0.5) * (narrow ? 5 : 5.5), b = { name, i, x: (i % cols) * cw, y: Math.floor(i / cols) * ch, lx: c * cw + (roll() - 0.5) * 8, ly: floor - 8 - h - level * (h - 2), turn };
    b.lx = Math.min(W - w, Math.max(0, b.lx)); b.t0 = START + (k / order.length) ** 0.8 * SPREAD; b.T = Math.sqrt((2 * (top + b.ly - b.y)) / G); return b;
  });
  return { W, left, ids: questions.map((q) => q.id), cw, ch, w, h, gap, bricks, strips, invite, hero, cols, rows, ground: { top, H: floor, head }, narrow, landed: Math.max(...bricks.map((b) => b.t0 + b.T)), cleared: Math.max(...bricks.map((b) => b.t0 + Math.sqrt((2 * (hero - b.y)) / G))) };
}
const brick = (b, x, y, P, C, named = true) => { const f = P.narrow ? 25 : 28; return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(P.w)}" height="${P.h}" rx="6" fill="${C.brick}"/>${named ? words(tight, b.name, f, x + (P.w - measure(tight, b.name, f)) / 2, y + P.h / 2 + f * 0.34, C.mortar) : ''}`; };
/** A stretch of one free fall, from distance a to distance b. A cubic curve can follow a parabola exactly. */
export const stretch = (b, from, to) => { const ta = Math.sqrt((2 * Math.max(0, from)) / G), tb = Math.sqrt((2 * to) / G), t = tb - ta, a = (G * ta * t) / (to - from), x = (v) => (b.lx - b.x) * (v / b.T); return { ta, tb, t, d: b.t0 + ta, p: a / 3, q: (1 + a) / 3, xa: x(ta), xb: x(tb) }; };
const falling = (s, u, v, more = '') => `--a:${r1(s.xa)}px;--b:${r1(s.xb)}px;--u:${r1(u)}px;--v:${r1(v)}px;--t:${r3(s.t)}s;--d:${r3(s.d)}s;--p:${r3(s.p)};--q:${r3(s.q)}${more}`;
const MOVE = '.x{animation:x var(--t) linear var(--d) both}.y{animation:y var(--t) cubic-bezier(.3333,var(--p),.6667,var(--q)) var(--d) both}@keyframes x{from{transform:translateX(var(--a))}to{transform:translateX(var(--b))}}@keyframes y{from{transform:translateY(var(--u))}to{transform:translateY(var(--v))}}';
const style = (more, always = '') => `.p{display:none}${always}@media(prefers-reduced-motion:no-preference){.p{display:inline}${MOVE}${more}}`;
const passing = (P, top, H, C) => P.bricks.map((b) => { const m = stretch(b, top - b.y - P.h, top - b.y + H); return `<g class="p x" style="${falling(m, -P.h, H)}"><g class="y">${brick(b, b.x, 0, P, C, false)}</g></g>`; }).join('');

export function opening(P, theme) {
  begin(); const C = THEMES[theme], { W, narrow: n } = P, wall = P.rows * P.ch - P.gap; let b = '';
  const say = n ? ['Software', 'was never the', 'destination.'] : ['Software was never', 'the destination.'], big = Math.min(...say.map((l) => fit(tight, l, W))) * 0.985, two = n ? ['Making capability', 'accessible is.'] : ['Making capability accessible is.'], small = Math.min(...two.map((l) => fit(broad, l, n ? W : W * 0.8))), lead = big * (n ? 0.9 : 0.8), body = big * 0.74 + lead * (say.length - 1) + big * 0.24 + small * (0.86 + 1.14 * (two.length - 1)) + small * 0.2, squeeze = Math.min(1, wall / body);
  let y = big * 0.74; for (const l of say) { b += words(tight, l, big, 0, y, C.ink, { tracking: -big * 0.008 }); y += lead; } y += big * 0.24 - lead + small * 0.86; for (const l of two) { b += words(broad, l, small, 0, y, C.hot); y += small * 1.14; }
  b = `<g${squeeze < 1 ? ` transform="scale(${r3(squeeze)})"` : ''}>${b}</g>`;
  const f = n ? 23 : 21, foot = P.hero - 12; b += `<g class="e">${ui('Everything that fell can be replaced.', f, 0, foot, C.quiet)}</g><g class="p m">${ui('What software is usually made of.', f, 0, foot, C.quiet)}</g>`;
  // The last one to fall is painted first, so a brick on its way down passes in front of those that still hang.
  for (const q of [...P.bricks].reverse()) { const s = stretch(q, 0, P.hero - q.y); b += `<g class="p x" style="${falling(s, 0, P.hero - q.y)}"><g class="y">${brick(q, q.x, q.y, P, C)}</g></g>`; }
  return svg(W, P.hero, `A wall. Its bricks are called ${MACHINERY.slice(0, 6).join(', ')} and so on: ${MACHINERY.length} things that software is made of. They fall, and two sentences are left standing: Software was never the destination. Making capability accessible is.`, b, style(`.m{animation:m .5s linear ${r3(START - 0.3)}s both}.e{animation:e .5s ${r3(P.cleared)}s both}@keyframes m{to{opacity:0}}@keyframes e{from{opacity:0}}`));
}

export function invitation(P, theme) {
  begin(); const C = THEMES[theme], { W, narrow: n, invite: { H, top } } = P, s = n ? 74 : 74, f = n ? 25 : 23, more = n ? ['Open a question. It says what was tried, what', 'failed, and what nobody has shown yet.', 'The colored lines show where they meet.'] : ['Open a question. It says what was tried, what failed, and what nobody has shown yet.', 'The colored lines show where the questions meet.'];
  const b = words(tight, 'Cross-examine me.', s, 0, n ? 78 : 74, C.ink) + more.map((l, i) => ui(l, f, 0, (n ? 122 : 114) + i * 32, C.quiet)).join('') + `<rect y="${H - 2}" width="${W}" height="2" fill="${C.line}"/>`;
  return svg(W, H, `Cross-examine me. ${more.join(' ')}`, b + passing(P, top, H, C), style(''));
}

// The questions. `acts` says which words do something, and how. What they do at the end is also how they look without motion.
const FACES = [tight, broad, cut('sans', { wdth: 75, wght: 820 }), cut('sans', { wdth: 88, wght: 300 }), cut('sans', { wdth: 125, wght: 700 }), cut('sans', { wdth: 62, wght: 300 })];
const VOWEL = /[aeiou]/i, SPACE = 0.19;
function wordOf(text, how, size, seed) {
  const roll = dice(seed), plain = [...text], at = []; let x = 0;
  for (const [i, ch] of plain.entries()) { const font = how === 'swap' ? FACES[(i * 5 + seed) % FACES.length] : how === 'big' ? cut('sans', { wdth: 75, wght: 760 }) : tight, s = how === 'shrink' ? size * (1 - 0.6 * (i / (plain.length - 1))) : how === 'swap' ? size * (font === broad || font === FACES[4] ? 0.8 : 0.96) : how === 'big' ? size * 1.12 : size; const w = measure(font, ch, s); at.push({ ch, x, font, s, w, dy: how === 'loose' ? (roll() - 0.5) * size * 0.3 : 0, turn: how === 'loose' ? (roll() - 0.5) * 22 : 0 }); x += w + (how === 'loose' ? size * 0.02 : 0); }
  return { text, how, at, w: x };
}
function room(q, size, W, n, lines) {
  const all = q.question.split(' '), hot = new Map(q.acts.on.map((i) => [i, q.acts.how])), list = all.map((t, i) => wordOf(t, hot.get(i) ?? (q.acts.all ? q.acts.how : ''), size, 31 + i * 17)), max = W - (n ? 8 : 46) - (q.acts.how === 'out' ? (n ? 26 : 40) : 0), rows = [[]], first = q.acts.on[0]; let x = 0;
  for (const [i, v] of list.entries()) {
    const air = i !== first ? 0 : { claim: 0.13, crack: 0.2 }[q.acts.how] ?? 0; if (rows.at(-1).length && (x + v.w + size * air > max || (n && q.acts.how === 'out' && i === first))) { rows.push([]); x = 0; }
    const from = x + (rows.at(-1).length || q.acts.how === 'claim' ? size * air : 0); rows.at(-1).push({ ...v, i, x: from }); x = from + v.w + size * (SPACE + (q.acts.how === 'claim' ? air : 0));
  }
  const f = n ? 25 : 22, tell = []; { let l = ''; for (const w of q.finding.split(' ')) { if ((l + w).length > (n ? (lines.length ? 40 : 45) : lines.length ? 100 : 110)) { tell.push(l.trim()); l = ''; } l += `${w} `; } tell.push(l.trim()); }
  const lead = size * 1.08, pad = n ? 30 : 26; const names = !lines.length ? 0 : n ? lines.length * 31 + 6 : 34; return { rows, tell, f, lead, pad, lines, H: Math.round(pad + rows.length * lead + 6 + tell.length * (f * 1.32) + names + (n ? 26 : 22)) };
}
const letters = (v, x, y, fill, each = () => '') => v.at.map((c, i) => { const px = x + c.x, d = outline(c.font, c.ch, c.s, r1(px) * 1, y + c.dy).d; return `<g${fill ? ` fill="${typeof fill === 'function' ? fill(c.ch, i) : fill}"` : ''}${c.turn ? ` transform="rotate(${r1(c.turn)} ${r1(px + c.w / 2)} ${r1(y + c.dy - c.s * 0.3)})"` : ''}>${each(c, i) ? `<g${each(c, i)}>${d}</g>` : d}</g>`; }).join('');

/** Where a word stands before its letters are swapped: evenly spaced, in a line as long as the one that takes its place. */
const before = (row, v, size) => { const w = row.map((o) => measure(tight, o.text, size)), k = row.indexOf(v), air = row.length > 1 ? (row.at(-1).x + row.at(-1).w - w.reduce((a, b) => a + b)) / (row.length - 1) : 0; return w.slice(0, k).reduce((a, b) => a + b + air, 0); };

/** One question: a strip on the profile, or `alone` at the top of its own page, where it begins to move at once. */
export function question(P, k, theme, alone = false) {
  begin(); const C = THEMES[theme], s = P.strips[k], { W, narrow: n } = P, { size, lead, pad } = s, how = s.acts.how, t0 = r3(alone ? 0.9 : P.landed + 0.5 + k * 1.1); let b = '', css = '';
  const base = (r) => pad + size * 0.76 + r * lead, flat = (v, x, y, fill = C.ink) => words(tight, v.text, size, x, y, fill), word = (i) => { for (const [r, row] of s.rows.entries()) for (const v of row) if (v.i === i) return { v, y: base(r), r }; };
  if (how === 'copy') b += `<g class="o" fill="${C.line}">${s.rows.map((row, r) => row.map((v) => outline(tight, v.text, size, v.x + 9, base(r) + 9).d).join('')).join('')}</g>`;
  if (how === 'out') { const edge = s.acts.on[0], inside = s.rows.map((row) => row.filter((v) => v.i < edge)).filter((r) => r.length), wide = Math.max(...inside.map((r) => r.at(-1).x + r.at(-1).w)); b += `<rect x="1.5" y="${pad - 12}" width="${r1(Math.min(wide + 26, W - 3))}" height="${r1(inside.length * lead + 14)}" rx="9" fill="none" stroke="${C.quiet}" stroke-width="2.5"/>`; }
  s.rows.forEach((row, r) => row.forEach((v) => {
    const y = base(r), x = v.x + (how === 'out' ? (v.i >= s.acts.on[0] ? (n ? 0 : 40) : 14) : 0);
    if (how === 'gone' && v.how) b += `<g fill="none" stroke="${C.quiet}" stroke-width="1.4">${outline(tight, v.text, size, x, y).d}</g><g class="p f">${flat(v, x, y)}</g>`;
    else if (how === 'claim' && v.how) { const box = `x="${r1(x - size * 0.1)}" y="${r1(y - size * 0.82)}" width="${r1(measure(tight, v.text.replace(/[,.]$/, ''), size) + size * 0.2)}" height="${r1(size * 1.02)}" rx="8"`; b += `<rect ${box} fill="none" stroke="${C.g[3]}" stroke-width="2.5" stroke-dasharray="7 5"/><rect class="p f" ${box} fill="${C.g[theme === 'light' ? 2 : 3]}"/>${words(tight, v.text.replace(/[,.]$/, ''), size, x, y, C.ink)}${words(tight, v.text.at(-1), size, x + measure(tight, v.text.slice(0, -1), size) + size * 0.13, y, C.ink)}`; }
    else if (how === 'swap') { const turn = (i) => ` style="--i:${r3(((r + (x + v.at[i].x) / W) / s.rows.length) * 0.85 + ((v.i * 7 + i * 13) % 29) / 193)}"`; b += letters(wordOf(v.text, '', size, 1), before(row, v, size), y, C.ink, (c, i) => ` class="p f"${turn(i)}`) + letters(v, x, y, C.ink, (c, i) => ` class="w"${turn(i)}`); }
    else if (how === 'loose' && v.how) b += letters(v, x, y, C.hot, (c, i) => ` class="j" style="--i:${(i * 7) % 10}"`);
    else if (how === 'thin') b += letters(v, x, y, (ch) => (VOWEL.test(ch) ? C.line : C.ink), (c) => (VOWEL.test(c.ch) ? ' class="v"' : ''));
    else if (how === 'shrink' && v.how) b += letters(v, x, y, C.hot);
    else if (how === 'big' && v.how) b += `<g class="${v.i === s.acts.on[0] ? 'k' : ''}" style="transform-origin:${r1(x + v.w / 2)}px ${r1(y)}px">${letters(v, x, y, C.hot)}</g>`;
    else if (how === 'crack' && v.i >= s.acts.on[0]) b += `<g class="c" transform="translate(0 ${n ? 9 : 13})"><g class="cc">${flat(v, x, y)}</g></g>`;
    else if (how === 'until' && v.how) b += flat(v, x, y, C.hot);
    else if (how === 'out' && v.i >= s.acts.on[0]) b += `<g class="u">${flat(v, x, y, C.hot)}</g>`;
    else b += flat(v, x, y);
  }));
  if (how === 'until') { const { v, r } = word(s.acts.on[0]); s.rows.forEach((row, i) => { if (i <= r) { const to = i === r ? v.x - size * 0.12 : row.at(-1).x + row.at(-1).w; b += `<rect class="l" style="--i:${i}" y="${r1(base(i) + size * 0.17)}" width="${r1(to)}" height="4" fill="${C.hot}"/>`; } }); }
  if (how === 'crack') { const { v, y } = word(s.acts.on[0] - 1), x = v.x + v.w + size * 0.15; b += `<path d="M${r1(x + 3)} ${r1(y - size * 0.86)}l-6 ${r1(size * 0.3)} 8 ${r1(size * 0.16)} -9 ${r1(size * 0.34)} 5 ${r1(size * 0.3)}" fill="none" stroke="${C.hot}" stroke-width="3" stroke-linejoin="round"/>`; }
  css += { gone: `.f{animation:f 1.6s ease-in ${t0}s both}@keyframes f{to{opacity:0}}`, claim: `.f{animation:f 1.4s ease-in ${t0}s both}@keyframes f{to{opacity:0}}`, swap: `.f{animation:f .15s linear calc(${t0}s + var(--i)*2.6s) both}@keyframes f{to{opacity:0}}.w{animation:w .5s cubic-bezier(.2,.9,.3,1.2) calc(${t0}s + var(--i)*2.6s) backwards}@keyframes w{from{transform:translateY(-26px);opacity:0}}`, loose: `.j{animation:j .16s linear calc(${t0}s + var(--i)*.03s) 12 alternate}@keyframes j{to{transform:translateY(5px)}}`, thin: `.v{animation:v 2s ease-in ${t0}s backwards}@keyframes v{from{fill:${C.ink}}}`, big: `.k{animation:k 2.6s ease-in-out ${t0}s backwards}@keyframes k{from{transform:scale(1)}45%,60%{transform:scale(.45)}80%{transform:scale(1.06)}}`, crack: `.cc{animation:cc .5s cubic-bezier(.5,0,.9,.4) ${t0}s backwards}@keyframes cc{from{transform:translate(0,${n ? -9 : -13}px)}}`, copy: `.o{animation:o 1.4s ease-in-out ${t0}s backwards}@keyframes o{from{transform:translate(-9px,-9px)}}`, until: `.l{transform-origin:0 0;animation:l 1.5s linear calc(${t0}s + var(--i)*1.5s) backwards}@keyframes l{from{transform:scaleX(0)}}`, out: `.u{animation:u 1.2s ease-in-out ${t0}s backwards}@keyframes u{from{transform:translateX(-20px)}}` }[how] ?? '';
  const under = pad + s.rows.length * lead + s.f * 0.92 + (how === 'crack' || how === 'out' ? 8 : 6); s.tell.forEach((l, i) => { b += ui(l, s.f, 0, r1(under + i * s.f * 1.32), C.quiet); });
  if (alone) return svg(W, s.H, `${s.question} ${s.finding}`, b, style(css));
  { const f = n ? 22 : 20, y = under + (s.tell.length - 1) * s.f * 1.32 + (n ? 37 : 34); let x = 0; s.lines.forEach((l, i) => { const at = n ? y + i * 31 : y; b += `<circle cx="${r1(x + 7)}" cy="${r1(at - f * 0.34)}" r="6" fill="${l[theme]}"/>${ui(l.name, f, r1(x + 22), r1(at), C.ink)}`; if (!n) x += 22 + measure(plain, l.name, f) * 1.12 + 30; }); }
  b = `<g transform="translate(${P.left} 0)">${b}</g>`;
  const graph = network(P, k, theme); b = graph.b + b; css += graph.css;
  b += `${n ? ui('→', 28, W, r1(under + (s.tell.length - 1) * s.f * 1.32), C.quiet, 'text-anchor="end"') : ui('→', 30, W, r1(pad + size * 0.68), C.quiet, 'text-anchor="end"')}<rect x="${P.left}" y="${s.H - 2}" width="${W - P.left}" height="2" fill="${C.line}"/>`;
  return svg(W, s.H, `${s.question} ${s.finding} ${s.lines.map((l) => l.name).join('. ')}.`, b + passing(P, s.top, s.H, C), style(css));
}

/** The lines, like the branches in GitHub's own graph. They grow downwards at one speed, from the first stop of each to its last. */
const SPEED = 1500;
function network(P, k, theme) {
  const C = THEMES[theme], n = P.narrow, s = P.strips[k], step = n ? 19 : 26, wide = n ? 4.5 : 5, r = n ? 9 : 10, stop = s.pad + s.size * 0.42; let b = '', dots = '';
  LINES.forEach((l, i) => {
    const on = P.ids.map((id, j) => (id in l.stops ? j : -1)).filter((j) => j >= 0), x = (n ? 10 : 12) + i * step; if (k < on[0] || k > on.at(-1)) return;
    const from = k === on[0] ? stop : -6, to = k === on.at(-1) ? stop : s.H + 6, // A little too long, so that no seam shows between two pictures.
      at = (y) => r3(P.landed + 0.2 + (s.top + y - P.strips[0].top) / SPEED);
    if (to > from) b += `<rect class="g" style="--d:${at(from)}s;--t:${r3((to - from) / SPEED)}s" x="${r1(x - wide / 2)}" y="${r1(from)}" width="${wide}" height="${r1(to - from)}" fill="${l[theme]}"/>`;
    if (on.includes(k)) dots += `<circle class="n" style="--d:${at(stop)}s" cx="${x}" cy="${r1(stop)}" r="${r}" fill="${l[theme]}" stroke="${C.page}" stroke-width="3"/>`;
  });
  return { b: b + dots, css: '.g{transform-box:fill-box;transform-origin:top;animation:g var(--t) linear var(--d) backwards}@keyframes g{from{transform:scaleY(0)}}.n{transform-box:fill-box;transform-origin:center;animation:n .3s cubic-bezier(.2,.9,.3,1.6) var(--d) backwards}@keyframes n{from{transform:scale(0)}}' };
}

/** Where the machinery comes to rest. */
export function heap(P, theme) {
  begin(); const C = THEMES[theme], { W, narrow: n, ground: { top, H } } = P, f = n ? 25 : 22, say = n ? ['This is where it landed. The sentence is still up', 'there. Nine tests say what else has to survive', 'when all of this is replaced →'] : ['This is where it landed. The sentence is still up there.', 'Nine tests say what else has to survive when all of this is replaced →'];
  let b = say.map((l, i) => ui(l, f, 0, 36 + i * (n ? 32 : 30), i && !n ? C.ink : i === 0 || n ? C.quiet : C.ink)).join('');
  for (const q of P.bricks) { const m = stretch(q, top - q.y - P.h, top - q.y + q.ly); m.xa += q.x - q.lx; m.xb = 0; b += `<g transform="rotate(${r1(q.turn)} ${r1(q.lx + P.w / 2)} ${r1(q.ly + P.h / 2)})"><g class="x" style="${falling(m, -P.h - q.ly, 0)}"><g class="y">${brick(q, q.lx, q.ly, P, C)}</g></g></g>`; }
  return svg(W, H, `The ${MACHINERY.length} bricks lie in a heap: ${MACHINERY.join(', ')}. ${say.join(' ')}`, b, style(''));
}
