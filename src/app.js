import {buildPptx} from './pptx.mjs';
const $=s=>document.querySelector(s);
const iv=window.__TAURI__&&window.__TAURI__.core.invoke;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const THEMES=[['經典綠','#0b3d24','#ffffff','#12a150'],['簡白','#ffffff','#1a2230','#12a150'],['深黑','#101418','#e8ecf4','#3ddc84'],['暖橙','#241a05','#fff','#f5a623'],['藍調','#0e1a3a','#eaf0ff','#3d5ef0']];
let slides=[{title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地',theme:0,img:null,shapes:[],notes:'開場：今天講台灣地形。\n\n重點：四大地形。\n\n提問：你住哪種地形？'}],cur=0;
function th(s){return THEMES[s.theme||0];}
function slideHTML(s,forStage){
  const[bg,fg,ac]=th(s);
  const shapes=(s.shapes||[]).map(sh=>'<div style="position:absolute;left:'+sh.x+'%;top:'+sh.y+'%;width:'+sh.w+'%;height:'+sh.h+'%;background:'+sh.color+';'+(sh.type==='ellipse'?'border-radius:50%;':'')+'display:flex;align-items:center;justify-content:center;color:#fff">'+esc(sh.text||'')+'</div>').join('');
  const img=s.img?'<img src="'+s.img+'" style="position:absolute;right:4%;bottom:6%;max-width:40%;max-height:50%;border-radius:8px">':'';
  return '<div style="position:relative;width:100%;height:100%;background:'+bg+';color:'+fg+';overflow:hidden">'+
   '<h1 style="color:'+ac+'">'+esc(s.title)+'</h1><ul>'+s.body.split('\n').filter(Boolean).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>'+shapes+img+'</div>';
}
function render(){
  $('#thumbs').innerHTML=slides.map((s,i)=>'<div class="th'+(i===cur?' on':'')+'" data-i="'+i+'">'+(i+1)+'. '+esc(s.title||'（空白）')+'</div>').join('');
  $('#title').value=slides[cur].title;$('#body').value=slides[cur].body;
  $('#preview').innerHTML=slideHTML(slides[cur]);
  $('#theme').value=slides[cur].theme||0;
}
$('#thumbs').addEventListener('click',e=>{const t=e.target.closest('.th');if(t){cur=+t.dataset.i;
(function(){
  let pi=0,t0=0,timer=null,seg=0,laser=false,spot=false;
  const segs=s=>String(s.notes||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  function stage(){
    const st=$('#stage');st.classList.add('on');
    let bar=document.getElementById('stagebar');
    if(!bar){bar=document.createElement('div');bar.id='stagebar';document.body.appendChild(bar);}
    bar.innerHTML='<button data-s="prev">← 上一張</button><button data-s="next">下一張 →</button>'+
      '<button data-s="tele">題詞</button><button data-s="spot">聚光燈</button><button data-s="laser">雷射筆</button>'+
      '<button data-s="conf">彩帶</button><button data-s="over">總覽</button><span class="sp" style="flex:1"></span>'+
      '<span id="clock">00:00</span><button data-s="end">結束 (Esc)</button>';
    const tp=document.createElement('div');tp.id='teleprompt';document.body.appendChild(tp);
    const sp=document.createElement('div');sp.id='spot';document.body.appendChild(sp);
    const lz=document.createElement('div');lz.id='laser';document.body.appendChild(lz);
    const ov=document.createElement('div');ov.id='overview';document.body.appendChild(ov);
    show();startClock();
    function show(){
      const s=slides[pi];st.innerHTML=slideHTML(s,1)+'<div class="pg">'+(pi+1)+'/'+slides.length+'</div>';
      seg=0;renderTele();
    }
    function renderTele(){
      const arr=segs(slides[pi]);
      tp.innerHTML='<b>提詞／下一張</b><div>'+ (arr.map((x,i)=>'<div class="seg'+(i===seg?' cur':'')+'" data-seg="'+i+'">'+x+'</div>').join('')||'<div class="seg">（無備忘稿）</div>') +'</div>'+
        '<div class="next">下一張：'+ (slides[pi+1]?esc(slides[pi+1].title):'（結束）') +'</div>';
    }
    function startClock(){t0=Date.now();clearInterval(timer);timer=setInterval(()=>{const e=Math.floor((Date.now()-t0)/1000);$('#clock').textContent=String(Math.floor(e/60)).padStart(2,'0')+':'+String(e%60).padStart(2,'0');},1000);}
    function confetti(){for(let i=0;i<60;i++){const d=document.createElement('div');d.className='confetti';d.style.left=Math.random()*100+'vw';d.style.top='-20px';d.style.background=['#e03131','#f5a623','#12a150','#3d5ef0','#d63384'][i%5];document.body.appendChild(d);
      d.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(110vh) rotate('+(Math.random()*720-360)+'deg)'}],{duration:2000+Math.random()*2000}).onfinish=()=>d.remove();}}
    bar.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const a=b.dataset.s;
      if(a==='prev'){pi=Math.max(0,pi-1);show();}
      if(a==='next'){pi=Math.min(slides.length-1,pi+1);show();}
      if(a==='tele')tp.classList.toggle('on');
      if(a==='spot'){spot=!spot;sp.classList.toggle('on',spot);b.classList.toggle('on',spot);}
      if(a==='laser'){laser=!laser;lz.style.display=laser?'block':'none';b.classList.toggle('on',laser);}
      if(a==='conf')confetti();
      if(a==='over'){ov.classList.add('on');ov.innerHTML=slides.map((s,i)=>'<div class="ov" data-o="'+i+'">'+slideHTML(s)+'</div>').join('');}
      if(a==='end')close();});
    tp.addEventListener('click',e=>{const x=e.target.closest('[data-seg]');if(x){seg=+x.dataset.seg;renderTele();}});
    ov.addEventListener('click',e=>{const x=e.target.closest('[data-o]');if(x){pi=+x.dataset.o;ov.classList.remove('on');show();}});
    document.addEventListener('mousemove',e=>{if(laser){lz.style.left=(e.clientX-7)+'px';lz.style.top=(e.clientY-7)+'px';}
      if(spot){sp.style.background='radial-gradient(circle 150px at '+e.clientX+'px '+e.clientY+'px, transparent 0, rgba(0,0,0,.88) 150px)';}});
    function close(){st.classList.remove('on');bar.style.display='none';tp.classList.remove('on');sp.classList.remove('on');lz.style.display='none';ov.classList.remove('on');spot=false;laser=false;clearInterval(timer);}
    const h=e=>{if(e.key==='Escape')close();
      if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){pi=Math.min(slides.length-1,pi+1);show();}
      if(e.key==='ArrowLeft'){pi=Math.max(0,pi-1);show();}
      if(e.key==='ArrowDown'){seg=Math.min(segs(slides[pi]).length-1,seg+1);renderTele();}
      if(e.key==='ArrowUp'){seg=Math.max(0,seg-1);renderTele();}};
    document.removeEventListener('keydown',window.__stageh);window.__stageh=h;document.addEventListener('keydown',h);
    bar.style.display='flex';
  }
  present=stage;
})();

(function(){
  let pi=0,t0=0,timer=null,seg=0,laser=false,spot=false;
  const segs=s=>String(s.notes||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  function stage(){
    const st=$('#stage');st.classList.add('on');
    let bar=document.getElementById('stagebar');
    if(!bar){bar=document.createElement('div');bar.id='stagebar';document.body.appendChild(bar);}
    bar.innerHTML='<button data-s="prev">← 上一張</button><button data-s="next">下一張 →</button>'+
      '<button data-s="tele">題詞</button><button data-s="spot">聚光燈</button><button data-s="laser">雷射筆</button>'+
      '<button data-s="conf">彩帶</button><button data-s="over">總覽</button><span class="sp" style="flex:1"></span>'+
      '<span id="clock">00:00</span><button data-s="end">結束 (Esc)</button>';
    const tp=document.createElement('div');tp.id='teleprompt';document.body.appendChild(tp);
    const sp=document.createElement('div');sp.id='spot';document.body.appendChild(sp);
    const lz=document.createElement('div');lz.id='laser';document.body.appendChild(lz);
    const ov=document.createElement('div');ov.id='overview';document.body.appendChild(ov);
    show();startClock();
    function show(){
      const s=slides[pi];st.innerHTML=slideHTML(s,1)+'<div class="pg">'+(pi+1)+'/'+slides.length+'</div>';
      seg=0;renderTele();
    }
    function renderTele(){
      const arr=segs(slides[pi]);
      tp.innerHTML='<b>提詞／下一張</b><div>'+ (arr.map((x,i)=>'<div class="seg'+(i===seg?' cur':'')+'" data-seg="'+i+'">'+x+'</div>').join('')||'<div class="seg">（無備忘稿）</div>') +'</div>'+
        '<div class="next">下一張：'+ (slides[pi+1]?esc(slides[pi+1].title):'（結束）') +'</div>';
    }
    function startClock(){t0=Date.now();clearInterval(timer);timer=setInterval(()=>{const e=Math.floor((Date.now()-t0)/1000);$('#clock').textContent=String(Math.floor(e/60)).padStart(2,'0')+':'+String(e%60).padStart(2,'0');},1000);}
    function confetti(){for(let i=0;i<60;i++){const d=document.createElement('div');d.className='confetti';d.style.left=Math.random()*100+'vw';d.style.top='-20px';d.style.background=['#e03131','#f5a623','#12a150','#3d5ef0','#d63384'][i%5];document.body.appendChild(d);
      d.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(110vh) rotate('+(Math.random()*720-360)+'deg)'}],{duration:2000+Math.random()*2000}).onfinish=()=>d.remove();}}
    bar.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const a=b.dataset.s;
      if(a==='prev'){pi=Math.max(0,pi-1);show();}
      if(a==='next'){pi=Math.min(slides.length-1,pi+1);show();}
      if(a==='tele')tp.classList.toggle('on');
      if(a==='spot'){spot=!spot;sp.classList.toggle('on',spot);b.classList.toggle('on',spot);}
      if(a==='laser'){laser=!laser;lz.style.display=laser?'block':'none';b.classList.toggle('on',laser);}
      if(a==='conf')confetti();
      if(a==='over'){ov.classList.add('on');ov.innerHTML=slides.map((s,i)=>'<div class="ov" data-o="'+i+'">'+slideHTML(s)+'</div>').join('');}
      if(a==='end')close();});
    tp.addEventListener('click',e=>{const x=e.target.closest('[data-seg]');if(x){seg=+x.dataset.seg;renderTele();}});
    ov.addEventListener('click',e=>{const x=e.target.closest('[data-o]');if(x){pi=+x.dataset.o;ov.classList.remove('on');show();}});
    document.addEventListener('mousemove',e=>{if(laser){lz.style.left=(e.clientX-7)+'px';lz.style.top=(e.clientY-7)+'px';}
      if(spot){sp.style.background='radial-gradient(circle 150px at '+e.clientX+'px '+e.clientY+'px, transparent 0, rgba(0,0,0,.88) 150px)';}});
    function close(){st.classList.remove('on');bar.style.display='none';tp.classList.remove('on');sp.classList.remove('on');lz.style.display='none';ov.classList.remove('on');spot=false;laser=false;clearInterval(timer);}
    const h=e=>{if(e.key==='Escape')close();
      if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){pi=Math.min(slides.length-1,pi+1);show();}
      if(e.key==='ArrowLeft'){pi=Math.max(0,pi-1);show();}
      if(e.key==='ArrowDown'){seg=Math.min(segs(slides[pi]).length-1,seg+1);renderTele();}
      if(e.key==='ArrowUp'){seg=Math.max(0,seg-1);renderTele();}};
    document.removeEventListener('keydown',window.__stageh);window.__stageh=h;document.addEventListener('keydown',h);
    bar.style.display='flex';
  }
  present=stage;
})();
render();}});
$('#title').addEventListener('input',e=>{slides[cur].title=e.target.value;render();});
$('#body').addEventListener('input',e=>{slides[cur].body=e.target.value;render();});
$('#theme').innerHTML=THEMES.map((t,i)=>'<option value="'+i+'">'+t[0]+'</option>').join('');
$('#theme').onchange=e=>{slides[cur].theme=+e.target.value;render();};
$('#font').innerHTML='<option value="">字型</option>'+[['Noto Sans TC','Noto Sans TC'],['Microsoft JhengHei','微軟正黑體'],['DFKai-SB','標楷體'],['serif','襯線']].map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('');
$('#font').onchange=e=>{const f=e.target.value;$('#preview').style.fontFamily=f;$('#title').style.fontFamily=f;$('#body').style.fontFamily=f;};
$('#tb').addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='add'){slides.splice(cur+1,0,{title:'新投影片',body:'',theme:slides[cur].theme,img:null,shapes:[],notes:'',notes:''});cur++;}
  if(a==='del'&&slides.length>1){slides.splice(cur,1);cur=Math.max(0,cur-1);}
  if(a==='up'&&cur>0){[slides[cur-1],slides[cur]]=[slides[cur],slides[cur-1]];cur--;}
  if(a==='down'&&cur<slides.length-1){[slides[cur+1],slides[cur]]=[slides[cur],slides[cur+1]];cur++;}
  if(a==='img'){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{slides[cur].img=r.result;render();};r.readAsDataURL(f);};i.click();}
  if(a==='shape'){slides[cur].shapes.push({type:Math.random()<.5?'rect':'ellipse',x:55,y:20,w:20,h:18,color:th(slides[cur])[3],text:'圖形'});}
  if(a==='clearshape')slides[cur].shapes=[];
  if(a==='present')present();
  if(a==='pdf')pdf();
  if(a==='pptx')pptx();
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
  function show(){st.innerHTML=slideHTML(slides[pi],1)+'<div class="pg">'+(pi+1)+'/'+slides.length+'</div>';}
}
function pdf(){
  const h=slides.map(s=>'<div class="page">'+slideHTML(s)+'</div>').join('');
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:100%';document.body.appendChild(f);
  f.srcdoc='<html><head><style>.page{page-break-after:always;height:100vh;box-sizing:border-box}.page>div{height:100%}h1{font-size:32px;padding:24px 40px 0}ul{padding:0 60px}li{font-size:20px;margin:8px 0}</style></head><body>'+h+'</body></html>';
  f.onload=()=>{f.contentWindow.print();setTimeout(()=>f.remove(),1500);};
}
function b64(u){let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);}
function pptx(){const u=buildPptx(slides);
  if(iv){const p=prompt('儲存 PPTX','簡報.pptx');if(p)iv('write_b64',{path:p,data:b64(u)});}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u]));a.download='簡報.pptx';a.click();}}
