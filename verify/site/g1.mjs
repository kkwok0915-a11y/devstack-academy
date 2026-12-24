import {page,URL0,done} from './shot.mjs';
const d=await import('../../src/data/index.js');
const p=await page({w:1280,h:900});let bad=0;const fail=(...a)=>{bad++;console.log('FAIL',...a)};
await p.goto(URL0);
// every route renders without errors
const routes=['','exams','cards','cheats','progress',...d.TRACKS.flatMap(t=>[`track-${t.id}`,`cards-${t.id}`,`cheats-${t.id}`]),...Object.keys(d.PROJECTS).map(i=>`project-${i}`),...d.EXAMS.map(e=>`exam-${e.id}`),...d.LESSONS.flatMap(l=>[`lesson-${l.id}`,`lesson-${l.id}-code`,...(l.exercise?[`lesson-${l.id}-practice`]:[]),`lesson-${l.id}-quiz`])];
for(const r of routes){await p.evaluate(h=>{location.hash=h},r);await p.waitForTimeout(12);const h1=await p.locator('h1').count();const miss=await p.getByText('There is no page at this address').count();if(h1!==1||miss)fail('route',r,h1,miss);if(p.errors.length){fail('console',r,p.errors.splice(0).join(' | ').slice(0,300))}}
console.log('routes',routes.length);
// solve every fill-in exercise by typing
let fills=0,terms=0,jss=0,decs=0;
for(const l of d.LESSONS.filter(l=>l.exercise)){await p.evaluate(h=>{location.hash=h},`lesson-${l.id}-practice`);await p.waitForTimeout(40);
 if(l.exercise.type==='fill'){fills++;const ans=[...l.exercise.code.matchAll(/⟦([^⟧]*)⟧/g)].map(m=>m[1].split('¦')[0]);const inp=p.locator('input.blank');const n=await inp.count();if(n!==ans.length){fail('gaps',l.id,n,ans.length);continue}
  for(let i=0;i<n;i++)await inp.nth(i).fill(ans[i]);await p.getByRole('button',{name:'Check my code'}).click();if(!await p.getByText('All correct.').count())fail('fill',l.id)
  // text of the whole block equals the code (nothing lost by highlighting)
  const txt=await p.evaluate(()=>[...(document.querySelector('form .code')??document).querySelectorAll('.code-line')].map(x=>[...x.querySelectorAll('span')].map(s=>[...s.childNodes].map(c=>c.tagName==='INPUT'?c.value:c.textContent).join('')).join('')).join('\n'));
  const want=l.exercise.code.replace(/⟦([^⟧]*)⟧/g,(_,a)=>a.split('¦')[0]);if(txt!==want)fail('render',l.id)}
 if(l.exercise.type==='terminal'){terms++;for(const s of l.exercise.steps){await p.getByPlaceholder('Type a command').fill(s.answer);await p.keyboard.press('Enter');await p.waitForTimeout(5)}if(!await p.getByText('You did every step.').count())fail('terminal',l.id)}
 if(l.exercise.type==='js'){jss++;const b=p.getByRole('button',{name:'Run the tests'}).first();await b.click();await p.waitForTimeout(250);if(await p.getByText('Every test passed').count())fail('js starter passes',l.id);
  await p.locator('textarea').first().fill(l.exercise.solution);await p.getByRole('button',{name:'Run the tests'}).first().click();await p.waitForTimeout(300);if(!await p.getByText('Every test passed').count())fail('js solution',l.id,await p.locator('article').innerText().then(t=>t.slice(-600)))}
 if(l.exercise.type==='decide'){decs++;const S=l.exercise.steps;const art=p.locator('article');
  for(const round of [0,1]){for(const[i,s]of S.entries()){
    if(!(await art.innerText()).includes(`Situation ${i+1} of ${S.length}`))fail('decide heading',l.id,i);
    if(await art.getByText(s.choices[1].result,{exact:true}).count())fail('result shown too early',l.id,i);
    if(round===0){await art.getByRole('button',{name:s.choices[1].text,exact:true}).click();if(!await art.getByText(s.choices[1].result,{exact:true}).count())fail('no result',l.id,i);if(await art.getByText(s.choices[0].result,{exact:true}).count())fail('best shown too early',l.id,i);
      const f=await p.evaluate(()=>document.activeElement?.innerText??'');if(!f.includes(s.choices[1].result))fail('focus',l.id,i,f.slice(0,60))}
    await art.getByRole('button',{name:s.choices[0].text,exact:true}).click();for(const c of s.choices)if(!await art.getByText(c.result,{exact:true}).count())fail('not all results',l.id,i,c.text);
    if(i<S.length-1){await art.getByRole('button',{name:'Next situation'}).click();const f=await p.evaluate(()=>document.activeElement?.innerText??'');if(!f.includes(S[i+1].situation))fail('focus next',l.id,i,f.slice(0,60))}}
   const want=round===0?0:S.length;if(!(await art.innerText()).includes(`In ${want} of ${S.length}, your first choice`))fail('score',l.id,round);await art.getByRole('button',{name:'Do it again'}).click()}}
 if(p.errors.length)fail('console',l.id,p.errors.splice(0).join('|').slice(0,300))}
console.log('fill',fills,'terminal',terms,'js',jss,'decide',decs);
// code shown = code in data, for every file of every lesson, with all notes and the button to the next file
let files=0,multi=0;
for(const l of d.LESSONS){await p.evaluate(h=>{location.hash=h},`lesson-${l.id}-code`);await p.waitForTimeout(15);const list=d.filesOf(l);
 if(list.length>1){multi++;const tabs=p.getByRole('tab');if(await tabs.count()!==list.length)fail('tabs',l.id,await tabs.count());if(!await tabs.first().getAttribute('aria-selected').then(x=>x==='true'))fail('first tab',l.id)}
 else if(await p.getByRole('tab').count())fail('tabs in a lesson with one file',l.id);
 for(const[i,f]of list.entries()){files++;
  if(i>0){if(i===1){await p.getByRole('button',{name:'Go on with '+f.name,exact:true}).click()}else await p.getByRole('tab',{name:f.name,exact:true}).click();await p.waitForTimeout(10)}
  const t=await p.evaluate(()=>[...(document.querySelector('form .code')??document).querySelectorAll('.code-line')].map(x=>x.textContent).join('\n'));if(t!==f.code)fail('code render',l.id,f.name);
  const n=await p.evaluate(()=>[...document.querySelectorAll('dt')].map(x=>x.textContent));if(n.join('\n')!==f.notes.map(x=>x[0]).join('\n'))fail('notes',l.id,f.name);
  if(list.length>1&&(await p.getByRole('tabpanel').getAttribute('aria-labelledby'))!==`tab-${i}`)fail('panel name',l.id,i)}
 if(list.length>1&&await p.getByRole('button',{name:/^Go on with/}).count())fail('button after the last file',l.id);
 if(l.runnable&&l.lang!=='html'){await p.getByRole('button',{name:'Run',exact:true}).click();await p.waitForTimeout(900);console.log(l.id,'→',(await p.locator('[aria-live=polite]').last().innerText()).replace(/\n+/g,' | ').slice(0,300))}
 if(p.errors.length)fail('console code',l.id,p.errors.splice(0).join('|').slice(0,300))}
console.log('files',files,'lessons with several',multi);
const pr=await p.evaluate(()=>JSON.parse(localStorage.getItem('devstack_academy_v2')));console.log('practice saved',pr.practice.length);
console.log(bad?'FAILED '+bad:'ALL GOOD');await done();
