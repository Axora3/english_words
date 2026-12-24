import fs from 'node:fs';
import {createHash} from 'node:crypto';
const rows=JSON.parse(fs.readFileSync('docs/eash/legacy-index.json','utf8'));
let i=0;
async function check(){
 while(i<rows.length){
  const r=rows[i++],url=new URL(r.url);
  if(url.protocol!=='https:'||!['www.eec.mn','eec.mn','eyesh.eec.mn','highschool.num.edu.mn'].includes(url.hostname))throw Error('unsafe host');
  try{
   const f=await fetch(r.url,{signal:AbortSignal.timeout(10000),redirect:'manual'});
   r.http=f.status;
   if(f.ok&&f.headers.get('content-type')?.includes('application/pdf')){
    const h=createHash('sha256');let size=0;
    for await(const chunk of f.body){
     if(!size&&chunk.toString('hex',0,5)==='')throw Error();
     if(!size&&!Buffer.from(chunk).toString('ascii',0,5).startsWith('%PDF-'))throw Error('not pdf');
     size+=chunk.length;if(size>20000000)throw Error();h.update(chunk);
    }
    r.sha256=h.digest('hex');
   }else await f.body?.cancel();
  }catch{r.http??='unknown'}
  if(!r.sha256){
   try{
    const res=await fetch('https://archive.org/wayback/available?url='+encodeURIComponent(r.url),{signal:AbortSignal.timeout(12000)});
    const x=(await res.json()).archived_snapshots?.closest;
    if(x?.available&&x.status==='200'&&/^https?:\/\/web\.archive\.org\/web\/\d+\/https?:\/\//.test(x.url))r.snapshot=x.url.replace('http:','https:');
   }catch{}
  }
  r.checked=new Date().toISOString().slice(0,10);
  fs.writeFileSync('docs/eash/legacy-checked.json',JSON.stringify(rows,null,1));
  await new Promise(done=>setTimeout(done,300));
 }
}
await Promise.all([check(),check(),check()]);
console.log(rows.length,rows.filter(x=>x.sha256).length,rows.filter(x=>x.snapshot).length);
