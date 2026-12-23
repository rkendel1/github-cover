// Text as outlines. GitHub serves README images without web fonts, so every letter is drawn as a path.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import wawoff from 'wawoff2';
const fontkit = createRequire(import.meta.url)('fontkit');
const file = (p) => new URL(`./node_modules/@fontsource-variable/${p}`, import.meta.url);
const open = async (p) => fontkit.create(Buffer.from(await wawoff.decompress(readFileSync(file(p)))));
const sources = {
  sans: await open('archivo/files/archivo-latin-wdth-normal.woff2'),
  serif: await open('source-serif-4/files/source-serif-4-latin-opsz-normal.woff2'),
  italic: await open('source-serif-4/files/source-serif-4-latin-opsz-italic.woff2'),
};
const cache = new Map();
export function face(name, axes) {
  const key = name + JSON.stringify(axes);
  if (!cache.has(key)) cache.set(key, sources[name].getVariation(axes));
  return cache.get(key);
}
export const wide = (w = 800) => face('sans', { wdth: 125, wght: w });
export const plain = (w = 500) => face('sans', { wdth: 100, wght: w });
export const said = (size) => face('serif', { opsz: Math.min(60, Math.max(8, size)), wght: 400 });
export const saidItalic = (size) => face('italic', { opsz: Math.min(60, Math.max(8, size)), wght: 400 });

// Each letter is stored once per plate and reused, which makes the files about a fifth of the size.
let glyphs = new Map();
export const begin = () => { glyphs = new Map(); };
export const defs = () => `<defs>${[...glyphs.values()].map((g) => `<path id="${g.id}" d="${g.d}"/>`).join('')}</defs>`;
const ids = new Map(), idOf = (font) => { if (!ids.has(font)) ids.set(font, ids.size); return ids.get(font); };

/** Text with its baseline at (x, y), as references to stored letters. Returns { d, width }. */
export function outline(font, text, size, x, y, tracking = 0, keep = true) {
  const k = size / font.unitsPerEm, run = font.layout(text), n = (v) => String(Math.round(v * 10) / 10);
  let pen = x, d = '';
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i], key = `${idOf(font)}/${size}/${g.id}`;
    if (keep && g.path.commands.length) {
      if (!glyphs.has(key)) {
        let shape = '';
        for (const c of g.path.commands) {
          shape += { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[c.command];
          for (let j = 0; j < c.args.length; j += 2) shape += `${j ? ' ' : ''}${n(c.args[j] * k)} ${n(-c.args[j + 1] * k)}`;
        }
        glyphs.set(key, { id: `g${glyphs.size.toString(36)}`, d: shape });
      }
      d += `<use href="#${glyphs.get(key).id}" x="${n(pen + p.xOffset * k)}" y="${n(y - p.yOffset * k)}"/>`;
    }
    pen += p.xAdvance * k + tracking;
  });
  return { d, width: pen - x - tracking };
}
export const measure = (font, text, size, tracking = 0) => outline(font, text, size, 0, 0, tracking, false).width;
/** The largest size at which `text` is no wider than `width`. */
export const fit = (font, text, width) => (width / measure(font, text, 1000)) * 1000;
