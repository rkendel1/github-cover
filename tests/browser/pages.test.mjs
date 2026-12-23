// Every page: loads, fits, is accessible, says what it must, and works when something is missing.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { browser, exp, open, PAGES, url, wander } from './browser.mjs';

for (const half of [0, 1]) test(`every page opens without errors, outside requests, overflow or accessibility problems, at four widths (${half + 1} of 2)`, { timeout: 600000 }, async () => {
  for (const path of PAGES.filter((_, i) => i % 2 === half)) await Promise.all([320, 390, 820, 1440].map(async (width) => {
    const p = await open(path, { viewport: { width, height: 800 } }); await wander(p.page);
    // The page inside the experiment about a list is meant to be refused things. Those refusals are its result.
    assert.deepEqual(p.errors.filter((e) => !/run\/doors\//.test(e)), [], `${path} ${width}`); assert.deepEqual(p.outside, [], `${path} ${width}`);
    assert.equal(await p.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${path} is wider than ${width}`);
    assert.deepEqual(await p.page.evaluate(() => [...document.querySelectorAll('[data-experiment]')].filter((x) => x.dataset.state === 'stopped').map((x) => x.id)), [], `${path} ${width}`);
    if ([390, 1440].includes(width)) assert.deepEqual(await p.axe(), [], `${path} ${width}`);
    await p.context.close();
  }));
});
test('while the words are not approved, every page says so and asks not to be indexed', async () => {
  const draft = !JSON.parse(readFileSync(new URL('../../profile/approval.json', import.meta.url), 'utf8')).approvedBy;
  for (const path of PAGES) { const { page, context } = await open(path); assert.equal(await page.getByText('Draft for review').count(), draft ? 1 : 0); if (draft) assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex'); await context.close(); }
});
test('the page cannot send anything to another address', async () => {
  const { page, context } = await open();
  assert.equal(await page.evaluate(() => fetch('https://example.com/?q=secret').then(() => 'sent', () => 'blocked')), 'blocked');
  assert.equal(await page.evaluate(() => new Promise((r) => { const i = new Image(); i.onload = () => r('sent'); i.onerror = () => r('blocked'); i.src = 'https://example.com/x.png?q=secret'; })), 'blocked'); await context.close();
});
test('reduced motion is respected', async () => {
  const { page, context } = await open('', { reducedMotion: 'reduce' });
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return parseFloat(s.animationDuration) > 0.01 || parseFloat(s.transitionDuration) > 0.01; }).map((e) => e.tagName)), []); await context.close();
});

test('when the code cannot load, the page says so and keeps the recorded result', async () => {
  const { page, context } = await open('evidence/'); await context.route('**/run/**', (r) => r.abort()); await page.goto(`${url}break/#cent`); await page.waitForFunction(() => /could not/.test(document.querySelector('#cent').textContent)); assert.match(await page.innerText('#cent'), /The exhibit/); await page.goto(`${url}architecture/`); await page.waitForFunction(() => /could not start here/.test(document.querySelector('.machine .what').textContent)); assert.ok(await page.getByRole('button', { name: 'Start the application' }).count()); await context.close();
});
test('without JavaScript the text, the evidence and the recorded results are still there', async () => {
  for (const [path, re] of [['', /Software was never/], ['break/', /4 of the 19 tests fail/], ['architecture/', /What it depends on|It depends on/], ['decision/', /The decision stands/], ['evidence/', /330/], ['ask/', /plain text in this folder/]]) { const context = await browser.newContext({ javaScriptEnabled: false }), page = await context.newPage(); await page.goto(url + path); assert.match(await page.innerText('main'), re, path); await context.close(); }
});
