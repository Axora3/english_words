import {writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const subjects=["Математик","Монгол хэл","Англи хэл","Физик","Хими","Биологи","Нийгэм судлал","Түүх","Газар зүй","Орос хэл","МХБШ"];
const read=n=>JSON.parse(readFileSync('docs/eash/'+n+'.json','utf8'));
const latest=read('events-2026').map(r=>({...r,variant:r.variant==='—'?r.title.at(-1):r.variant}));
const base=read('task-index').map(x=>({...x,kind:'tasks',checked:'2026-12-23',variant:({'А':'A','Б':'B'})[x.variant]||x.variant}));
const past=read('legacy-checked');
const landing='https://web.archive.org/web/20230326094409/https://eec.mn/post/549';
past.find(x=>x.url.endsWith('/549')).snapshot=landing;
const filenames='matUndesnii matTurshilt M_Hel NTM eng rus g_zui fizUndesnii fizTurshilt bioUndesnii bioTurshilt himiUndesnii himiTurshilt his'.split(' ');
const oldKeys=filenames.map((f,j)=>{
 const subject=[0,0,1,6,2,9,8,3,3,5,5,4,4,7][j];
 return {subject,year:2015,title:subjects[subject]+' · '+(f.endsWith('Turshilt')?'Туршилтын ':f.endsWith('Undesnii')?'Үндэсний ':'')+'түлхүүрийн бүртгэл',kind:'key',url:'https://eec.mn/uploads/files/2015/key/'+f+'.xlsx',snapshot:landing,variant:'—',parent:true};
});
const variants=['A','B','C','D','A','B','A','B','C','D'];
const derived=read('archived-links').map((r,i)=>({...r,variant:variants[i],kind:'tasks',snapshot:r.source,parent:true}));
const seen=new Set(),rows=[];
for(const x of [...latest,...base,...oldKeys,...derived,...past]){
 const canonical=x.id||decodeURIComponent(x.url).replace('www.eec.mn','eec.mn');
 if(seen.has(canonical))continue;
 seen.add(canonical);
 const status=x.sha256?'PDF_HASHED':x.parent?'PARENT_INDEX':x.snapshot?'WAYBACK_INDEX':x.http===404?'HISTORICAL_404':'METADATA_ONLY';
 rows.push({...x,status,id:x.id||createHash('sha256').update(canonical).digest('hex').slice(0,14)});
}
const published=rows.filter(x=>x.status!=='HISTORICAL_404');
const catalog=published.map(x=>({id:x.id,title:x.title,subject:x.subject,year:x.year,variant:x.variant,kind:x.kind,source:x.source||x.url,url:x.snapshot||x.url,status:x.status}));
for(const {url} of catalog)if(!/^https:\/\/(?:eec\.mn|web\.archive\.org)\//.test(url))throw Error(url);
writeFileSync('eash-catalog.js','export const subjects='+JSON.stringify(subjects)+';\nexport const archive='+JSON.stringify(catalog,null,1)+';\n');
const table=(data)=>data.map(r=>'|'+r.join('|')+'|').join('\n');
const csv=(name,data)=>writeFileSync('docs/eash/'+name+'.csv',data.map(r=>r.map(s=>'"'+String(s??'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
csv('SOURCE_MANIFEST',[['publisher','year','subject','variant','title','type','source_url','source_id','retrieved','rights','verification','pdf','sha256','published','duration','scoring','key','archive','parent','http'],...rows.map(x=>['БҮТ',x.year,subjects[x.subject]||'Нэгдсэн',x.variant,x.title,x.kind,x.url,x.id,x.checked||'2026-12-23','PENDING',x.status,x.sha256?x.url:'',x.sha256,'','','','UNVERIFIED',x.snapshot,x.source,x.http])]);
const years=Array.from({length:12},(_,i)=>2015+i);
const counts=(xs)=>table([['Хичээл',...years,'Нийт'],Array(14).fill('---'),...[...subjects,'Нэгдсэн'].map((n,i)=>{
 const sub=xs.filter(x=>x.subject===(i===11?-1:i));
 return [n,...years.map(y=>sub.filter(x=>x.year===y).length),sub.length];
}),['Нийт',...years.map(y=>xs.filter(x=>x.year===y).length),xs.length]]);
const byStatus=Object.groupBy(rows,x=>x.status);
const summary=Object.fromEntries(Object.entries(byStatus).map(([k,v])=>[k,v.length]));
console.log(summary,rows.length,published.length);
const queries=[];
for(const year of years)for(const [i,name] of subjects.entries()){
 const s=i===10?'Монгол хэл бичгийн шалгалт':name;
 for(const variant of ['A','B','C','D']){
 const hits=rows.filter(r=>r.subject===i&&r.year===year&&r.variant===variant);
 queries.push([year,name,variant,'"' + year + '" "' + s + '" "' + (variant==='A'?'А':variant)+' хувилбар" '+(i===10?'МХБШ':'ЭЕШ')+' filetype:pdf site:edu.mn OR site:eec.mn OR site:gov.mn',hits.map(x=>x.id).join(' '),hits.some(x=>x.sha256)?'PDF_HASHED':hits.length?'REFERENCE_ONLY':'GAP']);
 }}
csv('VARIANT_SEARCH',[['year','subject','variant','query','references','coverage'],...queries]);
writeFileSync('docs/eash/MATERIAL_COVERAGE.md',`# Материалын хамрах хүрээ V2

[БҮТ 2026](https://eec.mn/events/cmsij2hq70000ezvjzsx5em9v) · [МХБШ](https://eec.mn/events/cmtgoch1e0000ezus1ery9osz) · [Шалгалтын сан](https://eec.mn/tasks) · [2015 оны архивын хуудас](${landing})

${rows.length} давхардалгүй эх лавлагаа. Сайтад ${published.length} бүртгэл харагдана. Нэг нийтлэл, хувилбар болон түлхүүр тусдаа лавлагаа тул нийлбэр нь давхардалгүй шалгалтын тоо биш. 2026 оны 40 ЭШ, 6 МХБШ PDF-ийг урсгалаар уншиж MIME, толгой, хэмжээ, SHA-256 шалгасан. МХБШ-ийн 10, 11, 12-р ангид тус бүр A, B. БҮТ-ийн файлыг хадгалаагүй.

${Object.entries(summary).map(([k,v])=>'- '+k+' '+v).join('\n')}

PARENT_INDEX нь архивлагдсан нийтлэл дэх файлын нэр, WAYBACK_INDEX нь архивын индексийн хариу. Файл нээгдэнэ гэсэн баталгаа биш. 404 болсон дан холбоосыг хэрэглэгчид харуулахгүй. METADATA_ONLY нь анхны 19 бүртгэл. Бүх мөрд эрх тодорхойгүй, баталгаажсан албан түлхүүр 0, дахин нийтлэх эрхтэй PDF 0, онлайн хөрвүүлсэн 0. Эх материалтай тулгах хүртэл огноо, хугацаа, онооны тодорхойгүй талбарыг хоосон үлдээсэн.

## Сайтад харагдах бүртгэл
${counts(published)}

## Шалгасан PDF
${counts(latest.filter(x=>x.sha256))}

## Түүхэн болон одоогийн бүх лавлагаа
${counts(rows)}

[Хувилбар бүрийн хайлт](VARIANT_SEARCH.csv) · [Эх сурвалж](SOURCE_MANIFEST.csv). 12 жил × 11 ангилалд тус бүр ерөнхий хайлт, А/B/C/D дөрвөн хүсэлтийг нэг багцаар хайв. Хувилбаргүй бүртгэлд үсэг оноогоогүй. GAP нь хайлтаар батлагдаагүйг илтгэнэ. Тухайн онд заавал дөрвөн хувилбар гарсан гэж үзээгүй. 2018, 2019, 2021 оны бүрэн архив олдоогүй. 2020 оны блюпринт нь бодит тест биш. Бусад жилийн өвөл, дахин шалгалт, хувилбар ба түлхүүр бүрэн бус.
`);
const extra=read('esis').map(x=>{
 if(!/^https:\/\/cdn\.esis\.edu\.mn\/viiiedooo\/esh\/Mongolian_language\/Mkhel_[A-D]_answer-explanation\.pdf$/.test(x.url)||!/^[A-F0-9]{64}$/.test(x.hash))throw Error('unexpected source');
 return {...x,variant:x.url.split('Mkhel_')[1][0]};
}).sort((a,b)=>a.variant.localeCompare(b.variant));
writeFileSync('eash-catalog.js','export const supplements='+JSON.stringify(extra)+';\n',{flag:'a'});
csv('SOURCE_STATUS',[['id','availability','rights','answer','url'],...rows.map(x=>[x.id,x.sha256?'AVAILABLE':x.http===404&&!x.snapshot?'BROKEN_LINK':'ARCHIVED_REFERENCE','RIGHTS_PENDING','ANSWER_KEY_MISSING',x.snapshot||x.url]),...extra.map(x=>[x.hash,'AVAILABLE','RIGHTS_PENDING','UNVERIFIED',x.url])]);
writeFileSync('docs/eash/MATERIAL_COVERAGE.md','\n## V3 · Он тодорхойгүй нэмэлт\n\n123 тасарсан лавлагаагаар дахин хайсан. Яг тохирох орлуулалт батлагдаагүй. ESIS Монгол хэлний дөрвөн PDF файлд MIME, PDF толгой, SHA-256 шалгасан. 223 + 4 лавлагаа, 100 + 4 харагдах холбоос, 46 + 4 PDF. Эрх ба түлхүүр баталгаажаагүй. Он оноогоогүй. [Төлөв](SOURCE_STATUS.csv)\n\n'+extra.map(x=>'['+x.variant+']('+x.url+')').join(' · ')+'\n',{flag:'a'});
