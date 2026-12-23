// Opens the built site in a real browser, for the tests beside this file.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { after, before } from 'node:test';
import { serve } from '../../build/serve.mjs';
const { chromium } = await import('playwright').catch(() => createRequire('/')('playwright'));
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
export let browser, url; let server;
before(async () => { ({ server, url } = await serve()); browser = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1' } } : {}); });
after(async () => { await browser.close(); server.close(); });
/** Opens a page and records errors and every request that leaves the site. */
export async function open(path = '', { init, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options }), page = await context.newPage(), outside = [], errors = [];
  context.on('request', (r) => { if (!r.url().startsWith(url) && !/^(blob|data):/.test(r.url())) outside.push({ method: r.method(), url: r.url(), body: r.postData() }); });
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (init) await page.addInitScript(init);
  await page.goto(url + path); await page.waitForLoadState('networkidle');
  return { page, context, outside, errors, axe: async () => { await page.addScriptTag({ content: axe }).catch(() => {}); await page.evaluate(axe); return (await page.evaluate(() => globalThis.axe.run())).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`); } };
}
export const PAGES = ['', 'break/', 'move/', 'know/', 'doubt/', 'compose/', 'architecture/', 'decision/', 'evidence/', ...['portability', 'xls-intel', 'resolver', 'bx', 'distribution-protocol', 'boundry-review', 'browser-agent-runtime'].map((s) => `evidence/${s}/`), 'ask/', 'your-idea/'];
export const exp = (page, id) => { const x = page.locator(`#${id}`); return { x, says: (re) => page.waitForFunction(([id, re]) => new RegExp(re).test(document.querySelector(`#${id} .what`).textContent), [id, re.source], { timeout: 15000 }).catch(async (e) => { throw new Error(`${id} says “${await x.locator('.what').innerText()}”, not ${re}`, { cause: e }); }), press: (name) => x.getByRole('button', { name, exact: true }).click() }; };
export const wander = async (page) => { for (let y = 0, h = await page.evaluate(() => document.body.scrollHeight); y < h; y += 700) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60); } await page.waitForFunction(() => [...document.querySelectorAll('[data-experiment]')].every((x) => x.hidden || ['running', 'stopped'].includes(x.dataset.state)), null, { timeout: 20000 }); await page.waitForTimeout(300); };
export const ask = async (page, q) => { await page.fill('#q', q); await page.keyboard.press('Enter'); await page.waitForSelector('.turn'); };

