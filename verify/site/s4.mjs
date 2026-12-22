import { page, URL0, done } from './shot.mjs';
import { lessonsOf } from '../../src/data/index.js';
const some = (...ids) => ids.flatMap((t) => lessonsOf(t).map((l) => l.id));
const store = (o) => ['devstack_academy_v2', JSON.stringify({ version: 2, lessons: [], ...o })];
const shots = [
  ['v-home', { w: 1280, h: 1000 }, '', true],
  ['v-cheats', { w: 1280, h: 1000 }, 'cheats-mobile', true],
  ['v-cheats-sb', { w: 1280, h: 1000 }, 'cheats-springboot', true],
  ['v-project', { w: 1280, h: 1000 }, 'project-mobile', true],
  ['v-track', { w: 1280, h: 1000, store: store({ path: 'backend', lessons: some('github').concat('rx-1','rx-2','rx-3','nd-b1') }) }, 'track-nodejs', true],
  ['v-notes-390', { w: 390, h: 844, dpr: 1, touch: true }, 'lesson-sb-1-code', true],
  ['v-cheats-390', { w: 390, h: 844, dpr: 1, touch: true }, 'cheats-mobile', true],
];
for (const [name, opts, hash, full] of shots) { const p = await page(opts); await p.goto(URL0 + (hash ? '#' + hash : '')); await p.waitForTimeout(350); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `/tmp/shots/${name}.png`, fullPage: full }); if (p.errors.length) console.log(name, p.errors); await p.context().close(); }
await done();
