import {page,URL0,done} from './shot.mjs';import fs from 'node:fs';
const d=await import('../../src/data/index.js');
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,c?'':x)};
const store=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('devstack_academy_v2')));
const go=async(p,h)=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(60)};
{ // quiz
 const p=await page({w:1280,h:900});await p.goto(URL0+'#lesson-sf-1-quiz');await p.waitForTimeout(200);
 const L=d.lessonById['sf-1'];
 const answer=async(right)=>{for(const[i,q]of L.questions.entries()){const li=p.locator('article ol.space-y-10 > li').nth(i);const t=right[i]?q.options[q.answer]:q.options[(q.answer+1)%3];await li.getByRole('button',{name:t,exact:true}).click()}};
 await answer([1,0,0]);ok('quiz 1/3 not passed',await p.getByText('Not there yet').count()===1);let s=await store(p);ok('lesson not finished',!s.lessons.includes('sf-1')&&s.quiz['sf-1']===1,JSON.stringify(s.quiz));
 await p.getByRole('button',{name:'Try again'}).click();await answer([1,1,0]);ok('quiz 2/3 passed',await p.getByText('Lesson finished').count()===1);s=await store(p);ok('lesson finished',s.lessons.includes('sf-1'));
 ok('xp 50',await p.getByText('50 XP').count()>=1);
 await p.getByRole('button',{name:'Try again'}).click();await answer([1,1,1]);ok('perfect 65 XP',await p.getByText('65 XP').count()>=1);
 await p.getByRole('link',{name:/Next: Making decisions/}).click();await p.waitForTimeout(100);ok('next lesson opens',(await p.locator('h1').innerText())==='Making decisions and repeating work');
 await p.goBack();await p.waitForTimeout(100);ok('back button',(await p.locator('h1').innerText())==='Constants, variables and types');
 await p.reload();await p.waitForTimeout(200);ok('progress survives reload',await p.getByText('65 XP').count()>=1);
 // last lesson of a level leads to the checkpoint
 await go(p,'lesson-sf-5-quiz');const L5=d.lessonById['sf-5'];for(const[i,q]of L5.questions.entries())await p.locator('article ol.space-y-10 > li').nth(i).getByRole('button',{name:q.options[q.answer],exact:true}).click();ok('end of level → checkpoint',await p.getByRole('link',{name:'Beginner checkpoint'}).count()>=2);
 ok('no errors',p.errors.length===0,p.errors);await p.context().close();}
{ // exam
 const p=await page({w:1280,h:900});await p.clock.install({time:new Date('2026-12-22T15:00:00')});await p.goto(URL0+'#exam-react-final');await p.waitForTimeout(100);
 await p.getByRole('button',{name:'Start the exam'}).click();
 const read=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('exam:react-final')));let a=await read();ok('20 questions, all different',new Set(a.questions.map(q=>q.id)).size===20);
 const lessons=new Set(a.questions.map(q=>q.id.split(':')[0]));ok('every lesson is asked',lessons.size===16,lessons.size);
 for(let i=0;i<20;i++){const q=d.questionById[a.questions[i].id];const wrong=i===3;const t=q.options[wrong?(q.answer+1)%q.options.length:q.answer];await p.locator('fieldset label').filter({has:p.locator('span',{hasText:new RegExp('^'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')})}).first().click();if(i===5)await p.getByRole('button',{name:'Flag',exact:true}).click();if(i<19&&i!==18)await p.getByRole('button',{name:'Next'}).click();if(i===18)break}
 await p.reload();await p.waitForTimeout(100);a=await read();ok('exam survives reload',Object.keys(a.answers).length===19&&a.flags.length===1,JSON.stringify([Object.keys(a.answers).length,a.flags]));
 await p.screenshot({path:'/tmp/shots/s-exam.png'});
 await p.getByRole('button',{name:'Finish exam'}).click();ok('asks before finishing',await p.getByText('1 of 20 questions have no answer yet').count()===1);await p.screenshot({path:'/tmp/shots/s-dialog.png'});
 await p.keyboard.press('Escape');ok('Escape closes dialog',await p.getByText('Keep going').count()===0);
 await p.getByRole('button',{name:'Finish exam'}).click();await p.getByRole('dialog').getByRole('button',{name:'Finish exam'}).click();await p.waitForTimeout(50);
 ok('90%',await p.getByText('90%',{exact:true}).count()===1);ok('weak lessons listed',await p.getByText('Go over these again').count()===1);await p.screenshot({path:'/tmp/shots/s-result.png',fullPage:true});
 let s=await store(p);ok('exam saved',s.exams['react-final'].best===90&&s.exams['react-final'].attempts===1&&!!s.exams['react-final'].passedOn,JSON.stringify(s.exams));
 await p.getByRole('link',{name:'Get your certificate'}).click();await p.waitForTimeout(50);await p.getByLabel('Name on the certificate').fill('Mia Chen');ok('certificate',await p.getByText('Mia Chen').count()===1&&await p.getByText(/on 22 December 2026/).count()===1);await p.screenshot({path:'/tmp/shots/s-cert.png',fullPage:true});
 await p.emulateMedia({media:'print'});await p.screenshot({path:'/tmp/shots/s-print.png',fullPage:true});await p.emulateMedia({media:'screen'});
 // timer runs out
 await go(p,'exam-swift-pro');await p.getByRole('button',{name:'Start the exam'}).click();await p.clock.runFor(5*60*1000+30*1000);ok('last minute shown red',await p.locator('[role=timer].text-bad').count()===1);await p.clock.runFor(40*1000);await p.waitForTimeout(50);ok('time up → result',await p.getByText('0%',{exact:true}).count()===1);s=await store(p);ok('counted once',s.exams['swift-pro'].attempts===1,JSON.stringify(s.exams['swift-pro']));
 await p.getByRole('button',{name:'Take a new version'}).click();ok('restart',await p.getByRole('button',{name:'Finish exam'}).count()===1);
 ok('no errors',p.errors.length===0,p.errors);await p.context().close();}
{ // old progress
 const p=await page({store:['devstack_academy_pro_v1',JSON.stringify({completedLessons:['sw-1','gh-1','zzz'],quickChecksPassed:['sw-1'],quizScores:{github:75},certBestScore:60,masteredCards:['fc-1','fc-9'],xp:480,darkMode:true})]});await p.goto(URL0);await p.waitForTimeout(200);const s=await store(p);
 ok('version 1 converted',s.lessons.join()==='sw-1,gh-1'&&s.cards.join()==='fc-1,fc-9'&&s.theme==='dark'&&s.bonusXp===370,JSON.stringify(s));ok('same XP',await p.getByText('480 XP').count()>=1);ok('dark class',await p.evaluate(()=>document.documentElement.classList.contains('dark')));await p.context().close();}
{ // damaged storage
 for(const v of ['{bad','null','[]','{"version":2,"lessons":"x","quiz":[1],"exams":{"react-final":null,"__proto__":{}},"cards":{},"steps":{"swift":[0,99,"a"]},"path":"constructor","name":5,"theme":"blue","bonusXp":"9"}']){const p=await page({store:['devstack_academy_v2',v]});await p.goto(URL0+'#progress');await p.waitForTimeout(150);ok('damaged data '+v.slice(0,22),await p.locator('h1').count()===1&&p.errors.length===0,p.errors);await p.context().close()}}
{ // backup
 const p=await page({w:1280,h:900});await p.goto(URL0+'#progress');await p.waitForTimeout(150);
 await p.locator('input[type=file]').setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"hello":1}')});await p.waitForTimeout(80);ok('wrong file refused',await p.getByText('Nothing was changed').count()===1);
 await p.locator('input[type=file]').setInputFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:2,lessons:['rx-1','rx-2'],exams:{'react-final':{best:95,attempts:2,passedOn:'2026-12-01T00:00:00.000Z'}}}))});await p.waitForTimeout(80);ok('backup restored',await p.getByText('Restored 2 finished lessons').count()===1&&await p.getByText('250 XP').count()>=1,await p.locator('main').innerText().then(t=>t.slice(0,200)));
 const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Save a backup'}).click()]);const saved=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));ok('backup file',dl.suggestedFilename()==='devstack-academy-progress.json'&&saved.lessons.length===2);
 await p.screenshot({path:'/tmp/shots/s-progress.png',fullPage:true});
 await p.getByRole('button',{name:'Delete my progress'}).click();await p.getByRole('dialog').getByRole('button',{name:'Delete my progress'}).click();await p.waitForTimeout(80);ok('progress deleted',(await store(p)).lessons.length===0);ok('no errors',p.errors.length===0,p.errors);await p.context().close();}
{ // runner
 const p=await page({w:1280,h:900});await p.goto(URL0+'#lesson-rx-1-code');await p.waitForTimeout(150);const run=async(c,w=250)=>{await p.locator('textarea').fill(c);await p.getByRole('button',{name:'Run',exact:true}).click();await p.waitForTimeout(w);return (await p.locator('[aria-live=polite]').last().innerText()).replace(/\n+/g,' | ')};
 const cases=[['while (true) {}',/Stopped after 3 seconds/,3500],['const a = 1;\nconst b = ;',/Line 2: SyntaxError/],['const a = 1;\n\nfoo();',/Line 3: ReferenceError: foo is not defined/],['console.log([1,{a:"x"}], null, undefined, new Map([[1,2]]))',/\[1, \{ a: 'x' \}\] null undefined Map \[\[1, 2\]\]/],['setTimeout(() => console.log("later"), 200)',/later/,600],['setInterval(() => {}, 50); console.log("hi")',/hi/],['const name = "a"; const self = 1; const top = 2; console.log(name, top)',/a 2/],['',/Nothing was printed/],['throw "text"',/Uncaught 'text'/],['for (let i=0;i<5000;i++) console.log(i)',/199/,500]];
 for(const[c,re,w]of cases){const o=await run(c,w);ok('run '+c.slice(0,34).replace(/\n/g,'⏎'),re.test(o),o.slice(0,200))}
 ok('page still works',await p.evaluate(()=>1+1)===2);
 // editor keys
 await p.locator('textarea').fill('function a() {');await p.keyboard.press('End');await p.keyboard.press('Enter');await p.keyboard.type('return 1');ok('Enter indents',(await p.locator('textarea').inputValue())==='function a() {\n  return 1');await p.keyboard.press('Tab');ok('Tab indents',(await p.locator('textarea').inputValue()).endsWith('1  '));await p.keyboard.press('Control+z');await p.keyboard.press('Escape');await p.keyboard.press('Tab');ok('Escape then Tab leaves',await p.evaluate(()=>document.activeElement.tagName)!=='TEXTAREA');
 await p.reload();await p.waitForTimeout(150);ok('edited code survives reload',(await p.locator('textarea').inputValue()).startsWith('function a()'));await p.getByRole('button',{name:'Reset'}).click();ok('reset',(await p.locator('textarea').inputValue())===d.lessonById['rx-1'].code);ok('no errors',p.errors.length===0,p.errors);await p.context().close();}
{ // search, cards, theme, path
 const p=await page({w:1280,h:900});await p.goto(URL0);await p.waitForTimeout(150);await p.keyboard.press('/');await p.keyboard.type('optional');await p.waitForTimeout(100);await p.screenshot({path:'/tmp/shots/s-search.png'});await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');await p.waitForTimeout(100);ok('search opens lesson',(await p.locator('h1').innerText())==='Optionals',await p.locator('h1').innerText());ok('dialog closed',await p.getByRole('dialog').count()===0);
 await p.keyboard.press('/');await p.keyboard.type('zzzz');await p.waitForTimeout(80);ok('empty search message',await p.getByText('Nothing found for').count()===1);await p.keyboard.press('Escape');
 await go(p,'cards-swift');const n=d.FLASHCARDS.filter(c=>c.trackId==='swift').length;await p.getByText('Turn the card',{exact:true}).click();await p.getByRole('button',{name:'Not yet'}).click();for(let i=0;i<n;i++){await p.getByText('Turn the card',{exact:true}).click();await p.getByRole('button',{name:'I knew it'}).click()}ok('deck finished',await p.getByText('You know every card').count()===1&&(await store(p)).cards.length===n);await p.getByRole('button',{name:'Start again'}).click();ok('deck restarts',(await store(p)).cards.length===0&&await p.getByText('Turn the card',{exact:true}).count()===1);
 await p.getByRole('button',{name:'Use dark mode'}).click();ok('dark on',await p.evaluate(()=>document.documentElement.classList.contains('dark')));await p.reload();ok('dark kept',await p.evaluate(()=>document.documentElement.classList.contains('dark')));
 await go(p,'');await p.getByRole('button',{name:'iPhone and iPad apps'}).click();ok('path saved',(await store(p)).path==='ios');
 await go(p,'project-react');await p.getByRole('checkbox').nth(2).check();ok('step saved',(await store(p)).steps.react.join()==='2');ok('no errors',p.errors.length===0,p.errors);await p.context().close();}
console.log(bad?'FAILED '+bad:'ALL GOOD');await done();
