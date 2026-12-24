import {archive} from '../eash-catalog.js';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// Explicitly reviewed files only. Never expose the import working directory.
export async function approvedFiles(){
 const files=[];
 for(const x of archive.filter(x=>x.approved===true)){
  if(!/^[a-f0-9]{64}$/.test(x.sha256)||!Number.isInteger(x.pages)||x.pages<1||x.pages>100)throw Error('Invalid approval');
  const dir='approved/'+x.sha256+'/';
  for(let i=1;i<=x.pages;i++){
   const name=dir+i+'.webp',data=await readFile(name);
   if(data.length>4000000||data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,12)!=='WEBP')throw Error('Invalid page');
   files.push(name);
  }
  if(x.download===true){
   const name=dir+'original.pdf',data=await readFile(name);
   if(data.length>20000000||data.toString('ascii',0,5)!=='%PDF-'||createHash('sha256').update(data).digest('hex')!==x.sha256)throw Error('PDF mismatch');
   files.push(name);
  }
 }
 return files;
}
