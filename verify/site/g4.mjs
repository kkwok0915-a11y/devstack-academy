import { page, URL0, done } from './shot.mjs';
const d = await import('../../src/data/index.js');
let bad = 0;
const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : typeof x === 'string' ? x : JSON.stringify(x)); };
const go = async (p, h, ms = 80) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(ms); };
const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('devstack_academy_v2')));
const ids = (...t) => d.LESSONS.filter((l) => t.includes(l.trackId)).map((l) => l.id);
const K = 'devstack_academy_v2';
const S = (o) => [K, JSON.stringify({ version: 2, ...o })];
const pass = { best: 90, attempts: 1, passedOn: '2026-12-20T00:00:00.000Z' };
const title = (id) => d.lessonById[id].title;
const answerQuiz = async (p, id) => { for (const [i, q] of d.lessonById[id].questions.entries()) await p.locator('article ol.space-y-10 > li').nth(i).getByRole('button', { name: q.options[q.answer], exact: true }).click(); };

// ---- each path: finished tracks, certification, and what follows
for (const path of Object.values(d.PATHS)) {
  const own = ids(...path.tracks);
  {
    const p = await page({ w: 1280, h: 900, store: S({ path: path.id, lessons: own }) });
    await p.goto(URL0); await p.waitForTimeout(250);
    const t = await p.locator('main').innerText();
    const following = d.lessonsOf(path.then[0])[0].title;
    ok(`${path.id}: next is ${path.then[0]}`, t.includes('Your next lesson') && (await p.locator('a.bg-ink').first().innerText()).includes(following), await p.locator('a.bg-ink').first().innerText());
    ok(`${path.id}: certification offered`, await p.getByRole('link', { name: 'Take the certification exam' }).getAttribute('href') === `#exam-${path.exam}`);
    ok('no errors', !p.errors.length, p.errors); await p.context().close();
  }
  const all = [...own, ...ids(...path.then), 'rx-1', 'rx-2', 'rx-3'];
  const order = [path.exam, ...path.then.map((x) => `${x}-final`)];
  for (let n = 0; n <= order.length; n++) {
    const p = await page({ w: 1280, h: 900, store: S({ path: path.id, lessons: [...new Set(all)], exams: Object.fromEntries(order.slice(0, n).map((x) => [x, pass])) }) });
    await p.goto(URL0); await p.waitForTimeout(150);
    const a = p.locator('main a.btn-main').first();
    const want = n < order.length ? [d.examById[order[n]].title, `#exam-${order[n]}`] : ['See your certificates', '#progress'];
    ok(`${path.id}: finished, ${n} exams → ${want[0]}`, (await a.innerText()).trim() === want[0] && (await a.getAttribute('href')) === want[1], await a.innerText());
    await p.context().close();
  }
}

// ---- a lesson that only prepares
{
  const p = await page({ w: 1280, h: 900, store: S({ path: 'backend', lessons: ids('github') }) });
  await p.goto(URL0); await p.waitForTimeout(150);
  ok('backend after GitHub: JavaScript first', (await p.locator('a.bg-ink').first().innerText()).includes(title('rx-1')));
  for (const [id, next] of [['rx-1', 'rx-2'], ['rx-2', 'rx-3'], ['rx-3', 'nd-b1']]) {
    await go(p, `lesson-${id}-quiz`); await answerQuiz(p, id);
    const link = p.getByRole('link', { name: `Next: ${title(next)}` });
    ok(`${id} → ${next}`, (await link.count()) >= 1 && (await link.first().getAttribute('href')) === `#lesson-${next}`, await p.locator('article').innerText().then((t) => t.slice(-300)));
  }
  await go(p, 'track-nodejs'); ok('track page links to the preparation', (await p.getByRole('link', { name: title('rx-2'), exact: true }).count()) === 1);
  ok('no errors', !p.errors.length, p.errors); await p.context().close();
}
{
  const p = await page({ w: 1280, h: 900, store: S({ path: 'web', lessons: ids('github') }) });
  await p.goto(URL0 + '#lesson-rx-3-quiz'); await p.waitForTimeout(150); await answerQuiz(p, 'rx-3');
  const after = d.lessonsOf('react')[d.lessonsOf('react').findIndex((l) => l.id === 'rx-3') + 1];
  ok('on the web path, rx-3 stays in React', (await p.getByRole('link', { name: `Next: ${after.title}` }).count()) >= 1); await p.context().close();
}

