// The experiments, the running application and the decision, used the way a visitor would.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { browser, exp, open, url, wander } from './browser.mjs';

test('journey: from the front page to an experiment, its evidence, the source, and what it does not show', async () => {
  const { page, context, outside } = await open(''); await page.getByRole('link', { name: 'Cross-examine me.' }).first().click(); const c = exp(page, 'cent'); await c.says(/^106 of 106 match/);
  await c.press('Add a cent'); await c.says(/^93 of 106/); assert.ok(await c.x.locator('.wall .no').count() === 13);
  await c.press('Run its own tests'); await page.waitForFunction(() => /4 of 19 tests fail/.test(document.querySelector('#cent .tests').textContent), null, { timeout: 60000 });
  assert.match(await c.x.innerText(), /What it does not show/); await c.x.getByRole('link', { name: 'The exhibit' }).click(); await page.waitForURL(/evidence\/xls-intel/);
  const t = await page.innerText('main'); for (const re of [/\b19\b/, /\b4\b/, /375\.73/, /What it does not show/, /git checkout caf82003154f/]) assert.match(t, re); assert.ok(await page.locator('a[href*="/blob/caf82003154f"]').count() >= 3);
  await page.getByRole('link', { name: 'It said it was done. Was it?' }).click(); await page.waitForURL(/know\//); assert.deepEqual(outside, []); await context.close();
});
test('cent: a visitor’s own line runs, a line that is not JavaScript says so, and a line that never ends is stopped', async () => {
  const { page, context, outside } = await open('break/#cent'), c = exp(page, 'cent'), input = c.x.locator('.gap input'); await c.says(/^106 of 106/);
  await input.fill('a - -b'); await c.says(/^106 of 106/); await input.fill('a + b + 1'); await c.says(/different now/); assert.ok(await c.x.locator('.wall .no').count() > 0);
  await input.fill('a +'); await c.says(/cannot read this line/); await input.fill('(() => { for (;;); })()'); await c.says(/stopped it|did not finish/); await c.press('As written'); await c.says(/^106 of 106/);
  assert.equal(new URL(page.url()).hash, '#cent', 'the address never carries the line'); assert.deepEqual(outside, []); await context.close();
});
test('byte: one changed byte is refused, and without the check an altered program runs', async () => {
  const { page, context } = await open('break/#byte'), c = exp(page, 'byte'); await c.says(/^It ran, in your browser, and wrote 1/);
  await c.press('Turn its 1 into a 9'); await c.says(/^Refused before it ran/); await c.x.getByLabel('Run it even if its name is wrong').check(); await c.says(/wrote 9/); await c.press('Put it back'); await c.says(/^It ran, in your browser, and wrote 1/);
  await c.x.getByLabel('Give it access to storage').uncheck(); await c.says(/never started/); await context.close();
});
test('release, saved, citation, mass, provider: each reacts to what the visitor does', async () => {
  const { page, context } = await open('break/'); const go = async (id) => { await page.evaluate((id) => { location.hash = id; }, id); return exp(page, id); };
  let c = await go('release'); await c.says(/^Accepted/); await c.x.locator('textarea').last().fill('Install 5 updates.'); await c.says(/^Refused|refused/i);
  c = await go('saved'); await c.says(/^Waiting for approval/); await c.press('Start it without asking'); await c.says(/not|refus|approv/i); await c.x.getByLabel('Do nothing, and say it is saved').check(); await c.press('Approve it'); await c.says(/not|Oslo|un/i); assert.match(await c.x.innerText(), /The record says\s+Oslo/);
  c = await go('citation'); await c.says(/^Kept, and confirmed/); await c.press('Improve the wording'); await c.says(/not|thrown|discard/i);
  c = await go('mass'); await c.says(/Flagged: that is below/); await c.press('Off, as in the GitHub fault'); await c.says(/Not flagged/);
  c = await go('provider'); await c.says(/provider-one/); await c.x.getByLabel('Provider two').check(); await c.says(/provider-two/); await context.close();
});
test('the original tests run against the line as it is now: they fail with the fault and pass again without it', async () => {
  const { page, context } = await open('break/');
  for (const [id, fault, passes, fails] of [['cent', 'Add a cent', 19, 4], ['release', null, 8, 1], ['saved', 'Always, as in the GitHub fault', 3, 1], ['mass', 'Off, as in the GitHub fault', 5, 1]]) {
    await page.evaluate((id) => { location.hash = id; }, id); const c = exp(page, id); await page.waitForFunction((id) => document.getElementById(id).dataset.state === 'running', id);
    const says = (re) => page.waitForFunction(([id, re]) => new RegExp(re).test(document.querySelector(`#${id} .tests`).textContent), [id, re.source], { timeout: 60000 }), run = async (re) => { await page.waitForTimeout(700); await c.press('Run its own tests'); await says(re); };
    await run(new RegExp(`All ${passes} tests pass`)); if (fault) await c.press(fault); else await c.x.locator('.line .row button').nth(1).click(); await run(new RegExp(`${fails} of ${passes} tests fail`)); await c.press('As written'); await run(new RegExp(`All ${passes} tests pass`));
  }
  await context.close();
});
test('doors: a list lets out what it forgot, and stopping everything lets out nothing', async () => {
  const { page, context } = await open('break/#doors'), c = exp(page, 'doors'); await c.says(/^3 of 6 requests got out/); await c.x.getByLabel(/^No list/).check(); await c.press('Open the page again'); await c.says(/^(None|Nothing|0 of 6)/); await context.close();
});
test('architecture: an invoice is approved, paid into silence, found out about, and paid once', async () => {
  const { page, context, outside, axe: check } = await open('architecture/', { reducedMotion: 'reduce' }), says = (re) => page.waitForFunction((re) => new RegExp(re).test(document.querySelector('.machine .what').textContent), re.source, { timeout: 15000 }), press = (n) => page.getByRole('button', { name: n, exact: true }).click(), part = (id) => page.locator(`#parts [data-part=${id}] a, #parts [data-part=${id}] button`).first().click();
  await says(/^Running/); await press('Nadia submits an invoice'); await says(/waiting for approval/); await part('outside'); await page.getByLabel('pays, and goes silent').check(); await press('Ada approves it'); await says(/is approved/); await press('Ada pays it'); await says(/Nobody knows whether it was paid/);
  assert.match(await page.innerText('#invoices'), /unknown/); assert.match(await page.innerText('#moved'), /paid 1,200/); assert.deepEqual(await check(), []);
  await page.getByLabel('pays and says so').check(); await press('Find out what happened'); await says(/It had been paid/); assert.equal((await page.innerText('#moved')).match(/paid 1,200/g).length, 1);
  await part('authority'); await page.getByLabel(/the authority does not answer/).check(); await press('Nadia submits an invoice'); await says(/^Refused/); assert.deepEqual(outside, []); await context.close();
});
test('architecture: one changed letter, and it does not start', async () => {
  const { page, context } = await open('architecture/#execution'); await page.waitForFunction(() => /^Running/.test(document.querySelector('.machine .what').textContent)); await page.getByLabel(/Change one letter/).check(); await page.waitForFunction(() => /^Refused before it started/.test(document.querySelector('.machine .what').textContent)); assert.match(await page.innerText('#invoices'), /Nothing is running/); await context.close();
});
test('architecture: the same store comes back with its records, and another store starts empty', async () => {
  const { page, context } = await open('architecture/#data'); const said = (re) => page.waitForFunction((re) => new RegExp(re).test(document.querySelector('.machine .what').textContent), re), store = (name) => page.locator('.panel[data-part=data]').getByLabel(name, { exact: true }).check();
  await said('^Running'); await page.getByRole('button', { name: 'Nadia submits an invoice' }).click(); await said('waiting');
  await store('None'); await said('The store is gone'); await store('FeltDB'); await said('^The same store is back, with its records'); assert.match(await page.innerText('#invoices'), /1042/);
  await store('A JavaScript Map'); await said('The new store is empty'); assert.doesNotMatch(await page.innerText('#invoices'), /1042/); await context.close();
});
test('decision: disputing a statement changes what follows, and an objection stays in this browser', async () => {
  const { page, context, outside, axe: check } = await open('decision/'); const verdict = () => page.innerText('#verdict'); assert.match(await verdict(), /^The decision stands/); assert.match(await page.innerText('p:has(> #objections)'), /^You dispute nothing yet\. Your objections stay in this browser\.\s*$/);
  await page.locator('[data-id=control] button').click(); assert.match(await verdict(), /back in the race/); await page.locator('[data-id=control] textarea').fill('<b>Nobody</b> asked for it'); await page.reload(); assert.match(await verdict(), /back in the race/); assert.equal(await page.locator('[data-id=control] textarea').inputValue(), '<b>Nobody</b> asked for it');
  assert.match(decodeURIComponent(await page.locator('#send').getAttribute('href')), /asked for it/); assert.deepEqual(await check(), []); await page.locator('[data-id=control] button').click(); assert.match(await verdict(), /^The decision stands/); assert.deepEqual(outside, []); await context.close();
});
test('your idea: the filter quotes it back as text', async () => {
  const { page, context, axe: check } = await open('your-idea/'); await page.fill('#idea', 'An AI agent <b>automatically</b> approves refunds and will never fail.'); await page.getByRole('button', { name: 'Question it' }).click();
  assert.ok(await page.locator('.find').count() >= 3); assert.equal(await page.locator('#findings b').count(), 0); assert.deepEqual(await check(), []); await context.close();
});
test('doubt: the date is worked out by code, and the model answers are marked as recorded', async () => {
  const { page, context } = await open('doubt/'); await wander(page); assert.match(await page.innerText('.due'), /Due 13 April 2026/); assert.match(await page.innerText('.due'), /recorded 23 December 2026/i); await page.getByRole('button', { name: 'An ambiguous one' }).click(); assert.doesNotMatch(await page.innerText('.due h3, .due #due-answer').catch(() => ''), /Due \d/); await context.close();
});
test('the keyboard reaches and uses everything in the first experiment', async () => {
  const { page, context } = await open('break/'), c = exp(page, 'cent'); await c.says(/^106 of 106/); await page.keyboard.press('Tab'); assert.match(await page.evaluate(() => document.activeElement.textContent), /skip/i);
  for (let i = 0; i < 60 && !(await page.evaluate(() => document.activeElement.matches('#cent .gap input'))); i++) await page.keyboard.press('Tab'); assert.ok(await page.evaluate(() => document.activeElement.matches('#cent .gap input')), 'the line can be reached');
  await page.keyboard.press('Control+A'); await page.keyboard.type('a'); await c.says(/different now/); assert.ok(await page.evaluate(() => { const s = getComputedStyle(document.activeElement.closest('.gap')); return s.outlineStyle !== 'none' || s.boxShadow !== 'none'; }), 'the focus can be seen'); await context.close();
});
