import { page, URL0, done } from './shot.mjs';
const shots = [
  ['home-full', { w: 1280, h: 900 }, '', true],
  ['flow-1', { w: 1280, h: 900 }, '#lesson-mb-1', true],
  ['flow-14-dark', { w: 1280, h: 900, dark: true }, '#lesson-mb-14', true],
  ['flow-phone', { w: 390, h: 844, dpr: 2 }, '#lesson-mb-14', true],
  ['tabs', { w: 1280, h: 1000 }, '#lesson-mb-9-code', true],
  ['tabs-phone', { w: 390, h: 844, dpr: 2 }, '#lesson-mb-9-code', false],
  ['exams', { w: 1280, h: 1100 }, '#exams', true],
  ['track-mobile', { w: 1280, h: 900 }, '#track-mobile', false],
  ['track-node', { w: 1280, h: 900 }, '#track-nodejs', false],
  ['json', { w: 1280, h: 900 }, '#lesson-nd-b2-code', false],
  ['docker', { w: 1280, h: 1000 }, '#lesson-sb-p3-code', false],
];
for (const [name, opts, hash, full] of shots) {
  const p = await page(opts);
  await p.goto(URL0 + hash); await p.waitForSelector('h1'); await p.waitForTimeout(250);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `/tmp/shots/${name}.png`, fullPage: full });
  if (p.errors.length) console.log(name, p.errors);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (over > 0) console.log(name, 'too wide by', over);
}
await done(); console.log('done');
