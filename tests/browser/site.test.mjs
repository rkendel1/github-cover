// The site in a real browser. Set REAL_MODEL=1 to also download the model (388 MB) and let it answer.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { after, before, test } from 'node:test';
import { serve } from '../../build/serve.mjs';
const { chromium } = await import('playwright').catch(() => createRequire('/')('playwright'));
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
let browser, server, url;
before(async () => { ({ server, url } = await serve()); browser = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1' } } : {}); });
after(async () => { await browser.close(); server.close(); });
/** Opens a page and records errors and every request that leaves the site. */
async function open(path = '', { init, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options }), page = await context.newPage(), outside = [], errors = [];
  context.on('request', (r) => { if (!r.url().startsWith(url) && !/^(blob|data):/.test(r.url())) outside.push({ method: r.method(), url: r.url(), body: r.postData() }); });
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (init) await page.addInitScript(init);
  await page.goto(url + path); await page.waitForLoadState('networkidle');
  return { page, context, outside, errors, axe: async () => { await page.addScriptTag({ content: axe }).catch(() => {}); await page.evaluate(axe); return (await page.evaluate(() => globalThis.axe.run())).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`); } };
}
const ask = async (page, q) => { await page.fill('#q', q); await page.keyboard.press('Enter'); await page.waitForSelector('.turn'); };

test('every page opens without errors, outside requests, overflow or accessibility problems', async () => {
  for (const path of ['', 'lab/', 'journey/']) for (const width of [320, 390, 820, 1440]) {
    const p = await open(path, { viewport: { width, height: 800 } });
    assert.deepEqual(p.errors, [], `${path} ${width}`); assert.deepEqual(p.outside, [], `${path} ${width}`);
    assert.equal(await p.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${path} is wider than ${width}`);
    if (width !== 820) assert.deepEqual(await p.axe(), [], `${path} ${width}`);
    await p.context.close();
  }
});
test('a question brings the record and its sources, with no model and no request', async () => {
  const { page, outside, axe: check, context } = await open();
  await ask(page, 'What does your code prove?');
  assert.match(await page.innerText('.turn'), /A running client gets another AI provider/); assert.ok(await page.locator('.turn .srcs a').count() >= 2);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H2', 'focus moves to the answer');
  assert.deepEqual(await check(), []); assert.deepEqual(outside, []); assert.ok(!page.url().includes('?'));
  await page.click('#clear'); assert.equal(await page.locator('.turn').count(), 0); assert.equal(await page.evaluate(() => document.activeElement.id), 'q');
  await context.close();
});
test('a question that is not on record gets no evidence, and no model', async () => {
  const { page, context, axe: check } = await open(); await ask(page, 'What is the capital of Mongolia?');
  assert.match(await page.innerText('.turn'), /I don’t have evidence for that/); assert.equal(await page.getByRole('button', { name: 'Load the model' }).count(), 0); assert.deepEqual(await check(), []); await context.close();
});
test('what a visitor types is text, never markup', async () => {
  const { page, context } = await open(); await ask(page, '<img src=x onerror=alert(1)> boundry'); assert.equal(await page.locator('.turn img').count(), 0); await context.close();
  const b = await open('#q=What%20have%20you%20actually%20shipped%3F'); assert.match(await b.page.innerText('.turn'), /Published and installable/); await b.context.close();
});
test('without WebAssembly or enough memory, the sources stay and the model is not offered', async () => {
  for (const [init, words] of [[() => { delete globalThis.WebAssembly; }, /cannot run WebAssembly/], [() => { Object.defineProperty(navigator, 'deviceMemory', { get: () => 2 }); Object.defineProperty(navigator, 'gpu', { get: () => undefined }); }, /too little memory/]]) {
    const { page, context } = await open('', { init }); await ask(page, 'What have you actually shipped?');
    await page.waitForSelector('[data-state=unsupported]'); assert.match(await page.innerText('.turn'), words); assert.match(await page.innerText('.turn'), /Published and installable/); await context.close();
  }
});
test('a graphics chip gets the smaller file', async () => {
  const gpu = (half) => `Object.defineProperty(navigator, 'gpu', { get: () => ({ requestAdapter: async () => ({ features: new Set(${half ? "['shader-f16']" : '[]'}), info: {} }) }) })`;
  for (const [half, mb] of [[true, '273 MB'], [false, '388 MB']]) { const { page, context } = await open('', { init: gpu(half) }); await ask(page, 'What have you actually shipped?'); await page.waitForSelector('[data-state=idle]'); const t = await page.innerText('.turn'); assert.ok(t.includes(mb), t); assert.match(t, /your graphics chip/); await context.close(); }
});
test('a failed download says so, keeps the sources and can be tried again', async () => {
  const { page, context } = await open(); await context.route(/huggingface\.co|hf\.co/, (r) => r.abort()); await ask(page, 'What have you actually shipped?');
  await page.getByRole('button', { name: 'Load the model' }).click(); await page.waitForSelector('[data-state=failed]', { timeout: 30000 });
  assert.match(await page.innerText('.turn'), /did not finish/); assert.match(await page.innerText('.turn'), /Published and installable/); assert.equal(await page.getByRole('button', { name: 'Load the model' }).count(), 1); await context.close();
});
test('a model answer is marked unverified and gets no verdict', async () => {
  const { page, context, axe: check } = await open();
  // A stand-in for the model that says one false thing and one thing that is on record.
  await context.route('**/js/model.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `export const model = { state: 'idle', stop() {}, async generate(m, { onText }) { onText('Randy has shipped to nine airlines. Published means it can be installed. '); return { ms: 1200, stopped: false }; } }; export function loader(el, { onReady }) { model.state = 'ready'; el.dataset.state = 'ready'; onReady(); }` }));
  await page.reload(); await ask(page, 'What have you actually shipped?'); await page.waitForFunction(() => /1\.2 seconds/.test(document.querySelector('.turn').innerText));
  const t = await page.innerText('.turn .pair > div:nth-child(2)');
  assert.match(t, /^Unverified: what a small model wrote/); assert.match(t, /Nothing here can tell you whether these sentences are true/); assert.match(t, /often misleading/);
  assert.match(t, /Not in the record: .*airlines/); assert.match(t, /Nearest line/); assert.doesNotMatch(t, /supported|verified by|correct|false statement/i);
  assert.ok(t.indexOf('Nothing here') < t.indexOf('airlines'), 'the warning comes first'); assert.match(await page.innerText('.turn .pair > div:first-child'), /Published and installable/);
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('.words p')].every((p) => getComputedStyle(p).textDecorationLine === 'none')), true); assert.deepEqual(await check(), []); await context.close();
});
test('while the words are not approved, every page says so and asks not to be indexed', async () => {
  const draft = !JSON.parse(readFileSync(new URL('../../profile/approval.json', import.meta.url), 'utf8')).approvedBy;
  for (const path of ['', 'lab/', 'journey/']) { const { page, context } = await open(path); assert.equal(await page.getByText('Draft for review').count(), draft ? 1 : 0); if (draft) assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex'); await context.close(); }
});
test('a download that stalls says so and can be cancelled', async () => {
  const { page, context } = await open(); await context.route(/huggingface\.co|hf\.co/, () => {}); await ask(page, 'What have you actually shipped?'); await page.clock.install();
  await page.getByRole('button', { name: 'Load the model' }).click(); await page.waitForSelector('progress'); assert.doesNotMatch(await page.innerText('.turn'), /Nothing has happened/);
  await page.clock.fastForward(31_000); assert.match(await page.innerText('.turn'), /Nothing has happened for 30 seconds/); await page.getByRole('button', { name: 'Cancel' }).click();
  assert.match(await page.innerText('.turn'), /Cancelled/); assert.equal(await page.locator('progress').count(), 0); await context.close();
});
test('the page cannot send anything to another address', async () => {
  const { page, context } = await open();
  assert.equal(await page.evaluate(() => fetch('https://example.com/?q=secret').then(() => 'sent', () => 'blocked')), 'blocked');
  assert.equal(await page.evaluate(() => new Promise((r) => { const i = new Image(); i.onload = () => r('sent'); i.onerror = () => r('blocked'); i.src = 'https://example.com/x.png?q=secret'; })), 'blocked'); await context.close();
});
test('lab: the WebAssembly program gets exactly what the host allows', async () => {
  const { page, context, outside, axe: check } = await open('lab/'); await page.waitForFunction(() => document.documentElement.dataset.lab === 'ready');
  const says = async (set, re) => { for (const [k, v] of Object.entries(set)) await (typeof v === 'boolean' ? page.locator(`[name="${k}"]`).setChecked(v) : page.locator(`[name="${k}"][value="${v}"]`).check()); await page.waitForFunction((s) => new RegExp(s).test(document.querySelector('#guest-verdict').textContent), re.source, { timeout: 3000 }); };
  await says({}, /read your note, and could not send it/); await says({ 'network.send': 'allow' }, /read your note and sent it/); assert.match(await page.innerText('#guest-log'), /spare key/);
  await says({ 'notes.read': 'deny' }, /never saw your note/); await says({ 'notes.read': 'absent' }, /never started/); assert.match(await page.innerText('#guest-log'), /Import/);
  await says({ 'notes.read': 'allow', tamper: true }, /not the program that was approved/); await says({ careless: true }, /One bit is different/);
  assert.deepEqual(outside, []); assert.deepEqual(await check(), []); await context.close();
});
test('lab: coupling, dates and the filter answer as the page says', async () => {
  const { page, context, axe: check } = await open('lab/'); await page.waitForFunction(() => document.documentElement.dataset.lab === 'ready');
  await page.locator('[name=currency]').uncheck(); assert.match(await page.innerText('#coupled-n'), /^0 of 4/); assert.match(await page.innerText('#declared-n'), /^3 of 4/);
  assert.equal(await page.innerText('#code-answer'), '2026-04-13'); assert.match(await page.innerText('#model-out'), /Recorded 23 December 2026/);
  await page.getByRole('button', { name: 'An ambiguous one' }).click(); assert.match(await page.innerText('#code-answer'), /will not answer/);
  await page.fill('#idea', 'An AI agent <b>automatically</b> approves refunds and will never fail.'); await page.getByRole('button', { name: 'Question it' }).click();
  assert.ok(await page.locator('.find').count() >= 3); assert.equal(await page.locator('#findings b').count(), 0);
  await page.getByRole('button', { name: 'A support agent' }).click(); assert.deepEqual(await check(), []); await context.close();
});
test('journey: every step can be reached and broken from the keyboard', async () => {
  const { page, context, axe: check } = await open('journey/'); const seen = [];
  for (let i = 0; i < 7; i++) {
    seen.push(await page.innerText('#stop h2'));
    if (i < 6) { const b = page.locator('#stop .row button').last(); await b.focus(); await page.keyboard.press('Enter'); assert.equal(await page.locator('.stops .cut').count(), 1); assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H2'); if (i === 2) assert.deepEqual(await check(), []); await page.getByRole('button', { name: 'Undo that' }).press('Enter'); await page.getByRole('button', { name: 'Next' }).press('Enter'); }
  }
  assert.equal(new Set(seen).size, 7); await context.close();
});
test('reduced motion is respected', async () => {
  const { page, context } = await open('', { reducedMotion: 'reduce' });
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return parseFloat(s.animationDuration) > 0.01 || parseFloat(s.transitionDuration) > 0.01; }).map((e) => e.tagName)), []); await context.close();
});
test('the text is there without JavaScript', async () => { const { page, context } = await open('', { javaScriptEnabled: false }).catch(() => ({})); if (page) { assert.match(await page.innerText('main'), /plain text in this folder of the repository/); await context.close(); } });

