import { page, URL0, done } from './shot.mjs';
const d = await import('../../src/data/index.js');
const only = process.argv[2];
let bad = 0;
const p = await page({ w: 1100, h: 900 }); await p.goto(URL0);
for (const l of d.LESSONS.filter((x) => x.build && (!only || x.id === only))) {
  await p.evaluate(() => sessionStorage.clear());
  await p.evaluate((h) => { location.hash = h; }, `lesson-${l.id}-practice`);
  const sec = p.locator('section', { has: p.getByRole('heading', { name: 'Now write it yourself' }) }).last();
  const btn = sec.getByRole('button', { name: 'Run the tests' });
  const run = async (code) => {
    await sec.locator('textarea').fill(code); await btn.waitFor(); await p.waitForFunction((b) => !b.disabled, await btn.elementHandle());
    await p.waitForTimeout(500); const shown = await sec.locator('.text-bad.break-words, .font-mono p').allInnerTexts();
    await btn.click(); await p.waitForFunction(() => ![...document.querySelectorAll('button')].some((b) => b.textContent.includes('Running')), null, { timeout: 30000 });
    const tests = await sec.locator('h3:has-text("Tests") + ul > li').evaluateAll((x) => x.map((li) => [li.querySelector('svg').getAttribute('aria-label'), li.innerText]));
    const msg = await sec.locator('[role=status]').allInnerTexts();
    return { shown, tests, msg };
  };
  const s = await run(l.build.starter); const good = await run(l.build.solution);
  const okStart = !s.tests.length || s.tests.some(([x]) => x === 'Failed'); const okSol = good.tests.length === l.build.tests.length && good.tests.every(([x]) => x === 'Passed') && good.msg.some((m) => m.includes('Every test passed')) && !good.shown.length;
  console.log(okStart && okSol ? 'ok  ' : 'BAD ', l.id, 'starter fails', s.tests.filter(([x]) => x === 'Failed').length + '/' + l.build.tests.length, okSol ? '' : JSON.stringify(good), s.shown.length ? 'starter shows ' + JSON.stringify(s.shown) : '');
  if (!okStart || !okSol) bad++;
  for (const [x, t] of s.tests) if (x === 'Failed') console.log('       ', t.replace(/\n+/g, ' → ').slice(0, 210));
  if (['rx-6', 'rx-h2', 'nx-b2'].includes(l.id)) await p.screenshot({ path: `/tmp/shots/b-${l.id}.png`, fullPage: true });
}
const st = await p.evaluate(() => JSON.parse(localStorage.getItem('devstack_academy_v2')).builds); console.log('saved', st?.length, 'errors', p.errors.slice(0, 5)); console.log(bad ? 'FAILED ' + bad : 'ALL GOOD'); await done();
