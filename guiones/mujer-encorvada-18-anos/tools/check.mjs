// Clawd framing check: node films/<name>/tools/check.mjs films/<name> [step]
// Renders at very low supersampling and reads window.__cl (Clawd's box in frame fractions) at each step; flags him cut by the frame or reaching below 0.745
// (the subtitle text sits between ≈0.74 and 0.818 from the top; Clawd stays above it).
import { openDemo, closeServer } from '../../../core/render/page.mjs';
const [dir, st = '0.25'] = process.argv.slice(2);
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, q: 'ssaa=0.2&nosub=1' });
const DUR = await page.evaluate(() => window.DUR);
let bad = 0;
for (let t = 0; t <= DUR; t += +st) {
  const c = await page.evaluate(t => { window.render(t); return window.__cl; }, t);
  const msg = [];
  if (c.l < 0) msg.push('cut left'); if (c.r > 1) msg.push('cut right'); if (c.top < 0) msg.push('cut top'); if (c.bot > 1) msg.push('cut bottom');
  else if (c.bot > .745) msg.push('over subtitles');
  if (msg.length) { bad++; console.log(t.toFixed(2), c.id, JSON.stringify(c), msg.join(', ')); }
}
console.log(bad ? `${bad} problem frames` : 'Clawd OK in every frame');
await browser.close(); closeServer();
