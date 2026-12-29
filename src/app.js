const $=s=>document.querySelector(s);
const iv=window.__TAURI__&&window.__TAURI__.core.invoke;
let slides=[{title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地'}],cur=0;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function slideHTML(s){return '<h1>'+esc(s.title)+'</h1><ul>'+s.body.split('\n').filter(Boolean).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>';}
function render(){
  $('#thumbs').innerHTML=slides.map((s,i)=>'<div class="th'+(i===cur?' on':'')+'" data-i="'+i+'">'+(i+1)+'. '+esc(s.title||'（空白）')+'</div>').join('');
  $('#title').value=slides[cur].title;$('#body').value=slides[cur].body;
  $('#preview').innerHTML=slideHTML(slides[cur]);
}
$('#thumbs').addEventListener('click',e=>{const t=e.target.closest('.th');if(t){cur=+t.dataset.i;render();}});
$('#title').addEventListener('input',e=>{slides[cur].title=e.target.value;render();});
$('#body').addEventListener('input',e=>{slides[cur].body=e.target.value;render();});
$('#tb').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='add'){slides.splice(cur+1,0,{title:'新投影片',body:''});cur++;}
  if(a==='del'&&slides.length>1){slides.splice(cur,1);cur=Math.max(0,cur-1);}
  if(a==='up'&&cur>0){[slides[cur-1],slides[cur]]=[slides[cur],slides[cur-1]];cur--;}
  if(a==='down'&&cur<slides.length-1){[slides[cur+1],slides[cur]]=[slides[cur],slides[cur+1]];cur++;}
  if(a==='present')present();
  if(a==='pdf')pdf();
  if(a==='save')save();
  if(a==='open')open();
  render();
});
let pi=0;
function present(){pi=cur;const st=$('#stage');st.classList.add('on');show();
  const h=e=>{if(e.key==='Escape'){st.classList.remove('on');document.removeEventListener('keydown',h);}
    if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){pi=Math.min(slides.length-1,pi+1);show();}
    if(e.key==='ArrowLeft'){pi=Math.max(0,pi-1);show();}};
  document.addEventListener('keydown',h);
  function show(){st.innerHTML=slideHTML(slides[pi])+'<div class="pg">'+(pi+1)+'/'+slides.length+'</div>';}
}
function pdf(){
  const h=slides.map(s=>'<div class="page">'+slideHTML(s)+'</div>').join('');
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:100%';document.body.appendChild(f);
  f.srcdoc='<html><head><style>.page{page-break-after:always;padding:6vh 8vw;height:100vh;box-sizing:border-box}h1{font-size:32px}li{font-size:20px;margin:8px 0 8px 24px}</style></head><body>'+h+'</body></html>';
  f.onload=()=>{f.contentWindow.print();setTimeout(()=>f.remove(),1500);};
}
function save(){const d=JSON.stringify({slides});
  if(iv){const p=prompt('儲存路徑','簡報.inks');if(p)iv('write_text',{path:p,data:d});}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download='簡報.inks';a.click();}}
function open(){if(!iv)return;const p=prompt('開啟 .inks');if(!p)return;
  iv('read_text',{path:p}).then(t=>{slides=JSON.parse(t).slides;cur=0;render();});}
render();
