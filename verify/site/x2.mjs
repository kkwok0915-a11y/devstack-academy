// Daily review with all three kinds, and the keyboard in a line question
import { page, URL0, done } from './shot.mjs';
import * as D from '../../src/data/index.js';
const pickOf = (k) => D.CODE_QUESTIONS.find((q) => q.kind === k && q.trackId === 'react');
const ids = ['line', 'typed', 'pick'].map((k) => pickOf(k).id);
const p = await page({ w: 1100, h: 900 }); await p.goto(URL0 + '#progress'); 
await p.evaluate((ids) => { const k = 'devstack_academy_v2'; const s = JSON.parse(localStorage[k] ?? '{"version":2}'); s.review = Object.fromEntries(ids.map((id) => [id, { step: 0, due: '2026-01-01' }])); localStorage[k] = JSON.stringify(s); }, ids);
await p.reload(); await p.goto(URL0 + '#review'); await p.waitForTimeout(400);
for (let i = 0; i < 3; i++) {
  const head = await p.locator('legend').innerText().catch(() => null);
  if (!head) { const b = p.getByRole('button', { name: /start|review/i }); if (await b.count()) await b.first().click(); await p.waitForTimeout(200); }
  const text = await p.locator('legend').innerText(); const q = ids.map((id) => D.questionById[id]).find((x) => x.question.replaceAll('`', '') === text);
  const isOff = await p.getByRole('button', { name: 'Check', exact: true }).isDisabled();
  if (q.kind === 'line') { await p.locator('fieldset input[type=radio]').first().focus(); const open = q.code.split('\n').map((l, j) => (l.trim() ? j : -1)).filter((j) => j >= 0).indexOf(q.answer); await p.keyboard.press('Space'); for (let j = 0; j < open; j++) await p.keyboard.press('ArrowDown'); await p.screenshot({ path: '/tmp/x2-line.png' }); }
  if (q.kind === 'typed') await p.getByLabel('Your answer').fill(q.accepted[0]);
  if (q.kind === 'pick') await p.locator('label.option').filter({ hasText: q.options[1] }).first().click();
  await p.getByRole('button', { name: 'Check', exact: true }).click(); await p.waitForTimeout(100);
  console.log(q.kind, 'check disabled before:', isOff, '|', await p.locator('[role=status] p strong').first().innerText()); if (q.kind === 'line') await p.screenshot({ path: '/tmp/x2-line2.png' });
  await p.getByRole('button', { name: /Next/ }).click(); await p.waitForTimeout(150);
}
console.log(p.errors); await done();
