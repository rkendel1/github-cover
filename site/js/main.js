// Starts each experiment when it comes near the screen, and says so plainly when one cannot start.
import { $, el } from './kit.js';
const lines = JSON.parse($('#lines')?.textContent ?? '{}');
const start = async (x) => {
  const id = x.dataset.experiment, stage = $('.stage', x), box = $('.happened', x), what = $('.what', x), extra = $(`#data-${id}`);
  const happened = (text, tone = '') => { what.textContent = text; box.dataset.tone = tone; };
  try { x.dataset.state = 'starting'; const m = await import(`./experiments/${id}.js`); await m.default({ stage, happened, lines, data: extra ? JSON.parse(extra.textContent) : {} }); x.dataset.state = 'running'; }
  catch (e) { x.dataset.state = 'stopped'; stage.append(el('p', { className: 'unavailable' }, el('b', { textContent: 'This experiment could not start here. ' }), `${e.message} What you see is the recorded result, not a live one.`)); }
};
const near = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { near.unobserve(e.target); start(e.target); } }, { rootMargin: '300px' });
for (const x of document.querySelectorAll('[data-experiment]')) near.observe(x);
document.documentElement.dataset.ready = 'yes';
