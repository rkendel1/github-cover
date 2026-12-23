// Ask, with and without the model. Set REAL_MODEL=1 to also download the model (388 MB) and let it answer.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ask, open } from './browser.mjs';

test('a question brings the record and its sources, with no model and no request', async () => {
  const { page, outside, axe: check, context } = await open('ask/');
  await ask(page, 'What does your code prove?');
  assert.match(await page.innerText('.turn'), /A running client gets another AI provider/); assert.ok(await page.locator('.turn .srcs a').count() >= 2);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H2', 'focus moves to the answer');
  assert.deepEqual(await check(), []); assert.deepEqual(outside, []); assert.ok(!page.url().includes('?'));
  await page.click('#clear'); assert.equal(await page.locator('.turn').count(), 0); assert.equal(await page.evaluate(() => document.activeElement.id), 'q');
  await context.close();
});
test('a question that is not on record gets no evidence, and no model', async () => {
  const { page, context, axe: check } = await open('ask/'); await ask(page, 'What is the capital of Mongolia?');
  assert.match(await page.innerText('.turn'), /I don’t have evidence for that/); assert.equal(await page.getByRole('button', { name: 'Load the model' }).count(), 0); assert.deepEqual(await check(), []); await context.close();
});
test('what a visitor types is text, never markup', async () => {
  const { page, context } = await open('ask/'); await ask(page, '<img src=x onerror=alert(1)> boundry'); assert.equal(await page.locator('.turn img').count(), 0); await context.close();
  const b = await open('ask/#q=What%20have%20you%20actually%20shipped%3F'); assert.match(await b.page.innerText('.turn'), /Published and installable/); await b.context.close();
});
test('without WebAssembly or enough memory, the sources stay and the model is not offered', async () => {
  for (const [init, words] of [[() => { delete globalThis.WebAssembly; }, /cannot run WebAssembly/], [() => { Object.defineProperty(navigator, 'deviceMemory', { get: () => 2 }); Object.defineProperty(navigator, 'gpu', { get: () => undefined }); }, /too little memory/]]) {
    const { page, context } = await open('ask/', { init }); await ask(page, 'What have you actually shipped?');
    await page.waitForSelector('[data-state=unsupported]'); assert.match(await page.innerText('.turn'), words); assert.match(await page.innerText('.turn'), /Published and installable/); await context.close();
  }
});
test('a graphics chip gets the smaller file', async () => {
  const gpu = (half) => `Object.defineProperty(navigator, 'gpu', { get: () => ({ requestAdapter: async () => ({ features: new Set(${half ? "['shader-f16']" : '[]'}), info: {} }) }) })`;
  for (const [half, mb] of [[true, '273 MB'], [false, '388 MB']]) { const { page, context } = await open('ask/', { init: gpu(half) }); await ask(page, 'What have you actually shipped?'); await page.waitForSelector('[data-state=idle]'); const t = await page.innerText('.turn'); assert.ok(t.includes(mb), t); assert.match(t, /your graphics chip/); await context.close(); }
});
test('a failed download says so, keeps the sources and can be tried again', async () => {
  const { page, context } = await open('ask/'); await context.route(/huggingface\.co|hf\.co/, (r) => r.abort()); await ask(page, 'What have you actually shipped?');
  await page.getByRole('button', { name: 'Load the model' }).click(); await page.waitForSelector('[data-state=failed]', { timeout: 30000 });
  assert.match(await page.innerText('.turn'), /did not finish/); assert.match(await page.innerText('.turn'), /Published and installable/); assert.equal(await page.getByRole('button', { name: 'Load the model' }).count(), 1); await context.close();
});
test('a model answer is marked unverified and gets no verdict', async () => {
  const { page, context, axe: check } = await open('ask/');
  // A stand-in for the model that says one false thing and one thing that is on record.
  await context.route('**/js/model.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `export const model = { state: 'idle', stop() {}, async generate(m, { onText }) { onText('Randy has shipped to nine airlines. Published means it can be installed. '); return { ms: 1200, stopped: false }; } }; export function loader(el, { onReady }) { model.state = 'ready'; el.dataset.state = 'ready'; onReady(); }` }));
  await page.reload(); await ask(page, 'What have you actually shipped?'); await page.waitForFunction(() => /1\.2 seconds/.test(document.querySelector('.turn').innerText));
  const t = await page.innerText('.turn .pair > div:nth-child(2)');
  assert.match(t, /^Unverified: what a small model wrote/); assert.match(t, /Nothing here can tell you whether these sentences are true/); assert.match(t, /often misleading/);
  assert.match(t, /Not in the record: .*airlines/); assert.match(t, /Nearest line/); assert.doesNotMatch(t, /supported|verified by|correct|false statement/i);
  assert.ok(t.indexOf('Nothing here') < t.indexOf('airlines'), 'the warning comes first'); assert.match(await page.innerText('.turn .pair > div:first-child'), /Published and installable/);
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('.words p')].every((p) => getComputedStyle(p).textDecorationLine === 'none')), true); assert.deepEqual(await check(), []); await context.close();
});
test('a download that stalls says so and can be cancelled', async () => {
  const { page, context } = await open('ask/'); await context.route(/huggingface\.co|hf\.co/, () => {}); await ask(page, 'What have you actually shipped?'); await page.clock.install();
  await page.getByRole('button', { name: 'Load the model' }).click(); await page.waitForSelector('progress'); assert.doesNotMatch(await page.innerText('.turn'), /Nothing has happened/);
  await page.clock.fastForward(31_000); assert.match(await page.innerText('.turn'), /Nothing has happened for 30 seconds/); await page.getByRole('button', { name: 'Cancel' }).click();
  assert.match(await page.innerText('.turn'), /Cancelled/); assert.equal(await page.locator('progress').count(), 0); await context.close();
});
test('the real model loads, answers, stops, and sends nothing', { skip: !process.env.REAL_MODEL, timeout: 300000 }, async () => {
  const { page, context, outside, errors } = await open('ask/'); await ask(page, 'What have you actually shipped?');
  await page.getByRole('button', { name: 'Load the model' }).click(); const stop = page.getByRole('button', { name: 'Stop' }); await stop.waitFor({ timeout: 120000 }).catch(async (e) => { throw new Error(`the loader still says: ${await page.innerText('.turn .pair > div:nth-child(2)')}`, { cause: e }); });
  await page.waitForFunction(() => document.querySelector('.words')?.textContent.length > 12, null, { timeout: 120000 }); await stop.click();
  await page.waitForFunction(() => /Stopped\./.test(document.querySelector('.turn').innerText), null, { timeout: 60000 });
  console.log((await page.innerText('.turn .pair > div:nth-child(2)')).slice(0, 500));
  assert.match(await page.innerText('.turn'), /Unverified/); assert.ok(outside.length); for (const r of outside) { assert.equal(r.method, 'GET'); assert.equal(r.body, null); assert.match(new URL(r.url).host, /(^|\.)(huggingface\.co|hf\.co)$/); assert.doesNotMatch(decodeURIComponent(r.url), /shipped/i); }
  assert.deepEqual(errors, []); await context.close();
});
