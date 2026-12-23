// Reads content/ and knowledge/ into plain objects, and fails loudly when something is missing.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

export function frontmatter(text, file) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing frontmatter`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) throw new Error(`${file}: bad frontmatter line "${line}"`);
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2].trim() };
}

export function readKnowledge() {
  const dir = join(ROOT, 'knowledge');
  return readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort().map((f) => {
    const { meta, body } = frontmatter(readFileSync(join(dir, f), 'utf8'), `knowledge/${f}`);
    for (const k of ['title', 'asks', 'terms', 'sources']) if (!meta[k]) throw new Error(`knowledge/${f}: "${k}" is required`);
    const sources = meta.sources.split('||').map((s) => {
      const [label, url] = s.split(' | ').map((x) => x.trim());
      if (!label || !/^(https:\/\/|site:)/.test(url || '')) throw new Error(`knowledge/${f}: bad source "${s.trim()}"`);
      return { label, url };
    });
    if (body.split(/\s+/).length > 120) throw new Error(`knowledge/${f}: keep the body under 120 words so a small model can read three at once`);
    return { id: basename(f, '.md'), title: meta.title, asks: meta.asks.split('|').map((s) => s.trim()), terms: meta.terms.split(/\s+/), sources, body };
  });
}