function save(){const d=JSON.stringify({slides});
  if(iv){const p=prompt('儲存 .inks','簡報.inks');if(p)iv('write_text',{path:p,data:d});}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download='簡報.inks';a.click();}}
function open(){if(!iv)return;const p=prompt('開啟 .inks');if(!p)return;
  iv('read_text',{path:p}).then(t=>{slides=JSON.parse(t).slides;cur=0;render();});}
(function(){
  const tb=$('#tb');const items={};[...tb.children].forEach(el=>{const k=el.dataset.a||el.id;if(k)items[k]=el;});
  tb.innerHTML='';tb.classList.add('ribbon');
  const panels={};const mk=n=>{const p=document.createElement('div');p.className='ribpanel';p.dataset.p=n;tb.appendChild(p);panels[n]=p;return p;};
  const G=[['首頁',['add','del','up','down']],['插入',['img','shape','clearshape']],['設計',['theme','font']],['放映',['present']],['檔案',['save','open','pdf','pptx']]];
  G.forEach(([cap,keys])=>{const p=mk(cap);const g=document.createElement('div');g.className='grp';
    const row=document.createElement('div');row.className='grow';keys.forEach(k=>{if(items[k])row.appendChild(items[k]);});
    const c=document.createElement('div');c.className='gcap';c.textContent=cap;g.appendChild(row);g.appendChild(c);p.appendChild(g);});
  const strip=document.createElement('div');strip.id='tabstrip';
  strip.innerHTML=G.map(([c],i)=>'<button class="tab'+(i===0?' on':'')+'" data-t="'+c+'">'+c+'</button>').join('');
  tb.parentNode.insertBefore(strip,tb);
  Object.values(panels).forEach(p=>p.classList.toggle('on',p.dataset.p==='首頁'));
  strip.addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t)return;
    strip.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===t));
    Object.values(panels).forEach(p=>p.classList.toggle('on',p.dataset.p===t.dataset.t));});
  const bar=document.createElement('div');bar.id='brand';
  bar.innerHTML='<span class="bl">▧ InkSlide</span><span id="ver"></span><span class="tag">離線中文簡報</span>';
  document.body.insertBefore(bar,document.body.firstChild);
  if(iv)iv('app_version',{}).then(v=>{const e=$('#ver');if(e)e.textContent='v'+v;});
  const sb=document.createElement('div');sb.id='statusbar';
  sb.innerHTML='<span id="scount"></span><span class="sp"></span><span>原生 · linux-x86_64</span>';
  document.body.appendChild(sb);
  const _r=render;render=function(){_r();const c=$('#scount');if(c)c.textContent='投影片 '+(cur+1)+'/'+slides.length;};
})();
render();
(function(){
  const FAM=[['InkWord','文書','https://github.com/ericlolo87/inkword'],['InkCalc','試算表','https://github.com/ericlolo87/inkcalc'],['InkSlide','簡報','https://github.com/ericlolo87/inkslide'],['InkCut','剪輯','https://github.com/ericlolo87/inkcut'],['Inkns2mouse','指標','https://github.com/ericlolo87/Ink']];
  const cards=FAM.map(([n,d,u])=>'<div class="card" data-fam="'+u+'"><b>'+n+'</b><span>'+d+'</span></div>').join('');
  const tb=$('#tb');
  const homePanel=[...tb.querySelectorAll('.ribpanel')].find(p=>p.dataset.p==='首頁');
  const dash=document.createElement('div');dash.className='home';
  dash.innerHTML='<b>歡迎使用 InkSlide</b><div style="color:var(--t2);font-size:12px">離線中文簡報・不連線不訂閱</div>'+
   '<div style="display:flex;gap:6px;flex-wrap:wrap"><button data-a="add">＋投影片</button><button data-a="present">放映</button><button data-a="open">開啟舊檔</button><button data-a="pptx">匯出PPTX</button></div>'+
   '<b style="margin-top:6px">Ink 家族</b><div class="fam">'+cards+'</div>';
  homePanel.insertBefore(dash,homePanel.firstChild);
  const famPanel=document.createElement('div');famPanel.className='ribpanel';famPanel.dataset.p='家族';
  famPanel.innerHTML='<div class="home"><b>Ink 家族・推銷我的作品</b><div class="fam">'+cards+'</div></div>';
  tb.appendChild(famPanel);
  const strip=$('#tabstrip');
  const famTab=document.createElement('button');famTab.className='tab';famTab.dataset.t='家族';famTab.textContent='家族';
  strip.insertBefore(famTab,strip.querySelector('.tsp')||null);
  strip.addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t)return;
    strip.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===t));
    tb.querySelectorAll('.ribpanel').forEach(p=>p.classList.toggle('on',p.dataset.p===t.dataset.t));});
  tb.addEventListener('click',e=>{const c=e.target.closest('[data-fam]');if(c&&iv)iv('open_url',{url:c.dataset.fam});});
})();
const STPL=[
 ['空白簡報','乾淨一页',()=>{slides=[{title:'',body:'',theme:1,img:null,shapes:[]}];cur=0;}],
 ['地理：台灣地形','山地/平原/盆地',()=>{slides=[{title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地',theme:0,img:null,shapes:[],notes:'開場：今天講台灣地形。\n\n重點：四大地形。\n\n提問：你住哪種地形？'}];cur=0;}],
 ['自我介紹','姓名/興趣/目標',()=>{slides=[{title:'自我介紹',body:'姓名：\n興趣：\n目標：',theme:4,img:null,shapes:[]},{title:'我的專長',body:'專長一\n專長二',theme:4,img:null,shapes:[]}];cur=0;}],
 ['會議簡報','議程/決議/待辦',()=>{slides=[{title:'會議簡報',body:'議程：\n決議：\n待辦：',theme:3,img:null,shapes:[]}];cur=0;}],
 ['週報','完成/下周',()=>{slides=[{title:'週報',body:'本週完成：\n下周計畫：',theme:2,img:null,shapes:[]}];cur=0;}]
];
(function(){
  const h=document.createElement('div');h.id='home';
  const hr=new Date().getHours();const greet=hr<12?'早安':hr<18?'午安':'晚安';
  h.innerHTML='<div class="side"><div class="logo"><span class="b">▧</span><div><b>InkSlide</b><div style="font-size:11px">阿羅簡報</div></div></div>'+
   '<div class="nav on">首頁</div><div class="nav" data-h="fam">家族</div><div class="nav" data-h="help">說明</div><span class="sp"></span><div class="bk">已自動備份</div></div>'+
   '<div class="main"><div style="display:flex;align-items:center"><div><div class="greet">'+greet+'，開始做簡報吧</div><div class="meta">'+new Date().toLocaleString('zh-TW')+' · linux-x86_64</div></div><span style="flex:1"></span><button id="enter" style="border:none;border-radius:8px;padding:9px 16px;color:#fff;background:var(--p)">進入編輯器</button></div>'+
   '<div class="qa"><button data-a="add">＋投影片</button><button data-a="present">放映</button><button data-a="open">開啟舊檔</button><button data-a="pptx">匯出PPTX</button></div>'+
   '<h3>範本 · 點了就開新簡報</h3><div class="tpl" id="tpl"></div><div id="hsub"></div></div>';
  document.body.appendChild(h);
  $('#tpl').innerHTML=STPL.map((t,i)=>'<div class="t" data-t="'+i+'"><div class="pv">'+t[0]+'</div><div class="nm">'+t[0]+'</div><div class="ds">'+t[1]+'</div></div>').join('');
  const hide=()=>h.style.display='none';
  $('#enter').onclick=hide;
  $('#tpl').addEventListener('click',e=>{const t=e.target.closest('.t');if(!t)return;STPL[+t.dataset.t][2]();render();hide();});
  h.addEventListener('click',e=>{
    const a=e.target.closest('[data-a]');if(a){const t=$('#tb').querySelector('[data-a="'+a.dataset.a+'"]');if(t)t.click();return;}
    const n=e.target.closest('.nav');if(n){h.querySelectorAll('.nav').forEach(x=>x.classList.toggle('on',x===n));
      const sub=$('#hsub');
      if(n.dataset.h==='fam')sub.innerHTML='<h3>Ink 家族</h3><div class="fam">'+[['InkWord','inkword'],['InkCalc','inkcalc'],['InkSlide','inkslide']].map(([a,r])=>'<div class="card" data-fam="https://github.com/ericlolo87/'+r+'"><b>'+a+'</b></div>').join('')+'</div>';
      else if(n.dataset.h==='help')sub.innerHTML='<h3>說明</h3><div style="color:var(--t2)">放映用方向鍵翻頁、Esc 離開；匯出PPTX可給PowerPoint/Google。</div>';
      else sub.innerHTML='';}
    const c=e.target.closest('[data-fam]');if(c&&iv)iv('open_url',{url:c.dataset.fam});
  });
  window.showHome=()=>h.style.display='flex';
  const bar=$('#brand');if(bar){const b=document.createElement('button');b.textContent='首頁';b.style.cssText='margin-left:auto;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:7px;padding:4px 10px';b.onclick=window.showHome;bar.appendChild(b);}
})();
