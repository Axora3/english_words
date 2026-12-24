import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {subjects} from '../eash-catalog.js';
const events=await (await fetch('https://eec.mn/api/events')).json();
const list=[];
for(const e of events.filter(e=>['cmsij2hq70000ezvjzsx5em9v','cmtgoch1e0000ezus1ery9osz'].includes(e.id))){
 for(const f of e.files){
  if(!/^\/api\/files\/[a-z0-9]+\/download$/.test(f.viewUrl)||f.size>20000000)throw Error(f.title);
  const source='https://eec.mn/events/'+e.id;
  const url='https://eec.mn'+f.viewUrl;
  const subject=f.subject.startsWith('Монгол хэл бичиг')?10:subjects.findIndex(x=>x.replaceAll(' ','')===f.subject.replaceAll(' ',''));
  const variant=f.originalName.match(/([ABCDАВСД])\.pdf$/i)?.[1].toUpperCase()||'—';
  const row={id:f.id,year:2026,subject,variant,title:e.title+' · '+f.title.replace(/\.pdf$/i,''),url,source,kind:'tasks',size:f.size};
  console.log(subject,variant,f.originalName);
  list.push(row);
 }
}
let j=0;
async function check(){
 while(j<list.length){
  const row=list[j++];
  try{
   const r=await fetch(row.url,{redirect:'manual',signal:AbortSignal.timeout(30000)});
   row.http=r.status;
   const hash=createHash('sha256');let size=0;
   if(!r.ok||!r.headers.get('content-type')?.includes('application/pdf'))throw Error('MIME');
   for await(const block of r.body){
    if(!size&&Buffer.from(block).toString('ascii',0,5)!=='%PDF-')throw Error('PDF');
    size+=block.length;if(size>20000000)throw Error('size');
    hash.update(block);
   }
   if(size!==row.size)throw Error('size mismatch');
   row.sha256=hash.digest('hex');
  }catch(e){row.failure=e.message}
  row.checked=new Date().toISOString().slice(0,10);
  writeFileSync('docs/eash/events-2026.json',JSON.stringify(list,null,1)+'\n');
  await new Promise(done=>setTimeout(done,400));
 }
}
await Promise.all([check(),check()]);
console.log('PDF verified',list.filter(x=>x.sha256).length);