// ---- tabs with the keyboard, and moving on to another lesson from the last tab
{
  const p = await page({ w: 1280, h: 900 }); await p.goto(URL0 + '#lesson-mb-9-code'); await p.waitForTimeout(150);
  const tabs = p.getByRole('tab'); const names = await tabs.allInnerTexts();
  await tabs.first().focus(); const sel = async () => (await tabs.evaluateAll((x) => x.findIndex((t) => t.getAttribute('aria-selected') === 'true')));
  const focused = () => p.evaluate(() => document.activeElement.textContent);
  await p.keyboard.press('ArrowRight'); ok('arrow right', (await sel()) === 1 && (await focused()) === names[1]);
  await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); ok('arrow left goes round', (await sel()) === names.length - 1 && (await focused()) === names.at(-1));
  await go(p, 'lesson-mb-15-code'); ok('last tab, then a lesson with one file', (await p.locator('.code-line').count()) > 5 && !p.errors.length, p.errors);
  await go(p, 'lesson-mb-9-code'); await p.getByRole('button', { name: 'Go on with Node.js' }).click(); await p.waitForTimeout(60);
  ok('go on with Node.js', (await sel()) === 1); await p.getByRole('button', { name: 'Go on with Spring Boot' }).click(); await p.waitForTimeout(60);
  ok('go on with Spring Boot', (await sel()) === 2 && (await p.getByRole('button', { name: /^Go on with/ }).count()) === 0);
  const y = await p.evaluate(() => document.querySelector('[role=tablist]').getBoundingClientRect().top); ok('tabs are in view after going on', y >= 0 && y < 200, y);
  ok('no errors', !p.errors.length, p.errors); await p.context().close();
}

