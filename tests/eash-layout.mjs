import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const require=createRequire(process.env.PW_RUNNER||import.meta.url);
const {chromium}=require('playwright-core');
const before=process.argv.includes('before');
const project=before?'../audit31/baseline':'.';
const folder='../eash-final';
await mkdir(folder,{recursive:true});
const port=Number(process.env.AUDIT_PORT||55908);
const url='http://127.0.0.1:'+port+'/';
const server=spawn(process.execPath,['server.mjs'],{cwd:project,env:{...process.env,PORT:String(port)},windowsHide:true});
server.stderr.pipe(process.stderr);
await new Promise((ok,fail)=>{server.stdout.once('data',ok);server.once('exit',fail)});
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const routes=process.argv.includes('--eash')?['languages','eash','eash/archive','eash/0','eash/10']:['eash','eash/archive','eash/10','eash/0','dashboard','learn','world','learning3',...['plan','placement','smart','stories','journal','notebook','focus','dialogue','games','wotd'].map(s=>'learning3/'+s),'rabbit','rabbit-room','house','house-upgrade','rabbit-shop','inventory','arena','friends','leagues','season','weekly','certificates','conquest','rooms','study','leaderboard','grammar','practice','profile','settings','review','library','statistics','calendar','collections','dictionary','goals','weak','tools','writing','phrases','context','families','achievements','challenges','analytics','mistakes','import','languages','speaking','test','favorites','history','account','notifications','widget','results','details/1'];
try {
 const results=[],errors=[],violations=[];
 async function check(lang){
 const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'Asia/Ulaanbaatar'});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 await page.goto(url);
 await page.waitForSelector('body[data-page]');
 if(lang==='en'){
 await page.evaluate(()=>{const state=JSON.parse(localStorage.getItem('lexi-v1'));state.settings.language='en';localStorage.setItem('lexi-v1',JSON.stringify(state))});
 await page.reload();
 }
 await page.waitForSelector('html[lang='+lang+'] body[data-page]');
 await page.evaluate(await readFile(require.resolve('axe-core/axe.min.js'),'utf8'));
 for(const width of (before?[390,1440]:[390,1440,320,375,430,768,1024,1280,1920])){
 await page.setViewportSize({width,height:width<768?844:960});
 for(const theme of ['light','dark']){
 if(await page.locator('html').getAttribute('data-theme')!==theme)await page.locator('[data-action="theme-toggle"]').first().evaluate(el=>el.click());
 for(const route of routes){
 const m=await page.evaluate(async route=>{
 if(location.hash!=='#'+route)await new Promise(done=>{window.addEventListener('hashchange',done,{once:true});location.hash=route});
 await document.fonts.ready;
 await new Promise(r=>requestAnimationFrame(r));
 return {route:document.body.dataset.page,lang:document.documentElement.lang,theme:document.documentElement.dataset.theme,overflow:document.documentElement.scrollWidth-innerWidth,dom:document.querySelectorAll('*').length,clipped:[...document.querySelectorAll('main button,main a,main h1,main h2')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>3&&getComputedStyle(e).overflowX!=='auto').map(e=>e.className).slice(0,4)}
 },route);
 if(m.route!==route.split('/')[0]||m.lang!==lang||m.theme!==theme)errors.push({route,lang,theme,m});
 results.push({...m,route,width});
 if(lang==='mn'&&[390,1440].includes(width)){
 await page.screenshot({path:folder+'/'+route.replace('/','-')+'-'+width+'-'+theme+'.png',fullPage:true});
 if((width===390&&theme==='light')||(width===1440&&theme==='dark')){
 const issues=await page.evaluate(async()=>{const out=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});return out.violations.map(v=>[v.id,v.impact,v.nodes.slice(0,5).map(n=>[n.target,n.failureSummary])])});
 if(issues.length)violations.push({route,width,issues});
 }
 }
 }
 await writeFile(folder+'/layout-'+lang+'.json',JSON.stringify({errors,results:results.filter(x=>x.lang===lang),violations:lang==='mn'?violations:[]}));
 }
 }
 }
 await Promise.all([check('mn'),check('en')]);
 console.log({count:results.length,errors:errors.length,overflow:results.filter(x=>x.overflow>1).length,clipped:results.filter(x=>x.clipped.length).length,issues:[...new Set(violations.flatMap(x=>x.issues.map(i=>i[0])))]});
}finally{await browser.close();server.kill()}
