import { page, URL0, done } from './shot.mjs';
const d = await import('../../src/data/index.js'); let bad = 0;
const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
const p = await page({ w: 1280, h: 900 }); await p.clock.install({ time: new Date('2026-12-24T10:00:00') }); await p.goto(URL0 + '#review');
const go = async (h) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(80); };
ok('empty review explains itself', (await p.locator('main').innerText()).includes('Nothing to review today'));
await go('lesson-rx-1-quiz'); const l = d.lessonById['rx-1'];
for (const [i, q] of l.questions.entries()) await p.locator('article ol.space-y-10 > li').nth(i).getByRole('button', { name: i === 1 ? q.options[(q.answer + 1) % q.options.length] : q.options[q.answer], exact: true }).click();
ok('quiz says when it comes back', (await p.locator('article').innerText()).includes('comes back tomorrow'));
await go('cards-react'); await p.getByRole('button', { name: /Turn the card/ }).click(); await p.getByRole('button', { name: 'I knew it' }).click();
await go('review'); ok('nothing yet, but tomorrow', (await p.locator('main').innerText()).includes('The next review is tomorrow'), await p.locator('main').innerText());
await p.clock.setSystemTime(new Date('2026-12-25T09:00:00')); await go(''); await p.reload(); await p.waitForTimeout(100);
ok('home shows the review', (await p.locator('main').innerText()).includes('1 question or card')); ok('number in the menu', (await p.getByRole('link', { name: /^Review/ }).first().innerText()).includes('1'));
await p.screenshot({ path: '/tmp/shots/r-home.png' });
await go('review'); ok('the missed question is here', (await p.locator('main').innerText()).includes(l.questions[1].question.replace(/`/g, '')), await p.locator('main').innerText());
await p.screenshot({ path: '/tmp/shots/r-question.png' });
await p.locator('label.option').filter({ hasText: l.questions[1].options[0] }).first().click(); await p.getByRole('button', { name: 'Check', exact: true }).click(); ok('link to the lesson', await p.getByRole('link', { name: 'Read the lesson again' }).getAttribute('href') === '#lesson-rx-1');
await p.getByRole('button', { name: 'Next' }).click(); const t = await p.locator('main').innerText(); ok('summary', t.includes('You knew 1 of 1') && t.includes('The next review is on Sunday'), t);
await p.screenshot({ path: '/tmp/shots/r-done.png' });
await p.clock.setSystemTime(new Date('2026-12-28T09:00:00')); await go(''); await p.reload(); await go('review'); ok('two are due after three days', (await p.locator('main').innerText()).includes('1 of 2'), await p.locator('main').innerText());
// many
const many = Object.fromEntries(d.QUESTIONS.slice(0, 40).map((q) => [q.id, { step: 0, due: '2026-12-20' }])); await p.evaluate((r) => localStorage.setItem('devstack_academy_v2', JSON.stringify({ version: 2, review: r })), many); await p.goto(URL0 + '?x#review'); await p.waitForTimeout(100);
for (let i = 0; i < 15; i++) { await p.locator('.option-open').first().click(); await p.getByRole('button', { name: 'Check', exact: true }).click(); await p.getByRole('button', { name: 'Next' }).click(); }
const m = await p.locator('main').innerText(); ok('stops after 15 and offers more', /You knew \d+ of 15/.test(m) && m.includes('Go on with 15 more'), m); await p.getByRole('button', { name: /Go on with/ }).click(); ok('goes on', (await p.locator('main').innerText()).includes('1 of 15'));
ok('no errors', !p.errors.length, p.errors);
const s = await page({ w: 1024, h: 700 }); await s.goto(URL0); ok('header fits at 1024', await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('header').offsetHeight < 80));
for (const w of [320, 390]) { const q = await page({ w, h: 800, touch: true }); await q.goto(URL0); await q.evaluate((r) => localStorage.setItem('devstack_academy_v2', JSON.stringify({ version: 2, review: r })), many); await q.goto(URL0 + '?y#review'); await q.waitForTimeout(100); ok('fits ' + w, await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); }
console.log(bad ? 'FAILED ' + bad : 'ALL GOOD'); await done();