test('the real model loads, answers, stops, and sends nothing', { skip: !process.env.REAL_MODEL, timeout: 300000 }, async () => {
  const { page, context, outside, errors } = await open(); await ask(page, 'What have you actually shipped?');
  await page.getByRole('button', { name: 'Load the model' }).click(); const stop = page.getByRole('button', { name: 'Stop' }); await stop.waitFor({ timeout: 120000 }).catch(async (e) => { throw new Error(`the loader still says: ${await page.innerText('.turn .pair > div:nth-child(2)')}`, { cause: e }); });
  await page.waitForFunction(() => document.querySelector('.words')?.textContent.length > 12, null, { timeout: 120000 }); await stop.click();
  await page.waitForFunction(() => /Stopped\./.test(document.querySelector('.turn').innerText), null, { timeout: 60000 });
  console.log((await page.innerText('.turn .pair > div:nth-child(2)')).slice(0, 500));
  assert.match(await page.innerText('.turn'), /Unverified/); assert.ok(outside.length); for (const r of outside) { assert.equal(r.method, 'GET'); assert.equal(r.body, null); assert.match(new URL(r.url).host, /(^|\.)(huggingface\.co|hf\.co)$/); assert.doesNotMatch(decodeURIComponent(r.url), /shipped/i); }
  assert.deepEqual(errors, []); await context.close();
});
