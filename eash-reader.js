// Only approved raster derivatives. The original is never embedded or cached.
export function openReader(book){
 if(!/^[a-f0-9]{64}$/.test(book.sha256)||!Number.isInteger(book.pages)||book.pages<1||book.pages>100)return;
 const dlg=document.createElement('dialog');
 dlg.className='ea-reader';
 dlg.setAttribute('aria-label','Материал унших');
 dlg.innerHTML='<div class="ea-row"><button>←</button><output></output><button>→</button><button>−</button><button>+</button><button>Бүтэн дэлгэц</button><button>Хаах</button></div><span role="status"></span><div style="overflow:auto;max-height:68vh"><img style="max-width:none"></div><a target="_blank" rel="noopener noreferrer">БҮТ · Эх сурвалж</a>';
 const img=dlg.querySelector('img'),state=dlg.querySelector('span'),[prev,next,minus,plus,full,close]=dlg.querySelectorAll('button');
 const link=dlg.querySelector('a');
 link.href='https://eec.mn/tasks';
 if(book.download===true){
  const download=link.cloneNode();
  download.href='./approved/'+book.sha256+'/original.pdf';
  download.download='exam.pdf';download.textContent='PDF татах';dlg.append(download);
 }
 let page=1,zoom=100;
 function show(){
  state.textContent='Ачаалж байна…';
  prev.disabled=page===1;next.disabled=page===book.pages;
  dlg.querySelector('output').textContent=page+' / '+book.pages;
  img.alt=book.title+' · '+page;
  img.src='./approved/'+book.sha256+'/'+page+'.webp';
  img.style.width=zoom+'%';
 }
 img.onload=()=>state.textContent='';
 img.onerror=()=>state.textContent='Хуудсыг нээж чадсангүй.';
 prev.ariaLabel='Өмнөх хуудас';next.ariaLabel='Дараах хуудас';
 minus.ariaLabel='Жижигрүүлэх';plus.ariaLabel='Томруулах';
 prev.onclick=()=>{page--;show();};next.onclick=()=>{page++;show();};
 minus.onclick=()=>img.style.width=(zoom=Math.max(50,zoom-25))+'%';
 plus.onclick=()=>img.style.width=(zoom=Math.min(300,zoom+25))+'%';
 if(!document.fullscreenEnabled)full.hidden=true;
 full.onclick=()=>document.fullscreenElement?document.exitFullscreen():dlg.requestFullscreen().catch(()=>state.textContent='Бүтэн дэлгэц боломжгүй');
 close.onclick=()=>dlg.close();
 dlg.onclose=()=>dlg.remove();
 document.querySelector('.ea').append(dlg);dlg.showModal();show();
}
