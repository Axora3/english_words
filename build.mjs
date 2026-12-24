import {approvedFiles} from './tools/eash-assets.mjs';
// Production build: a clean static site in dist/ (deploy target for Vercel or any static host).
// Generates config.js from environment variables, vendors the pinned Supabase client and renders the
// service worker with a content-hashed cache version.
import {mkdir,copyFile,writeFile,cp,rm,readFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {brotliCompressSync} from 'node:zlib';
import {emptyState} from './core.js';
import {buildWidgetScript} from './widget-export.js';
import {readEnv,publicCloudConfig,configModule} from './tools/env.mjs';
import {shellFiles,contentVersion,renderServiceWorker} from './tools/app-files.mjs';

const root=process.cwd();
const cloud=publicCloudConfig(readEnv(root)); // throws on a missing half or a secret key
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
const files=(await shellFiles(root)).filter(file=>!file.endsWith('.js')&&!file.endsWith('.css'));
const {build,transform}=await import('esbuild');
await build({entryPoints:['app.js'],bundle:true,charset:'utf8',minify:true,format:'esm',target:'es2022',external:['./config.js'],outfile:'dist/app.js'});
const html=await readFile('index.html','utf8');
const sheets=[...html.matchAll(/<link rel="stylesheet" href="\.\/([\w.-]+\.css)">/g)];
if(!sheets.length)throw Error('No stylesheets found');
const css=(await Promise.all(sheets.map(m=>readFile(m[1],'utf8')))).join('\n');
await writeFile('dist/app.css',(await transform(css,{loader:'css',charset:'utf8',minify:true,target:['safari16','chrome110','firefox115']})).code);
const page=sheets.reduce((src,m,i)=>src.replace(m[0],i?'':'<link rel="stylesheet" href="./app.css">'),html.replace('<title>', '<link rel="modulepreload" href="./app.js"><title>'));

for(const file of files){await mkdir(dirname('dist/'+file),{recursive:true});await copyFile(file,'dist/'+file);}
await writeFile('dist/index.html',page);
files.push('app.js','app.css');
await cp('assets/fonts','dist/assets/fonts',{recursive:true});
await writeFile('dist/config.js',configModule(cloud),'utf8');
await mkdir('dist/vendor',{recursive:true});
await copyFile('node_modules/@supabase/supabase-js/dist/umd/supabase.js','dist/vendor/supabase.js');
await copyFile('node_modules/@supabase/supabase-js/LICENSE','dist/vendor/supabase-js.LICENSE');
const precache=[...files,'config.js','vendor/supabase.js'];
const version=await contentVersion('dist',precache);
await writeFile('dist/sw.js',renderServiceWorker(await readFile('sw.js','utf8'),{version,mode:'production',files:precache}),'utf8');
await mkdir('widgets',{recursive:true});await mkdir('dist/widgets',{recursive:true});
const widgetScript=buildWidgetScript(emptyState());
// Leave the user's checked-out widget untouched during builds.
await writeFile('dist/widgets/English Words.js',widgetScript,'utf8');
// Optional sidecars for hosts supporting precompressed resources. The cache
// still requests canonical URLs and does not download the sidecars separately.
for(const file of ['app.js','app.css','index.html','vendor/supabase.js']){
 await writeFile('dist/'+file+'.br',brotliCompressSync(await readFile('dist/'+file)));
}
console.log(`Built dist/ (${precache.length} precached files, cache ${version}, cloud sync ${cloud.url?'configured for '+cloud.url:'not configured'}).`);
for(const file of await approvedFiles()){await mkdir(dirname('dist/'+file),{recursive:true});await copyFile(file,'dist/'+file);}
