// The page under test. It tries six ordinary ways to ask for something, and reports which answers came.
window.arrived = {}; const stopped = new Set(), here = new URL('./', document.currentScript.src).href, n = `?n=${Math.random().toString(36).slice(2)}`, add = (tag, props) => document.head.append(Object.assign(document.createElement(tag), props));
document.addEventListener('securitypolicyviolation', (e) => stopped.add(e.blockedURI.split('/').pop().split('?')[0]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), image = new Image(); image.onload = () => { arrived.image = true; }; image.src = `${here}image.svg${n}`;
add('script', { src: `${here}script.js${n}` }); fetch(`${here}data.json${n}`).then((r) => r.json()).then(() => { arrived.data = true; }).catch(() => {});
add('link', { rel: 'stylesheet', href: `${here}style.css${n}` }); import(`${here}module.js${n}`).then(() => { arrived.module = true; }).catch(() => {});
(async () => {
  for (let i = 0; i < 20; i++) { await wait(100); const s = getComputedStyle(document.documentElement); if (s.getPropertyValue('--style')) arrived.style = true; if (s.getPropertyValue('--imported')) arrived.imported = true; if (Object.keys(arrived).length + stopped.size >= 6) break; if (stopped.has('style.css') && Object.keys(arrived).length + stopped.size >= 5) break; }
  parent.postMessage({ doors: { arrived, stopped: [...stopped] } }, '*');
})();