// ---- the map: the title of the next stop is inside the map, and touches no other text and no line
for (const w of [1280, 1024, 1920]) {
  const p = await page({ w, h: 900 }); await p.goto(URL0); let worst = 0;
  for (const l of d.LESSONS) {
    await p.evaluate(([k, v]) => { localStorage.setItem(k, v); }, S({ last: l.id })); await p.goto(`${URL0}?${l.id}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(20);
    const r = await p.evaluate(() => {
      const svg = [...document.querySelectorAll('svg[role=group]')].find((s) => s.getBoundingClientRect().width > 0);
      const box = svg.getBoundingClientRect(); const scale = box.width / svg.viewBox.baseVal.width;
      const all = [...svg.querySelectorAll('text')]; const mine = all.find((t) => t.textContent.startsWith('Next stop')); if (!mine) return { missing: true };
      const rects = (t) => [...t.querySelectorAll('tspan')].map((e) => e.getBoundingClientRect()).concat(t.querySelector('tspan') ? [] : [t.getBoundingClientRect()]);
      const own = rects(mine); const problems = [];
      const hit = (a, b, gap = 0) => a.left < b.right + gap && b.left < a.right + gap && a.top < b.bottom + gap && b.top < a.bottom + gap;
      for (const a of own) {
        if (a.right > document.documentElement.clientWidth - 8 || a.left < 8) problems.push(`outside the page ${a.left | 0}-${a.right | 0}`);
        if (a.right > box.right + 12) problems.push(`right of the map by ${(a.right - box.right) | 0}`);
        for (const t of all) if (t !== mine) for (const b of rects(t)) if (hit(a, b)) problems.push(`touches "${t.textContent}"`);
        for (const line of svg.querySelectorAll('polyline')) { const n = line.getTotalLength(); const m = svg.getScreenCTM(); for (let s = 0; s <= n; s += 4) { const q = line.getPointAtLength(s); const x = q.x * m.a + m.e, y = q.y * m.d + m.f; const rad = 7 * scale; if (x + rad > a.left && x - rad < a.right && y + rad > a.top + 3 && y - rad < a.bottom - 3) { problems.push(`on a line at ${q.x | 0},${q.y | 0}`); break; } } }
      }
      return { problems: [...new Set(problems)], text: mine.textContent };
    });
    if (r.missing || r.problems.length) ok(`map ${w}: ${l.id}`, false, r);
  }
  ok(`map at ${w}: all ${d.LESSONS.length} titles`, true); await p.context().close();
}

// ---- exams of the new tracks and the certificate
{
  const p = await page({ w: 1280, h: 900 }); await p.goto(URL0 + '#exams'); await p.waitForTimeout(150);
  const text = await p.locator('main').innerText(); for (const path of Object.values(d.PATHS)) ok(`exams page: ${path.name}`, text.includes(`${path.name} certification`));
  for (const [id, n, words] of [['mobile-final', 20, ['Mobile + backend final exam', 'Connect', 'Together']], ['path-backend', 30, ['Backend path certification', 'Node.js', 'Spring Boot']], ['nodejs-final', 20, ['Node.js final exam']]]) {
    await go(p, `exam-${id}`); await p.getByRole('button', { name: 'Start the exam' }).click();
    const a = await p.evaluate((id) => JSON.parse(sessionStorage.getItem(`exam:${id}`)), id);
    ok(`${id}: ${n} questions`, a.questions.length === n);
    for (let i = 0; i < n; i++) { const q = d.questionById[a.questions[i].id]; await p.locator('fieldset label').filter({ has: p.locator('span', { hasText: new RegExp('^' + q.options[q.answer].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) }).first().click(); if (i < n - 1) await p.getByRole('button', { name: 'Next' }).click(); }
    await p.getByRole('button', { name: 'Finish exam' }).click(); await p.waitForTimeout(80); ok(`${id}: 100%`, (await p.getByText('100%', { exact: true }).count()) === 1);
    await p.getByRole('link', { name: 'Get your certificate' }).click(); await p.waitForTimeout(60); await p.getByLabel('Name on the certificate').fill('Mia Chen');
    const c = await p.locator('article').innerText(); ok(`${id}: certificate`, c.includes('Mia Chen') && words.every((x) => c.includes(x)), c); await p.screenshot({ path: `/tmp/shots/cert-${id}.png`, fullPage: true });
  }
  ok('no errors', !p.errors.length, p.errors); await p.context().close();
}

// ---- cheat sheets, cards, projects, search
{
  const p = await page({ w: 1280, h: 900 }); await p.goto(URL0);
  for (const t of d.TRACKS) {
    await go(p, `cheats-${t.id}`); const sheet = Object.values(d.CHEAT_SHEETS[t.id]).flat(); const shown = await p.evaluate(() => [...document.querySelectorAll('.code-line')].map((x) => x.textContent).join('\n'));
    ok(`cheats ${t.id}`, sheet.every((x) => shown.includes(x.code)), sheet.filter((x) => !shown.includes(x.code)).map((x) => x.label));
    await go(p, `cards-${t.id}`); ok(`cards ${t.id}`, (await p.locator('main').innerText()).includes(`0 of ${d.FLASHCARDS.filter((c) => c.trackId === t.id).length} known`));
    await go(p, `project-${t.id}`); ok(`project ${t.id}`, (await p.getByRole('checkbox').count()) === d.PROJECTS[t.id].steps.length);
  }
  await go(p, '');
  for (const [w, want] of [['push', 'mb-13'], ['offline', 'mb-11'], ['flyway', null], ['keychain', null], ['docker', null], ['express', null], ['jpa', null], ['java', 'sb-j1'], ['refresh token', 'mb-7'], ['event loop', 'nd-4']]) {
    await p.keyboard.press('/'); await p.keyboard.type(w); await p.waitForTimeout(80); const text = await p.getByRole('dialog').innerText(); const n = await p.getByRole('dialog').getByRole('link').count();
    ok(`search "${w}"`, n > 0 && (!want || text.includes(title(want))), `${n} ${text.slice(0, 200)}`); await p.keyboard.press('Escape');
  }
  ok('no errors', !p.errors.length, p.errors); await p.context().close();
}

// ---- nothing is wider than the screen
for (const w of [320, 360, 390, 768, 1024]) {
  const p = await page({ w, h: 800, touch: w < 500 }); await p.goto(URL0); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); let n = 0;
  const pages = ['', 'exams', 'cards', 'progress', ...d.TRACKS.flatMap((t) => [`track-${t.id}`, `cheats-${t.id}`, `project-${t.id}`, `exam-${t.id}-final`]), ...ids('nodejs', 'springboot', 'mobile').flatMap((i) => [`lesson-${i}`, `lesson-${i}-code`, `lesson-${i}-practice`, `lesson-${i}-quiz`])];
  for (const h of pages) { await go(p, h, 25); n++; const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) ok(`overflow ${w} ${h}`, false, String(o)); }
  ok(`no page is wider than ${w} (${n} pages)`, true); ok('no errors', !p.errors.length, p.errors); await p.context().close();
}
console.log(bad ? 'FAILED ' + bad : 'ALL GOOD'); await done();
