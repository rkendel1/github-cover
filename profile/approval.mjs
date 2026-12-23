// Nothing is published in Randy's voice until Randy has approved the exact words.
//   node profile/approval.mjs            writes review/first-person-copy.md and says whether it is approved
//   node profile/approval.mjs --approve  records the approval. Only Randy should run this, after reading that file
//   node profile/approval.mjs --gate     prints publish=yes or publish=no for the workflow
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { TAG } from './draw.mjs';
import { readme } from './pages.mjs';
const at = (p) => new URL(`../${p}`, import.meta.url), text = (p) => readFileSync(at(p), 'utf8'), json = (p) => JSON.parse(text(p));
const COPY = 'review/first-person-copy.md', APPROVAL = 'profile/approval.json';
const plain = (s) => s.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(style|script|pre)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/\{\{\w+\}\}/g, '');
const ME = /(?<![\w.])(?:I|I'm|I've|I'd|I'll|me|my|mine|myself)(?![\w(])|I['’](?:m|ve|d|ll)\b/;
const split = (s) => (s.replace(/[*`>#|]/g, ' ').replace(/\s+/g, ' ').match(/[^.!?]+(?:[.!?](?=\S)[^.!?]+)*[.!?]*["”')]*\s*/g) ?? []).map((x) => x.trim()).filter(Boolean);
/** Every sentence of a text that says I, me or my. */
export const mine = (s) => [...new Set(s.split(/\n\s*\n|\n(?=[-|#>])/).flatMap((p) => split(plain(p))).filter((x) => ME.test(x)))];
/** A finished page as plain paragraphs, without code, pictures and links. */
const prose = (md) => [...new Set(md.replace(/```[\s\S]*?```/g, '').split('\n').map((l) => plain(l).replace(/^[\s>#-]+|[*`]/g, '').replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim()).filter((l) => /[a-z]{2}/i.test(l) && !/^←|\bx\/x\b|^x, lines|^Status$|What it means$|^When Where|^Claim Verdict|^… \(claim 0|^The (claim|property) …/.test(l)).map((l) => l.replace(/\b(claim|exhibit) 0\b/g, '$1 …')))];
const strings = (code) => mine([...code.replace(/^\s*\/\/.*$/gm, '').matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map((m) => (m[1] ?? m[2] ?? m[3]).replace(/\$\{[^}]*\}/g, '…')).filter((s) => / /.test(s)).join('\n\n'));
const list = (a) => (a.length ? a.map((s) => `- ${s}`).join('\n') : 'None.');
export function copy() {
  const { proofs } = json('proofs/proofs.json'), stops = json('site/journey/stops.json'), doors = json('profile/doors.json');
  const front = readme([], { repo: 'x/x', site: 'x/', draft: false, doors, open: '' }), knowledge = readdirSync(at('knowledge')).filter((f) => f.endsWith('.md')).sort();
  const site = (n, js) => list([...mine(text(`site/${n}.html`)), ...js.flatMap((f) => strings(text(f)))]);
  return `# The words that need your approval

Written by profile/approval.mjs from the files that hold them. Edit those, not this one.

## The front page

${list(['Software was never the destination. Making capability accessible is.', 'Cross-examine me.', TAG, ...prose(front)])}

## The seven proofs

${proofs.map((p) => `### ${p.name}\n\n**${p.proves}**\n\n*${p.idea}*\n\n${p.how}\n\n- As written: ${p.holds}\n- With the line broken: ${p.broken}\n- Shown with: ${p.shown}${p.note ? `\n- How to read it: ${p.note}` : ''}${p.more ? `\n- ${p.more.says}` : ''}\n- Above the code: ${p.implementation.says}\n- Above the test: ${p.test.says}`).join('\n\n')}

## The linked pages, where they say I, me or my

**Interrogate**

${site('interrogate', ['site/js/interrogate.js', 'build/build.mjs'])}

**Lab**

${site('lab', ['site/js/lab.js', 'site/lab/filter.js'])}

**Journey**

${list([...mine(text('site/journey.html')), ...stops.flatMap((s) => mine([s.text, s.owns, s.not, s.broken?.text ?? ''].join('\n\n')))])}

## What the interrogation says about you

${knowledge.map((f) => { const t = text(`knowledge/${f}`), title = /^title: (.*)$/m.exec(t)[1]; return `**${title}.** ${t.split(/\n---\n/)[1].trim()}`; }).join('\n\n')}
`;
}
export const saveCopy = () => { mkdirSync(at('review'), { recursive: true }); writeFileSync(at(COPY), copy()); };
export const fingerprint = (t) => createHash('sha256').update(t).digest('hex');
export const approved = (t = copy()) => { const a = existsSync(at(APPROVAL)) ? json(APPROVAL) : {}; return Boolean(a.approvedBy) && a.sha256 === fingerprint(t); };
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const t = copy(), how = process.argv[2];
  if (how === '--gate') {
    const ok = approved(t), { site } = json('profile/config.json');
    console.log(`publish=${ok && site ? 'yes' : 'no'}`); console.error(ok ? 'The copy is approved.' : 'The copy is not approved.', site ? `The address is ${site}.` : 'No address has been chosen.');
  } else {
    saveCopy();
    if (how === '--approve') writeFileSync(at(APPROVAL), `${JSON.stringify({ approvedBy: 'Randy Kendel', date: new Date().toISOString().slice(0, 10), sha256: fingerprint(t) }, null, 2)}\n`);
    console.log(approved(t) ? 'approved' : `not approved. Read ${COPY}`);
  }
}
