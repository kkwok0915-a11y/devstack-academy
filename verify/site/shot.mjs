import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import pw from 'playwright-core';
const OUT=new URL('../../dist/', import.meta.url).pathname; fs.mkdirSync('/tmp/shots',{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
export const server=http.createServer((q,s)=>{const p=path.join(OUT,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(p)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':types[path.extname(p)]||'text/plain'});s.end(fs.readFileSync(p))}).listen(0);
await new Promise(r=>server.on('listening',r)); export const URL0=`http://localhost:${server.address().port}/`;
export const browser=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
export async function page(opts={}){const ctx=await browser.newContext({viewport:{width:opts.w||1280,height:opts.h||800},colorScheme:opts.dark?'dark':'light',deviceScaleFactor:opts.dpr||1,hasTouch:!!opts.touch});
 if(opts.store)await ctx.addInitScript(([k,v])=>{if(!localStorage.getItem('__seeded')){localStorage.setItem('__seeded','1');localStorage.setItem(k,v)}},opts.store);
 const p=await ctx.newPage();p.errors=[];p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/fonts\.g|ERR_|Failed to load resource/.test(m.text()+m.location().url))p.errors.push(m.text().slice(0,400))});p.on('pageerror',e=>p.errors.push('PAGEERROR '+e.message));
 return p}
export const done=async()=>{await browser.close();server.close()};

// Answers the exam question on the screen, whatever its kind
export async function answerExam(p,q,wrong=false){
 if(q.kind==='typed')return p.getByLabel('Your answer').fill(wrong?'nonsense':q.accepted[0]);
 if(q.kind==='line')return p.locator('fieldset .code-line').nth(wrong?(q.answer===0?1:0):q.answer).click();
 const t=q.options[wrong?(q.answer+1)%q.options.length:q.answer];
 return p.locator('fieldset label.option').filter({has:p.locator('span',{hasText:new RegExp('^'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')})}).first().click();
}
