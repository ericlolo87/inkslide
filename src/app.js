import {exportPlugin,importPlugin} from './plugin.mjs';
import {buildPptx} from './pptx.mjs';
const $=s=>document.querySelector(s);
const iv=window.__TAURI__&&window.__TAURI__.core.invoke;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const THEMES=[['經典綠','#0b3d24','#ffffff','#12a150'],['簡白','#ffffff','#241a18','#e03131'],['深黑','#101418','#e8ecf4','#3ddc84'],['暖橙','#241a05','#fff','#f5a623'],['藍調','#0e1a3a','#eaf0ff','#3d5ef0'],['紅韻','#3a0b0b','#fff','#e03131'],['洋紅','#2a0a1e','#ffe6f4','#d63384'],['青碧','#062a2e','#e0fbff','#00b8d4']];
const FONTS=[['','預設'],['Noto Sans TC','Noto Sans TC'],['Microsoft JhengHei','微軟正黑體'],['DFKai-SB','標楷體'],['PMingLiU','新細明體'],['serif','襯線'],['monospace','等寬']];
let slides=[{title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地',theme:0,img:null,shapes:[],notes:'開場：今天講台灣地形。\n\n重點：四大地形分布。\n\n提問：你住哪種地形？',anim:'anim-fade',hidden:false,fs:26,tc:'',ac:''}],cur=0,docName='簡報1',recent=[];
const th=s=>THEMES[s.theme||0];
function slideHTML(s){
  const[bg,fg,ac]=th(s);const acc=s.ac||ac;
  const shapes=(s.shapes||[]).map((sh,si)=>'<div class="shape" data-sh="'+si+'" style="cursor:move;position:absolute;left:'+sh.x+'%;top:'+sh.y+'%;width:'+sh.w+'%;height:'+sh.h+'%;background:'+sh.color+';'+(sh.type==='ellipse'?'border-radius:50%;':'')+'display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px">'+esc(sh.text||'')+'</div>').join('');
  const img=s.img?'<img src="'+s.img+'" style="position:absolute;right:4%;bottom:6%;max-width:40%;max-height:50%;border-radius:8px">':'';
  return '<div class="sl '+(s.anim||'')+'" style="background:'+(s.bg||bg)+';'+(s.bgimg?'background-image:url('+s.bgimg+');background-size:cover;background-position:center;':'')+'color:'+(s.tc||fg)+';font-family:'+(s.ff||'inherit')+'"><h1 style="color:'+acc+';font-size:'+(s.fs||26)+'px">'+esc(s.title)+'</h1><ul>'+String(s.body||'').split('\n').filter(Boolean).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>'+shapes+img+'</div>';
}
function render(){
  $('#thumbs').innerHTML=slides.map((s,i)=>'<div class="th'+(i===cur?' on':'')+'" data-i="'+i+'" draggable="true"><span class="num">'+(i+1)+'</span>'+(s.hidden?'<span class="hid">隱藏</span>':'')+'<div class="mini">'+slideHTML(s)+'</div></div>').join('');
  $('#title').value=slides[cur].title;$('#body').value=slides[cur].body;$('#notes').value=slides[cur].notes||'';
  $('#notecount').textContent=(slides[cur].notes||'').length+' 字・空行分段＝提詞段落';
  $('#preview').innerHTML=slideHTML(slides[cur]);
  $('#preview').classList.toggle('grid',gridOn);
  syncDock();renderSidebar();
  $('#scount').textContent='投影片 '+(cur+1)+'/'+slides.length+(slides[cur].hidden?'（隱藏）':'');
  const d=$('#titlebar .tdoc');if(d)d.textContent=docName;
}
function setDocName(n){docName=n||'簡報1';render();}
const segs=s=>String(s.notes||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
let gridOn=false,snapOn=true,sidebarOn=false,seg=0;
function renderSidebar(){const sb=$('#sidebar-notes');if(!sb)return;sb.classList.toggle('on',sidebarOn);if(!sidebarOn)return;
  const arr=segs(slides[cur]);sb.innerHTML='<b>側欄提詞</b>'+ (arr.map((x,i)=>'<div class="seg'+(i===seg?' cur':'')+'" data-seg="'+i+'">'+esc(x)+'</div>').join('')||'<div class="seg">（無備忘稿）</div>');}
$('#sidebar-notes').addEventListener('click',e=>{const x=e.target.closest('[data-seg]');if(x){seg=+x.dataset.seg;renderSidebar();}});
$('#thumbs').addEventListener('click',e=>{const t=e.target.closest('.th');if(t){cur=+t.dataset.i;seg=0;render();}});
let dragI=null;
$('#thumbs').addEventListener('dragstart',e=>{const t=e.target.closest('.th');if(t){dragI=+t.dataset.i;t.classList.add('drag');}});
$('#thumbs').addEventListener('dragend',e=>{const t=e.target.closest('.th');if(t)t.classList.remove('drag');});
$('#thumbs').addEventListener('dragover',e=>e.preventDefault());
$('#thumbs').addEventListener('drop',e=>{e.preventDefault();const t=e.target.closest('.th');if(t&&dragI!=null){const j=+t.dataset.i;const[m]=slides.splice(dragI,1);slides.splice(j,0,m);cur=j;dragI=null;render();}});
$('#title').addEventListener('input',e=>{slides[cur].title=e.target.value;render();});
$('#body').addEventListener('input',e=>{slides[cur].body=e.target.value;render();});
$('#notes').addEventListener('input',e=>{slides[cur].notes=e.target.value;$('#notecount').textContent=e.target.value.length+' 字・空行分段＝提詞段落';renderSidebar();});
const IC={add:'M8 3v10M3 8h10',del:'M3 8h10',up:'M8 3l4 4H4zM8 7v6',down:'M8 13l4-4H4zM8 9V3',img:'M2 3h12v10H2zM6 6a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM2 11l4-4 3 3 2-2 3 3',shape:'M3 3h10v10H3z',clear:'M3 3h10v10H3zM5 5l6 6M11 5l-6 6',present:'M4 3v10l8-5z',save:'M13 15H3a1 1 0 01-1-1V2a1 1 0 011-1h8l3 3v10a1 1 0 01-1 1zM5 1v3h6V1',open:'M1 12V4a1 1 0 011-1h3l2 2h6a1 1 0 011 1v6a1 1 0 01-1 1H2a1 1 0 01-1-1z',pdf:'M3 1h10v14H3zM6 6h4M6 9h4M6 12h4',pptx:'M3 1h10v14H3zM6 5h4v4H6z',grid:'M2 2h12v12H2zM2 8h12M8 2v12',snap:'M2 8h12M8 2v12M8 8m-2 0a2 2 0 104 0 2 2 0 10-4 0',dark:'M8 2a6 6 0 100 12 6 6 0 000-12z',hide:'M2 8s3-5 6-5 6 5 6 5-3 5-6 5-6-5-6-5zM8 6a2 2 0 100 4 2 2 0 000-4zM3 3l10 10',rand:'M3 4h3l4 8h3M3 12h3l1.5-3M10 4h3M10 12h3M11 2l2 2-2 2M11 10l2 2-2 2',reset:'M3 8a5 5 0 105-5M3 3v5h5',side:'M11 2h3v12h-3zM2 2h8v12H2z',fmt:'M4 3h8M8 3v10M5 13h6',diag:'M2 12l3-4 3 2 4-6 2 3',fs:'M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4'};
const ic=a=>'<svg class="ic" viewBox="0 0 16 16"><path d="'+(IC[a]||IC.add)+'" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
const tb=$('#tb');
function mkBtn(a,l,hot){const b=document.createElement('button');b.dataset.a=a;b.innerHTML=ic(a)+'<span>'+l+'</span>';if(hot)b.classList.add('hot');return b;}
const G={};
function grp(n){const g=document.createElement('div');g.className='grp';g.innerHTML='<div class="grow"></div><div class="gcap">'+n+'</div>';G[n]=g;return g;}
function add(g,a,l,hot){g.querySelector('.grow').appendChild(mkBtn(a,l,hot));}
const gSlide=grp('投影片');add(gSlide,'add','新增');add(gSlide,'del','刪除');add(gSlide,'up','上移');add(gSlide,'down','下移');add(gSlide,'hide','隱藏');add(gSlide,'rand','隨機');add(gSlide,'reset','重設');
const gIns=grp('插入');add(gIns,'img','圖片');add(gIns,'shape','形狀');add(gIns,'clear','清除');
const gView=grp('檢視');add(gView,'grid','格線');add(gView,'snap','貼齊');add(gView,'side','側欄');add(gView,'diag','診斷');add(gView,'dark','深色');
const gShow=grp('放映');add(gShow,'present','放映',true);
const gFile=grp('檔案');add(gFile,'save','儲存');add(gFile,'open','開啟');add(gFile,'pdf','PDF');add(gFile,'pptx','PPTX');
const panels={};
function mkPanel(n,gs){const p=document.createElement('div');p.className='ribpanel';p.dataset.p=n;gs.forEach(g=>p.appendChild(g));panels[n]=p;tb.appendChild(p);}
mkPanel('常用',[gSlide]);mkPanel('插入',[gIns]);mkPanel('設計',[]);mkPanel('放映',[gShow]);mkPanel('檔案',[gFile]);
const strip=document.createElement('div');strip.id='tabstrip';
strip.innerHTML='<button class="tab home" data-t="home">⌂ 首頁</button>'+Object.keys(panels).map((n,i)=>'<button class="tab'+(i===0?' on':'')+'" data-t="'+n+'">'+n+'</button>').join('')+'<span class="tsp"></span><button class="kbd" id="kbd">＃ 快捷鍵</button>';
tb.parentNode.insertBefore(strip,tb);
Object.values(panels).forEach(p=>p.classList.toggle('on',p.dataset.p==='常用'));
strip.addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t)return;
  if(t.dataset.t==='home'){showHome();return;}
  strip.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===t));
  Object.values(panels).forEach(p=>p.classList.toggle('on',p.dataset.p===t.dataset.t));});
const dock=document.createElement('aside');dock.id='dock';
dock.innerHTML='<h4>主題</h4><div class="row"><select id="d-theme">'+THEMES.map((t,i)=>'<option value="'+i+'">'+t[0]+'</option>').join('')+'</select></div>'+
 '<h4>字型</h4><div class="row"><select id="d-font">'+FONTS.map(f=>'<option value="'+f[0]+'">'+f[1]+'</option>').join('')+'</select></div>'+
 '<h4>標題字級 <span id="d-fsv">26</span>px</h4><div class="row"><input type="range" id="d-fs" min="14" max="60" value="26"></div>'+
 '<h4>文字色</h4><div class="row"><input type="color" id="d-tc" value="#ffffff"><label>依主題</label><input type="checkbox" id="d-tcauto" checked></div>'+
 '<h4>強調色</h4><div class="row"><input type="color" id="d-ac" value="#12a150"><label>依主題</label><input type="checkbox" id="d-acauto" checked></div>'+
 '<h4>動畫</h4><div class="row"><select id="d-anim"><option value="">無</option><option value="anim-fade">淡入</option><option value="anim-fly">飛入</option><option value="anim-zoom">縮放</option></select></div>'+
 '<h4>預覽縮放 <span id="d-zv">100</span>%</h4><div class="row"><input type="range" id="d-zoom" min="50" max="160" value="100"></div>'+
 '<h4>顯示</h4><div class="row"><label>格線</label><input type="checkbox" id="d-grid"><label>貼齊</label><input type="checkbox" id="d-snap" checked></div>'+
 '<div class="btns"><button id="d-dark">深色</button><button id="d-rand">隨機</button><button id="d-reset">重設</button><button class="hot" id="d-pptx">匯出PPTX</button></div>';
$('#wrap').appendChild(dock);
function syncDock(){const s=slides[cur];
  $('#d-theme').value=s.theme||0;$('#d-font').value=s.ff||'';$('#d-fs').value=s.fs||26;$('#d-fsv').textContent=s.fs||26;
  $('#d-tcauto').checked=!s.tc;$('#d-acauto').checked=!s.ac;
  if(s.tc)$('#d-tc').value=s.tc;if(s.ac)$('#d-ac').value=s.ac;
  $('#d-anim').value=s.anim||'';$('#d-grid').checked=gridOn;$('#d-snap').checked=snapOn;}
$('#d-theme').onchange=e=>{slides[cur].theme=+e.target.value;render();};
$('#d-font').onchange=e=>{slides[cur].ff=e.target.value;render();};
$('#d-fs').oninput=e=>{slides[cur].fs=+e.target.value;$('#d-fsv').textContent=e.target.value;render();};
$('#d-tc').oninput=e=>{if(!$('#d-tcauto').checked){slides[cur].tc=e.target.value;render();}};
$('#d-tcauto').onchange=e=>{if(e.target.checked)delete slides[cur].tc;render();};
$('#d-ac').oninput=e=>{if(!$('#d-acauto').checked){slides[cur].ac=e.target.value;render();}};
$('#d-acauto').onchange=e=>{if(e.target.checked)delete slides[cur].ac;render();};
$('#d-anim').onchange=e=>{slides[cur].anim=e.target.value;render();};
$('#d-zoom').oninput=e=>{$('#preview').style.zoom=(+e.target.value/100);$('#d-zv').textContent=e.target.value;};
$('#d-grid').onchange=e=>{gridOn=e.target.checked;render();};
$('#d-snap').onchange=e=>{snapOn=e.target.checked;};
$('#d-dark').onclick=()=>document.body.classList.toggle('dark');
$('#d-rand').onclick=()=>{for(let i=slides.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[slides[i],slides[j]]=[slides[j],slides[i]];}cur=0;render();};
$('#d-reset').onclick=()=>{const s=slides[cur];s.fs=26;delete s.tc;delete s.ac;delete s.ff;s.anim='';render();};
$('#d-pptx').onclick=()=>pptx();
tb.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='add'){slides.splice(cur+1,0,{title:'新投影片',body:'',theme:slides[cur].theme,img:null,shapes:[],notes:'',anim:'',hidden:false,fs:26});cur++;}
  if(a==='del'&&slides.length>1){slides.splice(cur,1);cur=Math.max(0,cur-1);}
  if(a==='up'&&cur>0){[slides[cur-1],slides[cur]]=[slides[cur],slides[cur-1]];cur--;}
  if(a==='down'&&cur<slides.length-1){[slides[cur+1],slides[cur]]=[slides[cur],slides[cur+1]];cur++;}
  if(a==='hide')slides[cur].hidden=!slides[cur].hidden;
  if(a==='rand'){for(let i=slides.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[slides[i],slides[j]]=[slides[j],slides[i]];}cur=0;}
  if(a==='reset'){slides=[{title:'新簡報',body:'',theme:1,img:null,shapes:[],notes:'',anim:'',hidden:false,fs:26}];cur=0;}
  if(a==='img'){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{slides[cur].img=r.result;render();};r.readAsDataURL(f);};i.click();}
  if(a==='shape'){let x=55,y=20;if(snapOn){x=Math.round(x/5)*5;y=Math.round(y/5)*5;}slides[cur].shapes.push({type:Math.random()<.5?'rect':'ellipse',x,y,w:20,h:18,color:th(slides[cur])[3],text:'圖形'});}
  if(a==='clear')slides[cur].shapes=[];
  if(a==='grid'){gridOn=!gridOn;b.classList.toggle('on',gridOn);}
  if(a==='snap'){snapOn=!snapOn;b.classList.toggle('on',snapOn);}
  if(a==='side'){sidebarOn=!sidebarOn;b.classList.toggle('on',sidebarOn);}
  if(a==='diag'){toggleDiag();b.classList.toggle('on',diagOn);}
  if(a==='dark'){document.body.classList.toggle('dark');b.classList.toggle('on',document.body.classList.contains('dark'));}
  if(a==='present')present();
  if(a==='pdf')pdf();
  if(a==='pptx')pptx();
  if(a==='save')save();
  if(a==='open')open();
  render();
});
let diagOn=false,fps=0,frames=0,lastFps=0;
function toggleDiag(){diagOn=!diagOn;$('#diag').classList.toggle('on',diagOn);if(diagOn){lastFps=performance.now();requestAnimationFrame(countFps);}}
function countFps(ts){if(!diagOn)return;frames++;if(ts-lastFps>=1000){fps=frames;frames=0;lastFps=ts;$('#diag').textContent='FPS '+fps+' · '+(performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+'MB':'mem N/A')+' · slides '+slides.length;}requestAnimationFrame(countFps);}
function b64(u){let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);}
function pptx(){const u=buildPptx(slides);
  if(iv){const p=prompt('儲存 PPTX',docName+'.pptx');if(p){iv('write_b64',{path:p,data:b64(u)});setDocName(p.split('/').pop().replace(/\.pptx$/i,''));}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u]));a.download=docName+'.pptx';a.click();}}
function pdf(){
  const h=slides.filter(s=>!s.hidden).map(s=>'<div class="page">'+slideHTML(s)+'</div>').join('');
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:100%';document.body.appendChild(f);
  f.srcdoc='<html><head><style>.page{page-break-after:always;height:100vh}.page .sl{height:100%;position:relative;padding:6vh 8vw}h1{font-size:32px}li{font-size:20px;margin:8px 0 8px 24px}</style></head><body>'+h+'</body></html>';
  f.onload=()=>{f.contentWindow.print();setTimeout(()=>f.remove(),1500);};}
function save(){const d=JSON.stringify({slides,docName});
  if(iv){const p=prompt('儲存 .inks',docName+'.inks');if(p){iv('write_text',{path:p,data:d});setDocName(p.split('/').pop().replace(/\.inks$/i,''));recent.unshift(docName);}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download=docName+'.inks';a.click();}}
function open(){if(!iv)return;const p=prompt('開啟 .inks');if(!p)return;
  iv('read_text',{path:p}).then(t=>{const d=JSON.parse(t);slides=d.slides;docName=d.docName||p.split('/').pop().replace(/\.inks$/i,'');cur=0;recent.unshift(docName);render();});}
const stage=$('#stage');
const bar=document.createElement('div');bar.id='stagebar';document.body.appendChild(bar);
const tp=document.createElement('div');tp.id='teleprompt';document.body.appendChild(tp);
const spot=document.createElement('div');spot.id='spot';document.body.appendChild(spot);
const spotCtl=document.createElement('div');spotCtl.id='spot-ctl';spotCtl.innerHTML='<label>半徑 <input type="range" id="spot-r" min="50" max="400" value="150"><span id="spot-rv">150</span></label><label>暗度 <input type="range" id="spot-d" min="40" max="95" value="88"><span id="spot-dv">88%</span></label>';document.body.appendChild(spotCtl);
const laser=document.createElement('div');laser.id='laser';document.body.appendChild(laser);
const cv=document.createElement('canvas');cv.id='pencanvas';document.body.appendChild(cv);
const ov=document.createElement('div');ov.id='overview';document.body.appendChild(ov);
const diag=document.createElement('div');diag.id='diag';document.body.appendChild(diag);
const ctx=cv.getContext('2d');
let pi=0,t0=0,timer=null,scrolling=false,paused=false,scrollSpeed=42,tpFont=40,tpLine=1.8,tpMargin=8,tpFocus=38,tpMirror=false,tpLight=false,tpFollow=true,tpFocusOn=true;
let pen=false,erase=false,laserOn=false,spotOn=false,spotR=150,spotD=88,drawing=false,rafOn=false,indep=null;
function sizeCanvas(){cv.width=innerWidth;cv.height=innerHeight;}
addEventListener('resize',sizeCanvas);sizeCanvas();
function visible(){return slides.map((s,i)=>i).filter(i=>!slides[i].hidden);}
function present(){pi=cur;stage.classList.add('on');bar.classList.add('on');
  bar.innerHTML='<button data-s="prev">← 上一張</button><button data-s="next">下一張 →</button><button data-s="pen">畫筆</button><button data-s="erase">擦除</button><button data-s="laser">雷射筆</button><button data-s="spot">聚光燈</button><button data-s="conf">彩帶</button><button data-s="tele">題詞視窗</button><button data-s="side">側欄提詞</button><button data-s="over">總覽</button><button data-s="fs">全螢幕</button><span class="sp"></span><span id="clock">00:00</span><button data-s="end">結束 (Esc)</button>';
  show();startClock();if(!rafOn){rafOn=true;requestAnimationFrame(loop);}
  cv.style.pointerEvents='none';}
function show(){const s=slides[pi];stage.innerHTML=slideHTML(s)+'<div class="pg">'+(pi+1)+'/'+slides.length+'</div>';seg=0;ctx.clearRect(0,0,cv.width,cv.height);renderTele();renderSidebar();}
function next(){const v=visible();const k=v.indexOf(pi);pi=v[Math.min(v.length-1,k+1)]??pi;show();}
function prev(){const v=visible();const k=v.indexOf(pi);pi=v[Math.max(0,k-1)]??pi;show();}
function renderTele(){
  const arr=segs(slides[pi]);
  tp.classList.toggle('light',tpLight);
  tp.innerHTML='<div class="tp-h"><b>題詞視窗</b><span>'+(pi+1)+'/'+slides.length+'</span><span>段落 '+(seg+1)+'/'+Math.max(arr.length,1)+'</span><span id="tpclock">00:00</span><button data-t="x">✕</button></div>'+
  '<div class="tp-body" id="tpbody" style="font-size:'+tpFont+'px;line-height:'+tpLine+';padding:24px '+tpMargin+'vw;'+(tpMirror?'transform:scaleX(-1);':'')+'">'+
   (tpFocusOn?'<div class="focusline" style="top:'+tpFocus+'%"></div>':'')+
   (arr.map((x,i)=>'<div class="seg'+(i===seg?' cur':'')+'" data-seg="'+i+'">'+esc(x)+'</div>').join('')||'<div class="seg">（無備忘稿）</div>')+'</div>'+
  '<div class="tp-next">下一張：'+(slides[pi+1]?esc(slides[pi+1].title):'（結束）')+' · 按住左 Ctrl 暫停</div>'+
  '<div class="tp-ctl"><button data-t="play" class="'+(scrolling?'on':'')+'">'+(scrolling?'⏸ 暫停':'▶ 開始滾動')+'</button>'+
  '速度<input type="range" data-t="speed" min="10" max="120" value="'+scrollSpeed+'">'+
  '字級<input type="range" data-t="font" min="20" max="72" value="'+tpFont+'">'+
  '行距<input type="range" data-t="line" min="1" max="3" step="0.1" value="'+tpLine+'">'+
  '邊距<input type="range" data-t="margin" min="2" max="20" value="'+tpMargin+'">'+
  '焦點<input type="range" data-t="focus" min="10" max="80" value="'+tpFocus+'">'+
  '<button data-t="focusline" class="'+(tpFocusOn?'on':'')+'">焦點線</button><button data-t="mirror" class="'+(tpMirror?'on':'')+'">鏡像</button><button data-t="light" class="'+(tpLight?'on':'')+'">淺色底</button><button data-t="follow" class="'+(tpFollow?'on':'')+'">跟隨投影片</button>'+
  '<button data-t="prevseg">← 上一段</button><button data-t="nextseg">下一段 →</button><button data-t="top">回到開頭</button><button data-t="reset">重設參數</button><button data-t="indep">開獨立視窗</button></div>';
  const body=$('#tpbody');const c=body.querySelector('.seg.cur');if(c&&tpFollow)c.scrollIntoView({block:'center'});
  if(indep&&!indep.closed)syncIndep();
}
tp.addEventListener('click',e=>{
  const s=e.target.closest('[data-seg]');if(s){seg=+s.dataset.seg;renderTele();return;}
  const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;
  if(t==='x')tp.classList.remove('on');
  if(t==='play')scrolling=!scrolling,renderTele();
  if(t==='focusline')tpFocusOn=!tpFocusOn,renderTele();
  if(t==='mirror')tpMirror=!tpMirror,renderTele();
  if(t==='light')tpLight=!tpLight,renderTele();
  if(t==='follow')tpFollow=!tpFollow,renderTele();
  if(t==='prevseg')seg=Math.max(0,seg-1),renderTele();
  if(t==='nextseg')seg=Math.min(segs(slides[pi]).length-1,seg+1),renderTele();
  if(t==='top'){seg=0;const b2=$('#tpbody');if(b2)b2.scrollTop=0;renderTele();}
  if(t==='reset'){scrollSpeed=42;tpFont=40;tpLine=1.8;tpMargin=8;tpFocus=38;tpMirror=false;tpLight=false;tpFollow=true;renderTele();}
  if(t==='indep')openIndep();
});
tp.addEventListener('input',e=>{const t=e.target.dataset.t;const v=+e.target.value;
  if(t==='speed')scrollSpeed=v;if(t==='font')tpFont=v;if(t==='line')tpLine=v;if(t==='margin')tpMargin=v;if(t==='focus')tpFocus=v;
  const body=$('#tpbody');if(body){body.style.fontSize=tpFont+'px';body.style.lineHeight=tpLine;body.style.padding='24px '+tpMargin+'vw';const fl=body.querySelector('.focusline');if(fl)fl.style.top=tpFocus+'%';}});
function openIndep(){indep=window.open('','inkslideTele','width=460,height=640');
  indep.document.write('<html><head><title>題詞</title><style>body{background:#150908;color:#f2e7e4;font:40px/1.8 "Noto Sans TC",sans-serif;padding:24px;margin:0}div{margin:14px 0;padding:10px;border-radius:8px}.cur{background:#e03131;color:#fff}</style></head><body id="b"></body></html>');
  indep.document.close();syncIndep();}
function syncIndep(){if(!indep||indep.closed)return;const arr=segs(slides[pi]);
  indep.document.getElementById('b').innerHTML=arr.map((x,i)=>'<div class="'+(i===seg?'cur':'')+'">'+esc(x)+'</div>').join('')||'<div>（無備忘稿）</div>';}
let lastTs=0;
function loop(ts){if(!stage.classList.contains('on')){rafOn=false;return;}
  const dt=(ts-lastTs)/1000;lastTs=ts;
  if(scrolling&&!paused&&tp.classList.contains('on')){const b=$('#tpbody');if(b)b.scrollTop+=scrollSpeed*dt;}
  requestAnimationFrame(loop);}
function startClock(){t0=Date.now();clearInterval(timer);timer=setInterval(()=>{const e=Math.floor((Date.now()-t0)/1000);const s=String(Math.floor(e/60)).padStart(2,'0')+':'+String(e%60).padStart(2,'0');const c=$('#clock');if(c)c.textContent=s;const tc=$('#tpclock');if(tc)tc.textContent=s;},1000);}
function confetti(){for(let i=0;i<70;i++){const d=document.createElement('div');d.className='confetti';d.style.left=Math.random()*100+'vw';d.style.top='-20px';d.style.background=['#e03131','#f5a623','#12a150','#3d5ef0','#d63384','#00b8d4'][i%6];document.body.appendChild(d);
  d.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(110vh) rotate('+(Math.random()*720-360)+'deg)'}],{duration:2000+Math.random()*2200,easing:'cubic-bezier(.2,.6,.4,1)'}).onfinish=()=>d.remove();}}
bar.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const a=b.dataset.s;
  if(a==='prev')prev();
  if(a==='next')next();
  if(a==='pen'){pen=!pen;erase=false;b.classList.toggle('on',pen);cv.style.pointerEvents=pen?'auto':'none';}
  if(a==='erase'){erase=!erase;pen=false;b.classList.toggle('on',erase);cv.style.pointerEvents=erase?'auto':'none';}
  if(a==='laser'){laserOn=!laserOn;laser.style.display=laserOn?'block':'none';b.classList.toggle('on',laserOn);}
  if(a==='spot'){spotOn=!spotOn;spot.classList.toggle('on',spotOn);spotCtl.classList.toggle('on',spotOn);b.classList.toggle('on',spotOn);}
  if(a==='conf')confetti();
  if(a==='tele'){tp.classList.toggle('on');renderTele();}
  if(a==='side'){sidebarOn=!sidebarOn;renderSidebar();}
  if(a==='over'){ov.classList.add('on');ov.innerHTML=slides.map((s,i)=>'<div class="ov" data-o="'+i+'"><span class="n">'+(i+1)+(s.hidden?'・隱':'')+'</span>'+slideHTML(s)+'</div>').join('');}
  if(a==='fs'){if(!document.fullscreenElement)document.documentElement.requestFullscreen();else document.exitFullscreen();}
  if(a==='end')closeStage();});
ov.addEventListener('click',e=>{const x=e.target.closest('[data-o]');if(x){pi=+x.dataset.o;ov.classList.remove('on');show();}});
spotCtl.addEventListener('input',e=>{if(e.target.id==='spot-r'){spotR=+e.target.value;$('#spot-rv').textContent=spotR;}if(e.target.id==='spot-d'){spotD=+e.target.value;$('#spot-dv').textContent=spotD+'%';}});
cv.addEventListener('pointerdown',e=>{if(!pen&&!erase)return;drawing=true;ctx.beginPath();ctx.moveTo(e.clientX,e.clientY);});
cv.addEventListener('pointermove',e=>{if(drawing){ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.strokeStyle=window.__penColor||'#ff2d2d';ctx.lineWidth=erase?26:3;ctx.lineCap='round';ctx.lineTo(e.clientX,e.clientY);ctx.stroke();}});
cv.addEventListener('pointerup',()=>drawing=false);
document.addEventListener('mousemove',e=>{if(laserOn){laser.style.left=(e.clientX-7)+'px';laser.style.top=(e.clientY-7)+'px';laser.style.background=window.__laserColor||'#ff2d2d';laser.style.boxShadow='0 0 14px '+(window.__laserColor||'#ff2d2d');}
  if(spotOn)spot.style.background='radial-gradient(circle '+spotR+'px at '+e.clientX+'px '+e.clientY+'px, transparent 0, rgba(0,0,0,'+(spotD/100)+') '+spotR+'px)';});
function closeStage(){stage.classList.remove('on');bar.classList.remove('on');tp.classList.remove('on');spot.classList.remove('on');spotCtl.classList.remove('on');laser.style.display='none';ov.classList.remove('on');cv.style.pointerEvents='none';clearInterval(timer);scrolling=false;pen=erase=laserOn=spotOn=false;if(document.fullscreenElement)document.exitFullscreen();}
document.addEventListener('keydown',e=>{
  if(!stage.classList.contains('on'))return;
  if(e.key==='Escape')closeStage();
  if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){e.preventDefault();next();}
  if(e.key==='ArrowLeft'){e.preventDefault();prev();}
  if(e.key==='ArrowDown'){seg=Math.min(segs(slides[pi]).length-1,seg+1);renderTele();}
  if(e.key==='ArrowUp'){seg=Math.max(0,seg-1);renderTele();}
  if(e.key==='Control')paused=true;});
document.addEventListener('keyup',e=>{if(e.key==='Control')paused=false;});
const STPL=[
 ['空白簡報','乾淨一页',()=>{slides=[{title:'',body:'',theme:1,img:null,shapes:[],notes:'',anim:'',hidden:false,fs:26}];cur=0;}],
 ['地理：台灣地形','山地/平原/盆地',()=>{slides=[{title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地',theme:0,img:null,shapes:[],notes:'開場：今天講台灣地形。\n\n重點：四大地形。',anim:'anim-fade',hidden:false,fs:26}];cur=0;}],
 ['自我介紹','姓名/興趣/目標',()=>{slides=[{title:'自我介紹',body:'姓名：\n興趣：\n目標：',theme:4,img:null,shapes:[],notes:'',anim:'anim-fly',hidden:false,fs:26},{title:'我的專長',body:'專長一\n專長二',theme:4,img:null,shapes:[],notes:'',anim:'',hidden:false,fs:26}];cur=0;}],
 ['會議簡報','議程/決議/待辦',()=>{slides=[{title:'會議簡報',body:'議程：\n決議：\n待辦：',theme:3,img:null,shapes:[],notes:'',anim:'',hidden:false,fs:26}];cur=0;}],
 ['週報','完成/下周',()=>{slides=[{title:'週報',body:'本週完成：\n下周計畫：',theme:2,img:null,shapes:[],notes:'',anim:'anim-zoom',hidden:false,fs:26}];cur=0;}],
 ['產品發表','亮點/規格/價格',()=>{slides=[{title:'產品發表',body:'亮點一\n亮點二\n亮點三',theme:5,img:null,shapes:[],notes:'',anim:'anim-zoom',hidden:false,fs:30},{title:'規格與價格',body:'規格：\n價格：',theme:5,img:null,shapes:[],notes:'',anim:'',hidden:false,fs:26}];cur=0;}]
];
const SL_PV=[{title:'',body:'',theme:1},{title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地',theme:0},{title:'自我介紹',body:'姓名：\n興趣：\n目標：',theme:4},{title:'會議簡報',body:'議程：\n決議：\n待辦：',theme:3},{title:'週報',body:'本週完成：\n下周計畫：',theme:2},{title:'產品發表',body:'亮點一\n亮點二\n亮點三',theme:5}];
const FAM_S=[['InkWord','文書','inkword','#3d5ef0','W'],['InkCalc','試算表','inkcalc','#12a150','▦'],['InkSlide','簡報','inkslide','#e03131','▧'],['InkCut','剪輯','inkcut','#8b5cf6','✂'],['Inkns2mouse','指標','Ink','#f5a623','➤']];
const home=document.createElement('div');home.id='home';document.body.appendChild(home);
function showHome(){
  const hr=new Date().getHours();const greet=hr<5?'夜深了':hr<12?'早安':hr<18?'午安':'晚安';
  home.innerHTML='<div class="side"><div class="logo"><span class="b">▧</span><div><b>InkSlide</b><div class="sub">阿羅簡報</div></div></div>'+
   '<div class="nav on" data-h="home">⌂ 首頁</div><div class="nav" data-h="tpl">▤ 範本</div><div class="nav" data-h="recent">🕘 最近</div><div class="nav" data-h="fam">◈ 家族</div><div class="nav" data-h="help">? 說明</div><span class="sp"></span><div class="bk">✓ 已自動備份</div></div>'+
   '<div class="main"><div class="hero"><div class="greet">'+greet+'，開始做簡報吧</div>'+
   '<div class="meta">'+new Date().toLocaleString('zh-TW')+' · linux-x86_64 · 題詞・聚光燈・畫筆・PPTX</div>'+
   '<div class="acts"><button class="enter" data-act="enter">進入編輯器 →</button><button class="blank" data-tpl="0">＋ 空白簡報</button></div></div>'+
   '<div class="body"><div class="chips"><span class="chip" data-a="add">＋ 投影片</span><span class="chip" data-a="present">▶ 放映</span><span class="chip" data-a="open">📂 開啟舊檔</span><span class="chip" data-a="pptx">⬇ 匯出PPTX</span><span class="chip" data-a="dark">◐ 深色</span></div>'+
   '<div class="feat"><div class="f"><b>題詞視窗</b><span>滾動/鏡像/焦點線/獨立視窗</span></div><div class="f"><b>聚光燈</b><span>半徑/暗度可調</span></div><div class="f"><b>畫筆・雷射</b><span>放映即時標註</span></div><div class="f"><b>PPTX/PDF</b><span>PowerPoint 可開</span></div></div>'+
   '<div class="sec">範本 · 點了就開新簡報</div><div class="tpl" id="htpl">'+STPL.map((t,i)=>'<div class="t" data-t="'+i+'"><div class="pv">'+slideHTML(SL_PV[i])+'</div><div class="nm">'+t[0]+'</div><div class="ds">'+t[1]+'</div></div>').join('')+'</div>'+
   '<div class="cols"><div><div class="sec">最近檔案</div><div class="recent" id="hrecent"></div></div>'+
   '<div><div class="sec">Ink 家族</div><div class="fam">'+FAM_S.map(([n,d,r,c,icn])=>'<div class="card" data-fam="https://github.com/ericlolo87/'+r+'"><span class="fi" style="background:'+c+'">'+icn+'</span><div><b>'+n+'</b><span>'+d+'</span></div></div>').join('')+'</div></div></div>'+
   '<div id="hsub"></div></div></div>';
  $('#hrecent').innerHTML=recent.length?recent.slice(0,6).map(x=>'<div class="r"><span class="ri">▧</span>'+esc(x)+'</div>').join(''):'<div class="dim">本次尚無紀錄。開啟或從範本建立會列在這。</div>';
  home.style.display='flex';
}
home.addEventListener('click',e=>{
  const fam=e.target.closest('[data-fam]');if(fam){if(iv)iv('open_url',{url:fam.dataset.fam});return;}
  if(e.target.closest('[data-act="enter"]')){home.style.display='none';return;}
  if(e.target.closest('[data-tpl]')){STPL[0][2]();render();home.style.display='none';return;}
  const t=e.target.closest('#home .tpl .t');if(t){STPL[+t.dataset.t][2]();recent.unshift(STPL[+t.dataset.t][0]);render();home.style.display='none';return;}
  const nav=e.target.closest('#home .side .nav');if(nav){home.querySelectorAll('.nav').forEach(x=>x.classList.toggle('on',x===nav));const k=nav.dataset.h;
    if(k==='tpl')$('#htpl').scrollIntoView({behavior:'smooth'});
    if(k==='recent')$('#hrecent').scrollIntoView({behavior:'smooth'});
    if(k==='fam')home.querySelector('.fam').scrollIntoView({behavior:'smooth'});
    if(k==='help')$('#hsub').innerHTML='<div class="sec">說明</div><div class="dim">放映：方向鍵翻頁・Esc 離開・題詞視窗可滾動/鏡像/焦點線/獨立視窗・聚光燈/雷射筆/畫筆/彩帶/總覽・按住左 Ctrl 暫停・隱藏投影片放映時跳過。</div>';
    if(k==='home')$('#hsub').innerHTML='';return;}
  const a=e.target.closest('#home [data-a]');if(a){const b=tb.querySelector('[data-a="'+a.dataset.a+'"]');if(b)b.click();if(a.dataset.a!=='dark')home.style.display='none';}
});
const bar2=document.createElement('div');bar2.id='titlebar';
bar2.innerHTML='<span class="tlogo"><svg width="16" height="16" viewBox="0 0 16 16"><rect x="1" y="1" width="14" height="14" rx="2" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M1 6h14M6 1v14" stroke="#fff" stroke-width="1.2"/></svg></span><span class="tname">InkSlide</span><span class="tver" id="tver"></span><span class="tdoc" id="tdoc">簡報1</span><span class="tsp"></span><button id="hb">⌂ 首頁</button><button data-q="save">儲存</button><button data-q="present" class="hot">放映</button>';
document.body.insertBefore(bar2,document.body.firstChild);
$('#hb').addEventListener('click',showHome);
$('#tdoc').addEventListener('click',()=>{const n=prompt('簡報名稱',docName);if(n)setDocName(n);});
bar2.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const t=tb.querySelector('[data-a="'+b.dataset.q+'"]');if(t)t.click();});
if(iv)iv('app_version',{}).then(v=>{$('#tver').textContent='v'+v;});
const sb=document.createElement('div');sb.id='statusbar';
sb.innerHTML='<span id="scount"></span><span class="sp"></span><span class="z"><button data-z="out">−</button><input type="range" id="szoom" min="50" max="160" value="100"><button data-z="in">＋</button><span id="szv">100%</span></span><span>原生 · linux-x86_64</span>';
document.body.appendChild(sb);
sb.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const r=$('#szoom');r.value=Math.min(160,Math.max(50,+r.value+(b.dataset.z==='in'?10:-10)));r.dispatchEvent(new Event('input'));});
$('#szoom').addEventListener('input',e=>{$('#preview').style.zoom=(+e.target.value/100);$('#szv').textContent=e.target.value+'%';$('#d-zoom').value=e.target.value;$('#d-zv').textContent=e.target.value;});
const km=document.createElement('div');km.id='kbdmodal';km.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:360px;max-height:70vh;overflow:auto;background:var(--sf);border:1px solid var(--ln);border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.3);padding:14px;z-index:70;display:none';
km.innerHTML='<b>快捷鍵</b>'+[['←/→','翻頁'],['↑/↓','提詞段落'],['Esc','結束放映'],['左 Ctrl','暫停滾動'],['Space','下一張']].map(([k,d])=>'<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed var(--ln)"><span>'+d+'</span><kbd style="background:var(--bg);border:1px solid var(--ln);border-radius:5px;padding:1px 7px">'+k+'</kbd></div>').join('');
document.body.appendChild(km);
$('#kbd').addEventListener('click',()=>km.style.display=km.style.display==='none'?'block':'none');
document.addEventListener('click',e=>{if(!e.target.closest('#kbdmodal')&&!e.target.closest('#kbd'))km.style.display='none';},true);
render();
showHome();
(function(){
  const pv=$('#preview');let dsi=null,dox=0,doy=0;
  pv.addEventListener('pointerdown',e=>{
    const sh=e.target.closest('.shape');if(!sh)return;
    dsi=+sh.dataset.sh;const r=pv.getBoundingClientRect();
    dox=e.clientX-r.left-(slides[cur].shapes[dsi].x/100*r.width);
    doy=e.clientY-r.top-(slides[cur].shapes[dsi].y/100*r.height);
    sh.setPointerCapture(e.pointerId);e.preventDefault();
  });
  pv.addEventListener('pointermove',e=>{
    if(dsi==null)return;const r=pv.getBoundingClientRect();
    let x=(e.clientX-r.left-dox)/r.width*100,y=(e.clientY-r.top-doy)/r.height*100;
    if(snapOn){x=Math.round(x/5)*5;y=Math.round(y/5)*5;}
    x=Math.max(0,Math.min(95,x));y=Math.max(0,Math.min(92,y));
    const sh=pv.querySelector('.shape[data-sh="'+dsi+'"]');
    if(sh){sh.style.left=x+'%';sh.style.top=y+'%';}
    slides[cur].shapes[dsi].x=x;slides[cur].shapes[dsi].y=y;
  });
  pv.addEventListener('pointerup',()=>{if(dsi!=null){dsi=null;render();}});
})();
function fitZoom(){
  const pv=$('#preview');pv.style.zoom=1;
  const ed=$('#edit');const pr=pv.getBoundingClientRect(),er=ed.getBoundingClientRect();
  const z=Math.min((er.width-26)/pr.width,(er.height-210)/pr.height,1.6);
  const zz=Math.max(.5,Math.round(z*100)/100);
  pv.style.zoom=zz;$('#d-zoom').value=Math.round(zz*100);$('#d-zv').textContent=Math.round(zz*100);
  $('#szoom').value=Math.round(zz*100);$('#szv').textContent=Math.round(zz*100)+'%';
}
function exportPluginNow(){
  const u=exportPlugin(slides,docName);
  if(iv){const p=prompt('儲存外掛 ZIP',docName+'.zip');if(p)iv('write_b64',{path:p,data:b64(u)});}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u]));a.download=docName+'.zip';a.click();}
}
function loadPluginNow(){
  const i=document.createElement('input');i.type='file';i.accept='.zip';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;
    try{const d=await importPlugin(await f.arrayBuffer());slides=d.slides;docName=d.name||docName;cur=0;recent.unshift(docName);render();}
    catch(e){alert('載入外掛失敗：'+e.message);}};
  i.click();
}
(function(){
  const gFile=[...tb.querySelectorAll('.grp')].find(g=>g.querySelector('.gcap').textContent==='檔案');
  const mk=(a,l)=>{const b=document.createElement('button');b.dataset.a=a;b.innerHTML=ic(a)+'<span>'+l+'</span>';gFile.querySelector('.grow').appendChild(b);};
  mk('plugin','外掛ZIP');mk('loadplugin','載入外掛');
  const fitB=document.createElement('button');fitB.id='d-fit';fitB.textContent='最適';$('#dock .btns').insertBefore(fitB,$('#dock .btns').firstChild);
  fitB.onclick=fitZoom;
  const szFit=document.createElement('button');szFit.dataset.z='fit';szFit.textContent='最適';$('#statusbar .z').insertBefore(szFit,$('#statusbar .z').firstChild);
  tb.addEventListener('click',e=>{
    const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='plugin')exportPluginNow();
    if(b.dataset.a==='loadplugin')loadPluginNow();
  });
  $('#statusbar').addEventListener('click',e=>{if(e.target.closest('[data-z="fit"]'))fitZoom();});
})();
(function(){
  const b=document.createElement('div');b.id='boot';
  b.innerHTML='<div class="card"><div class="logo">▧</div><h1>InkSlide</h1><div class="sub">啟動中・自檢中</div><div class="bar"><i id="bootbar"></i></div><div class="checks" id="bootchecks"></div></div>';
  document.body.appendChild(b);
  const checks=[
    ['主題引擎',()=>THEMES.length>=6],
    ['PPTX 匯出模組',()=>typeof buildPptx==='function'],
    ['外掛 ZIP 發行',()=>typeof exportPlugin==='function'],
    ['畫筆 / 聚光燈 canvas',()=>!!ctx],
    ['本機儲存',()=>{try{localStorage.setItem('__t','1');localStorage.removeItem('__t');return true;}catch(e){return false;}}],
    ['題詞 / 獨立視窗',()=>typeof openIndep==='function']
  ];
  const list=$('#bootchecks');let i=0;
  list.innerHTML=checks.map(c=>'<div data-i="'+checks.indexOf(c)+'">… '+c[0]+'</div>').join('');
  function step(){
    if(i>=checks.length){$('#bootbar').style.width='100%';
      setTimeout(()=>{b.style.opacity='0';setTimeout(()=>b.remove(),520);},350);return;}
    const row=list.children[i];row.className='run';row.textContent='▶ '+checks[i][0];
    setTimeout(()=>{const ok=checks[i][1]();row.className=ok?'ok':'run';row.textContent=(ok?'✓ ':'✗ ')+checks[i][0];
      $('#bootbar').style.width=Math.round((i+1)/checks.length*100)+'%';i++;step();},140);
  }
  step();
})();
window.__showNum=false;window.__penColor='#ff2d2d';window.__laserColor='#ff2d2d';
let shist=[],shidx=-1,autoTimer=null,autoSec=5,jumpBuf='';
function commit(){shist=shist.slice(0,shidx+1);shist.push(JSON.stringify({slides,cur}));if(shist.length>60)shist.shift();shidx=shist.length-1;}
function suno(){if(shidx>0){shidx--;const d=JSON.parse(shist[shidx]);slides=d.slides;cur=d.cur;render();}}
function sredo(){if(shidx<shist.length-1){shidx++;const d=JSON.parse(shist[shidx]);slides=d.slides;cur=d.cur;render();}}
tb.addEventListener('click',e=>{if(e.target.closest('[data-a]'))commit();},true);
['#title','#body','#notes'].forEach(sel=>$(sel).addEventListener('change',commit));
(function(){
  const gSlide=[...tb.querySelectorAll('.grp')].find(g=>g.querySelector('.gcap').textContent==='投影片');
  const mk=(a,l)=>{const b=document.createElement('button');b.dataset.a=a;b.innerHTML=ic(a)+'<span>'+l+'</span>';gSlide.querySelector('.grow').appendChild(b);};
  mk('dup','複製');mk('undo','復原');mk('redo','重做');
  const gDes=[...tb.querySelectorAll('.grp')].find(g=>g.querySelector('.gcap').textContent==='檢視');
  const mk2=(a,l)=>{const b=document.createElement('button');b.dataset.a=a;b.innerHTML=ic(a)+'<span>'+l+'</span>';gDes.querySelector('.grow').appendChild(b);};
  mk2('applyall','套用全部');mk2('num','頁碼');
  const dock=$('#dock');
  const extra=document.createElement('div');
  extra.innerHTML='<h4>背景</h4><div class="row"><input type="color" id="d-bg" value="#ffffff"><label>依主題</label><input type="checkbox" id="d-bgauto" checked></div>'+
   '<div class="row"><button id="d-bgimg" style="border:1px solid var(--ln);border-radius:6px;padding:3px 8px;background:var(--sf)">背景圖</button><button id="d-bgclr" style="border:1px solid var(--ln);border-radius:6px;padding:3px 8px;background:var(--sf)">清除</button></div>'+
   '<h4>頁尾</h4><div class="row"><input type="text" id="d-footer" placeholder="頁尾文字" style="flex:1;border:1px solid var(--ln);border-radius:6px;padding:3px 6px"></div>'+
   '<h4>畫筆／雷射顏色</h4><div class="row"><input type="color" id="d-pen" value="#ff2d2d"><input type="color" id="d-laser" value="#ff2d2d"></div>'+
   '<h4>自動播放 <span id="d-autov">5</span>s</h4><div class="row"><input type="range" id="d-auto" min="2" max="20" value="5"></div>';
  dock.appendChild(extra);
  $('#d-bg').oninput=e=>{if(!$('#d-bgauto').checked){commit();slides[cur].bg=e.target.value;render();}};
  $('#d-bgauto').onchange=e=>{if(e.target.checked){commit();delete slides[cur].bg;render();}};
  $('#d-bgimg').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{commit();slides[cur].bgimg=r.result;render();};r.readAsDataURL(f);};i.click();};
  $('#d-bgclr').onclick=()=>{commit();delete slides[cur].bgimg;delete slides[cur].bg;$('#d-bgauto').checked=true;render();};
  $('#d-footer').oninput=e=>{slides[cur].footer=e.target.value;render();};
  $('#d-pen').oninput=e=>{window.__penColor=e.target.value;};
  $('#d-laser').oninput=e=>{window.__laserColor=e.target.value;};
  $('#d-auto').oninput=e=>{autoSec=+e.target.value;$('#d-autov').textContent=autoSec;if(autoTimer){clearInterval(autoTimer);autoTimer=setInterval(next,autoSec*1000);}};
  const _sync=syncDock;syncDock=function(){_sync();$('#d-bgauto').checked=!slides[cur].bg;if(slides[cur].bg)$('#d-bg').value=slides[cur].bg;$('#d-footer').value=slides[cur].footer||'';};
})();
tb.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='dup'){const c=JSON.parse(JSON.stringify(slides[cur]));slides.splice(cur+1,0,c);cur++;render();}
  if(a==='undo')suno();
  if(a==='redo')sredo();
  if(a==='applyall'){const t=slides[cur].theme,f=slides[cur].ff;slides.forEach(s=>{s.theme=t;if(f)s.ff=f;});render();}
  if(a==='num'){window.__showNum=!window.__showNum;b.classList.toggle('on',window.__showNum);render();}
});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!stage.classList.contains('on')){
    if(e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?sredo():suno();}
    if(e.key.toLowerCase()==='y'){e.preventDefault();sredo();}
  }
});
const blackout=document.createElement('div');blackout.id='blackout';blackout.style.cssText='position:fixed;inset:0;background:#000;z-index:56;display:none';document.body.appendChild(blackout);
const _present=present;
present=function(){_present();
  const bar=$('#stagebar');
  const auto=document.createElement('button');auto.dataset.s='auto';auto.textContent='自動播放';bar.insertBefore(auto,bar.querySelector('#clock'));
  auto.onclick=()=>{if(autoTimer){clearInterval(autoTimer);autoTimer=null;auto.classList.remove('on');auto.textContent='自動播放';}else{autoTimer=setInterval(next,autoSec*1000);auto.classList.add('on');auto.textContent='⏸ 停止';}};
};
document.addEventListener('keydown',e=>{
  if(!stage.classList.contains('on'))return;
  if(e.key==='b'||e.key==='B'){blackout.style.display=blackout.style.display==='none'?'block':'none';blackout.style.background='#000';}
  if(e.key==='w'||e.key==='W'){blackout.style.display=blackout.style.display==='none'?'block':'none';blackout.style.background='#fff';}
  if(/^[0-9]$/.test(e.key)){jumpBuf+=e.key;}
  if(e.key==='Enter'&&jumpBuf){e.preventDefault();e.stopImmediatePropagation();const n=parseInt(jumpBuf,10)-1;jumpBuf='';if(n>=0&&n<slides.length){pi=n;show();}}
  if(e.key==='Escape'){blackout.style.display='none';jumpBuf='';}
},true);
const _close=closeStage;closeStage=function(){_close();if(autoTimer){clearInterval(autoTimer);autoTimer=null;}blackout.style.display='none';};
function exportHTML(){
  const data=JSON.stringify(slides);
  const html='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>'+esc(docName)+'</title><style>body{margin:0;background:#000;color:#fff;font:16px/1.5 "Noto Sans TC",sans-serif}.sl{position:relative;width:100vw;height:100vh;padding:6vh 8vw;box-sizing:border-box;overflow:hidden}h1{font-size:5vh}li{font-size:3vh;margin:1.5vh 0 1.5vh 3vw}.pg{position:fixed;bottom:2vh;right:3vw;color:#aaa}.shape{position:absolute;display:flex;align-items:center;justify-content:center;color:#fff}img{position:absolute;right:4%;bottom:6%;max-width:40%;max-height:50%}</style></head><body><div id="st"></div><div class="pg" id="pg"></div><script>var S='+data+';var i=0;function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}function th(s){var T=[["#0b3d24","#fff","#12a150"],["#fff","#241a18","#e03131"],["#101418","#e8ecf4","#3ddc84"],["#241a05","#fff","#f5a623"],["#0e1a3a","#eaf0ff","#3d5ef0"],["#3a0b0b","#fff","#e03131"],["#2a0a1e","#ffe6f4","#d63384"],["#062a2e","#e0fbff","#00b8d4"]];return T[s.theme||0];}function show(){var s=S[i];var t=th(s);var h="<div class=sl style=\\"background:"+(s.bg||t[0])+";color:"+(s.tc||t[1])+";\\"><h1 style=\\"color:"+(s.ac||t[2])+";font-size:"+(s.fs||26)+"px\\">"+esc(s.title)+"</h1><ul>"+String(s.body||"").split("\\n").filter(Boolean).map(function(l){return "<li>"+esc(l)+"</li>";}).join("")+"</ul>"+(s.shapes||[]).map(function(sh){return "<div class=shape style=\\"left:"+sh.x+"%;top:"+sh.y+"%;width:"+sh.w+"%;height:"+sh.h+"%;background:"+sh.color+";"+(sh.type==="ellipse"?"border-radius:50%;":"")+"\\">"+esc(sh.text||"")+"</div>";}).join("")+(s.img?"<img src=\\""+s.img+"\\">":"")+"</div>";document.getElementById("st").innerHTML=h;document.getElementById("pg").textContent=(i+1)+"/"+S.length;}document.addEventListener("keydown",function(e){if(e.key==="ArrowRight"||e.key===" "){i=Math.min(S.length-1,i+1);show();}if(e.key==="ArrowLeft"){i=Math.max(0,i-1);show();}});show();<\/script></body></html>';
  if(iv){const p=prompt('儲存 HTML',docName+'.html');if(p)iv('write_text',{path:p,data:html});}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html]));a.download=docName+'.html';a.click();}
}
(function(){
  const gFile=[...tb.querySelectorAll('.grp')].find(g=>g.querySelector('.gcap').textContent==='檔案');
  const b=document.createElement('button');b.dataset.a='html';b.innerHTML=ic('pdf')+'<span>HTML</span>';gFile.querySelector('.grow').appendChild(b);
  tb.addEventListener('click',e=>{if(e.target.closest('[data-a="html"]'))exportHTML();});
})();
setInterval(()=>{try{localStorage.setItem('inkslide-auto',JSON.stringify({slides,docName}));}catch(e){}},20000);
if(localStorage.getItem('inkslide-auto')&&confirm('偵測到自動儲存，要復原嗎？')){try{const d=JSON.parse(localStorage.getItem('inkslide-auto'));slides=d.slides;docName=d.docName||docName;cur=0;}catch(e){}}
commit();render();
THEMES.push(['翡翠漸層','linear-gradient(135deg,#0b3d24,#12a150)','#ffffff','#f5a623'],
 ['暮紅漸層','linear-gradient(135deg,#3a0b0b,#e03131)','#ffffff','#ffd166'],
 ['深夜藍漸層','linear-gradient(135deg,#0e1a3a,#3d5ef0)','#eaf0ff','#00e5ff'],
 ['極光漸層','linear-gradient(135deg,#062a2e,#8b5cf6)','#f0eaff','#3ddc84']);
const LAYOUTS=[['title-content','標題+內容'],['title','標題置中'],['section','章節頁'],['two-col','雙欄'],['blank','空白']];
const TRANS=[['','預設淡入'],['tr-fade','淡入'],['tr-slide','滑入'],['tr-push','推入'],['tr-zoom','縮放'],['tr-flip','翻轉']];
slideHTML=function(s){
  const[bg,fg,ac]=th(s);const acc=s.ac||ac,tc=s.tc||fg;
  const lay=s.layout||'title-content';
  const fs=(s.fs||44)/12.8;
  const bgImg=s.bgimg?'background-image:url('+s.bgimg+');background-size:cover;background-position:center;':'';
  const shapes=(s.shapes||[]).map((sh,si)=>'<div class="shape" data-sh="'+si+'" style="cursor:move;position:absolute;left:'+sh.x+'%;top:'+sh.y+'%;width:'+sh.w+'%;height:'+sh.h+'%;background:'+sh.color+';'+(sh.type==='ellipse'?'border-radius:50%;':'')+'display:flex;align-items:center;justify-content:center;color:#fff">'+esc(sh.text||'')+'</div>').join('');
  const img=s.img?'<img src="'+s.img+'" style="position:absolute;right:4%;bottom:6%;max-width:40%;max-height:52%;border-radius:.8cqw">':'';
  const idx=slides.indexOf(s);
  const num=window.__showNum&&idx>=0?'<div class="cnum">'+(idx+1)+' / '+slides.length+'</div>':'';
  const foot=s.footer?'<div class="cfoot">'+esc(s.footer)+'</div>':'';
  const lines=String(s.body||'').split('\n').filter(Boolean);
  const ul=ls=>'<ul>'+ls.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>';
  const h1=(sz)=>'<h1 style="color:'+acc+';font-size:'+sz+'cqw">'+esc(s.title)+'</h1>';
  const bar='<div class="tbar" style="background:'+acc+'"></div>';
  let inner='';
  if(lay==='title')inner='<div class="lay-title">'+h1(fs*1.5)+bar+'<div class="sub">'+esc(lines.join('　・　'))+'</div></div>';
  else if(lay==='section')inner='<div class="lay-sec"><div class="secno">'+String(idx+1).padStart(2,'0')+'</div>'+h1(fs*1.3)+bar+'</div>';
  else if(lay==='two-col'){const h=Math.ceil(lines.length/2);inner=h1(fs)+bar+'<div class="cols2"><div>'+ul(lines.slice(0,h))+'</div><div>'+ul(lines.slice(h))+'</div></div>';}
  else if(lay==='blank')inner='';
  else inner=h1(fs)+bar+'<div class="content">'+ul(lines)+'</div>';
  return '<div class="canvas" style="background:'+(s.bg||bg)+';'+bgImg+'color:'+tc+';font-family:'+(s.ff||'inherit')+';--acc:'+acc+'">'+inner+shapes+img+num+foot+'</div>';
};
function fitText(root){
  const c=root&&root.querySelector('.canvas');if(!c)return;
  c.style.setProperty('--bs',1);
  const box=c.querySelector('.content')||c.querySelector('.cols2');if(!box)return;
  let bs=1,n=0;
  while(box.scrollHeight>box.clientHeight+2&&n<7){bs*=.92;c.style.setProperty('--bs',bs.toFixed(3));n++;}
}
const _renderW=render;
render=function(){_renderW();requestAnimationFrame(()=>fitText($('#preview')));};
pdf=function(){
  const h=slides.filter(s=>!s.hidden).map(s=>'<div class="page">'+slideHTML(s)+'</div>').join('');
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:100%';document.body.appendChild(f);
  f.srcdoc='<html><head><style>.page{width:100vw;height:100vh;position:relative;container-type:size;page-break-after:always;overflow:hidden}'+
  '.canvas{position:absolute;inset:0;overflow:hidden;padding:5cqw 6.25cqw;display:flex;flex-direction:column;font-family:"Noto Sans TC",sans-serif}'+
  '.canvas h1{font-weight:800;line-height:1.2;margin:0}.tbar{width:8cqw;height:.55cqw;margin:1.4cqw 0 2.2cqw}.content{flex:1}'+
  '.canvas ul{margin:0;padding-left:2.8cqw}.canvas li{margin:1.2cqw 0;line-height:1.55;font-size:2.1875cqw}'+
  '.cols2{display:grid;grid-template-columns:1fr 1fr;gap:3.5cqw;flex:1}.lay-title{margin:auto;text-align:center}.lay-title .sub{font-size:2cqw;margin-top:2.4cqw}.lay-title .tbar{margin:2cqw auto}.lay-sec{margin:auto 0}.secno{font-size:9cqw;font-weight:900;opacity:.22}'+
  '.cnum{position:absolute;right:2.6cqw;bottom:2cqw;font-size:1.25cqw;opacity:.55}.cfoot{position:absolute;left:2.6cqw;bottom:2cqw;font-size:1.25cqw;opacity:.55}.shape{position:absolute;display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.5cqw}'+
  '</style></head><body style="margin:0">'+h+'</body></html>';
  f.onload=()=>{f.contentWindow.print();setTimeout(()=>f.remove(),1500);};
};
(function(){
  const dock=$('#dock');
  const layRow=document.createElement('div');
  layRow.innerHTML='<h4>版面</h4><div class="row"><select id="d-layout">'+LAYOUTS.map(l=>'<option value="'+l[0]+'">'+l[1]+'</option>').join('')+'</select></div>'+
   '<h4>轉場</h4><div class="row"><select id="d-trans">'+TRANS.map(t=>'<option value="'+t[0]+'">'+t[1]+'</option>').join('')+'</select></div>';
  dock.insertBefore(layRow,dock.children[2]||null);
  $('#d-theme').innerHTML=THEMES.map((t,i)=>'<option value="'+i+'">'+t[0]+'</option>').join('');
  $('#d-layout').onchange=e=>{commit();slides[cur].layout=e.target.value;render();};
  $('#d-trans').onchange=e=>{commit();slides[cur].trans=e.target.value;render();};
  const _sd=syncDock;syncDock=function(){_sd();$('#d-layout').value=slides[cur].layout||'title-content';$('#d-trans').value=slides[cur].trans||'';};
})();
const progbar=document.createElement('div');progbar.id='progbar';document.body.appendChild(progbar);
const endcard=document.createElement('div');endcard.id='endcard';document.body.appendChild(endcard);
function showEnd(){
  const e=Math.floor((Date.now()-t0)/1000);
  endcard.innerHTML='<div><h1>簡報結束</h1><div class="st">共 '+slides.length+' 張・費時 '+String(Math.floor(e/60)).padStart(2,'0')+':'+String(e%60).padStart(2,'0')+'</div>'+
   '<button class="hot" data-e="replay">↺ 重新播放</button><button data-e="exit">離開 (Esc)</button></div>';
  endcard.classList.add('on');
}
endcard.addEventListener('click',e=>{
  const b=e.target.closest('[data-e]');if(!b)return;
  if(b.dataset.e==='replay'){endcard.classList.remove('on');pi=visible()[0]??0;show();}
  else{endcard.classList.remove('on');closeStage();}
});
show=function(){
  const s=slides[pi];
  const tr=s.trans||({'anim-fade':'tr-fade','anim-fly':'tr-slide','anim-zoom':'tr-zoom'}[s.anim])||'tr-fade';
  stage.innerHTML=slideHTML(s)+'<div class="pg">'+(pi+1)+'/'+slides.length+'</div>';
  const c=stage.querySelector('.canvas');if(c)c.classList.add(tr);
  seg=0;ctx.clearRect(0,0,cv.width,cv.height);renderTele();renderSidebar();
  progbar.classList.add('on');progbar.style.width=((pi+1)/slides.length*100)+'%';
  let nn=$('#nextname');
  if(!nn){nn=document.createElement('span');nn.id='nextname';const bar=$('#stagebar');bar.insertBefore(nn,bar.querySelector('#clock'));}
  const v=visible(),k=v.indexOf(pi);
  nn.textContent=k<v.length-1?'下一張：'+(slides[v[k+1]].title||'（未命名）'):'下一張：結束';
  requestAnimationFrame(()=>fitText(stage));
};
const _nextW=next,_prevW=prev;
next=function(){const v=visible(),k=v.indexOf(pi);
  if(k>=v.length-1){showEnd();return;}
  endcard.classList.remove('on');_nextW();};
prev=function(){endcard.classList.remove('on');_prevW();};
const _closeW=closeStage;
closeStage=function(){_closeW();progbar.classList.remove('on');endcard.classList.remove('on');};
stage.addEventListener('click',e=>{
  if(blackout.style.display==='block'){blackout.style.display='none';return;}
  if(e.target.closest('.shape'))return;
  next();
});
stage.addEventListener('contextmenu',e=>{e.preventDefault();prev();});
let wheelT=0;
stage.addEventListener('wheel',e=>{
  const now=Date.now();if(now-wheelT<450)return;wheelT=now;
  e.deltaY>0?next():prev();
},{passive:true});
blackout.addEventListener('click',()=>blackout.style.display='none');
document.addEventListener('keydown',e=>{
  if(e.key==='F5'&&!stage.classList.contains('on')){
    e.preventDefault();
    present();
    if(!e.shiftKey){pi=visible()[0]??0;show();}
  }
  if(e.key==='Escape'&&endcard.classList.contains('on')){endcard.classList.remove('on');}
},true);
addEventListener('resize',()=>{if(stage.classList.contains('on'))fitText(stage);fitText($('#preview'));});
const kmx=$('#kbdmodal');
if(kmx)kmx.innerHTML+='<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed var(--ln)"><span>從頭放映</span><kbd style="background:var(--bg);border:1px solid var(--ln);border-radius:5px;padding:1px 7px">F5</kbd></div>'+
 '<div style="display:flex;justify-content:space-between;padding:5px 0"><span>點擊/滾輪下一張・右鍵上一張</span><kbd style="background:var(--bg);border:1px solid var(--ln);border-radius:5px;padding:1px 7px">滑鼠</kbd></div>';
render();
const DW=1280,DH=720;let pvZoom=1;
slideHTML=function(s){
  const[bg,fg,ac]=th(s);const acc=s.ac||ac,tc=s.tc||fg;
  const lay=s.layout||'title-content';
  const fs=(s.fs||26)*2.2;
  const bgImg=s.bgimg?'background-image:url('+s.bgimg+');background-size:cover;background-position:center;':'';
  const shapes=(s.shapes||[]).map((sh,si)=>'<div class="shape" data-sh="'+si+'" style="cursor:move;position:absolute;left:'+sh.x+'%;top:'+sh.y+'%;width:'+sh.w+'%;height:'+sh.h+'%;background:'+sh.color+';'+(sh.type==='ellipse'?'border-radius:50%;':'')+'display:flex;align-items:center;justify-content:center;color:#fff">'+esc(sh.text||'')+'</div>').join('');
  const img=s.img?'<img src="'+s.img+'" style="position:absolute;right:50px;bottom:70px;max-width:500px;max-height:370px;border-radius:10px">':'';
  const idx=slides.indexOf(s);
  const num=window.__showNum&&idx>=0?'<div class="cnum">'+(idx+1)+' / '+slides.length+'</div>':'';
  const foot=s.footer?'<div class="cfoot">'+esc(s.footer)+'</div>':'';
  const lines=String(s.body||'').split('\n').filter(Boolean);
  const ul=ls=>'<ul>'+ls.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>';
  const h1=sz=>'<h1 style="color:'+acc+';font-size:'+sz+'px">'+esc(s.title)+'</h1>';
  const bar='<div class="tbar" style="background:'+acc+'"></div>';
  let inner='';
  if(lay==='title')inner='<div class="lay-title">'+h1(fs*1.5)+bar+'<div class="sub">'+esc(lines.join('　・　'))+'</div></div>';
  else if(lay==='section')inner='<div class="lay-sec"><div class="secno">'+String(idx+1).padStart(2,'0')+'</div>'+h1(fs*1.3)+bar+'</div>';
  else if(lay==='two-col'){const h=Math.ceil(lines.length/2);inner=h1(fs)+bar+'<div class="cols2"><div>'+ul(lines.slice(0,h))+'</div><div>'+ul(lines.slice(h))+'</div></div>';}
  else if(lay==='blank')inner='';
  else inner=h1(fs)+bar+'<div class="content">'+ul(lines)+'</div>';
  return '<div class="canvas" style="background:'+(s.bg||bg)+';'+bgImg+'color:'+tc+';font-family:'+(s.ff||'inherit')+';--acc:'+acc+'">'+inner+shapes+img+num+foot+'</div>';
};
function scaleFit(host){
  const box=host.querySelector('.fitbox');if(!box)return;
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  const sc=Math.min(w/DW,h/DH)*(host.id==='preview'?pvZoom:1);
  box.style.transform='scale('+sc+')';
  box.style.left=Math.max(0,(w-DW*sc)/2)+'px';
  box.style.top=Math.max(0,(h-DH*sc)/2)+'px';
}
function mountSlide(host,s,extra){host.innerHTML='<div class="fitbox">'+slideHTML(s)+'</div>'+(extra||'');scaleFit(host);}
fitText=function(root){
  const c=root&&root.querySelector('.canvas');if(!c)return;
  c.style.setProperty('--bs',1);
  const box=c.querySelector('.content')||c.querySelector('.cols2');if(!box)return;
  let bs=1,n=0;
  while(box.scrollHeight>box.clientHeight+2&&n<7){bs*=.92;c.style.setProperty('--bs',bs.toFixed(3));n++;}
};
const _renderV3=render;
render=function(){
  _renderV3();
  document.querySelectorAll('#thumbs .mini').forEach((m,i)=>{if(slides[i])mountSlide(m,slides[i]);});
  mountSlide($('#preview'),slides[cur]);
  if(!stage.classList.contains('on')){document.body.classList.remove('presenting');clearInterval(timer);}
  requestAnimationFrame(()=>fitText($('#preview')));
};
show=function(){
  const s=slides[pi];
  const tr=s.trans||({'anim-fade':'tr-fade','anim-fly':'tr-slide','anim-zoom':'tr-zoom'}[s.anim])||'tr-fade';
  mountSlide(stage,s,'<div class="pg">'+(pi+1)+'/'+slides.length+'</div>');
  const c=stage.querySelector('.canvas');if(c)c.classList.add(tr);
  seg=0;ctx.clearRect(0,0,cv.width,cv.height);renderTele();renderSidebar();
  progbar.classList.add('on');progbar.style.width=((pi+1)/slides.length*100)+'%';
  let nn=$('#nextname');
  if(!nn){nn=document.createElement('span');nn.id='nextname';const b=$('#stagebar');b.insertBefore(nn,b.querySelector('#clock'));}
  const v=visible(),k=v.indexOf(pi);
  nn.textContent=k<v.length-1?'下一張：'+(slides[v[k+1]].title||'（未命名）'):'下一張：結束';
  requestAnimationFrame(()=>fitText(stage));
  if(typeof pushTele==='function')pushTele();
};
const _presentV3=present;
present=function(){document.body.classList.add('presenting');_presentV3();};
const _closeV3=closeStage;
closeStage=function(){_closeV3();document.body.classList.remove('presenting');clearInterval(timer);if(typeof exitDual==='function')exitDual();};
const _showHomeV3=showHome;
showHome=function(){_showHomeV3();home.querySelectorAll('.tpl .pv').forEach((pv,i)=>{if(SL_PV[i])mountSlide(pv,SL_PV[i]);});};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-s="over"]'))setTimeout(()=>{
    document.querySelectorAll('#overview .ov').forEach((el,i)=>{if(slides[i])mountSlide(el,slides[i],'<span class="n">'+(i+1)+(slides[i].hidden?'・隱':'')+'</span>');});
  },60);
},true);
$('#d-zoom').oninput=e=>{pvZoom=+e.target.value/100;$('#d-zv').textContent=e.target.value;scaleFit($('#preview'));};
$('#szoom').oninput=e=>{pvZoom=+e.target.value/100;$('#szv').textContent=e.target.value+'%';$('#d-zoom').value=e.target.value;$('#d-zv').textContent=e.target.value;scaleFit($('#preview'));};
fitZoom=function(){pvZoom=1;$('#d-zoom').value=100;$('#d-zv').textContent='100';$('#szoom').value=100;$('#szv').textContent='100%';scaleFit($('#preview'));};
addEventListener('resize',()=>{scaleFit($('#preview'));document.querySelectorAll('#thumbs .mini').forEach(m=>scaleFit(m));if(stage.classList.contains('on')){scaleFit(stage);fitText(stage);}});
render();
let dual=null,countdownMin=0;
function clockText(){
  const e=Math.floor((Date.now()-t0)/1000);
  if(countdownMin>0){const r=countdownMin*60-e;const a=Math.abs(r);
    return (r<0?'-':'')+String(Math.floor(a/60)).padStart(2,'0')+':'+String(a%60).padStart(2,'0');}
  return String(Math.floor(e/60)).padStart(2,'0')+':'+String(e%60).padStart(2,'0');
}
startClock=function(){t0=Date.now();clearInterval(timer);timer=setInterval(()=>{
  const t=clockText();const c=$('#clock');if(c){c.textContent=t;c.style.color=(countdownMin>0&&countdownMin*60-Math.floor((Date.now()-t0)/1000)<60)?'#ff5252':'#f5a623';}
  const tc=$('#tpclock');if(tc)tc.textContent=t;
  if(dual)iv('tele_eval',{js:'window.__tick&&window.__tick("'+t+'")'}).catch(()=>{});
},1000);};
function pushTele(){
  if(!dual||!iv)return;
  const s=slides[pi]||slides[0];const v=visible(),k=v.indexOf(pi);
  const st={title:s.title||'（未命名）',notes:segs(s),seg,total:slides.length,idx:pi+1,
    next:k<v.length-1?(slides[v[k+1]].title||'（未命名）'):'（結束）',clock:clockText()};
  iv('tele_eval',{js:'window.__upd&&window.__upd('+JSON.stringify(st).replace(/</g,'\\u003c')+')'}).catch(()=>{});
}
const _renderTeleD=renderTele;
renderTele=function(){_renderTeleD();pushTele();};
async function enterDual(){
  if(!iv){alert('需原生環境');return;}
  try{
    const ms=await iv('monitors',{});
    const prim=ms.find(m=>m.primary)||ms[0];
    const sec=ms.find(m=>m.name!==prim.name);
    if(!dual)dual={orig:await iv('main_geom',{})};
    if(sec){
      dual.a=sec;dual.b=prim;
      await iv('main_place',{x:sec.x+2,y:sec.y+2,w:sec.w/sec.scale-4,h:sec.h/sec.scale-4,full:true});
      await iv('tele_open',{x:prim.x+2,y:prim.y+2,w:prim.w/prim.scale-4,h:prim.h/prim.scale-4,full:true});
    }else{
      dual.a=null;dual.b=prim;
      await iv('tele_open',{x:prim.x/prim.scale+60,y:prim.y/prim.scale+60,w:460,h:640,full:false});
      Wtoast('單螢幕：題詞開新視窗');
    }
    if(!stage.classList.contains('on'))present();
    setTimeout(pushTele,600);setTimeout(pushTele,1500);
  }catch(e){alert('雙螢幕失敗：'+e);}
}
function swapDual(){
  if(!dual||!dual.a){Wtoast('單螢幕無法交換');return;}
  const t=dual.a;dual.a=dual.b;dual.b=t;
  iv('main_place',{x:dual.a.x+2,y:dual.a.y+2,w:dual.a.w/dual.a.scale-4,h:dual.a.h/dual.a.scale-4,full:true});
  iv('tele_open',{x:dual.b.x+2,y:dual.b.y+2,w:dual.b.w/dual.b.scale-4,h:dual.b.h/dual.b.scale-4,full:true});
  setTimeout(pushTele,800);setTimeout(pushTele,1800);
}
async function exitDual(){
  if(!dual)return;const d=dual;dual=null;
  try{await iv('tele_close',{});
    if(d.orig)await iv('main_place',{x:d.orig.x,y:d.orig.y,w:d.orig.w,h:d.orig.h,full:!!d.orig.full});
  }catch(e){}
}
const _presentD=present;
present=function(){_presentD();
  const b=$('#stagebar');
  if(!b.querySelector('[data-s="dual"]')){
    const mk=(s,l)=>{const x=document.createElement('button');x.dataset.s=s;x.textContent=l;b.insertBefore(x,b.querySelector('#clock'));return x;};
    mk('dual','雙螢幕').onclick=enterDual;
    mk('swap','交換').onclick=swapDual;
    const cd=document.createElement('button');cd.dataset.s='cd';cd.textContent='倒數';b.insertBefore(cd,b.querySelector('#clock'));
    cd.onclick=()=>{const m=prompt('倒數分鐘（0=關閉）',countdownMin||10);if(m!=null){countdownMin=Math.max(0,+m||0);cd.classList.toggle('on',countdownMin>0);}};
  }
};
const outline=document.createElement('div');outline.id='outline';document.body.appendChild(outline);
function showOutline(){
  outline.innerHTML='<div class="oh"><b>大綱模式</b><button data-o="close">✕ 關閉</button><button data-o="md">匯出 Markdown</button><button data-o="notesprint">列印備忘稿</button><span style="flex:1"></span><span style="color:var(--t2);font-size:12px">點列跳投影片・標題可直接改</span></div>'+
  '<div class="ob">'+slides.map((s,i)=>'<div class="oi" data-i="'+i+'"><span class="n">'+(i+1)+'</span><input value="'+esc(s.title).replace(/"/g,'&quot;')+'" data-t="'+i+'"><span class="bd">'+esc(String(s.body||'').split('\n').filter(Boolean).join('・'))+(s.hidden?'　〔隱藏〕':'')+'</span></div>').join('')+'</div>';
  outline.classList.add('on');
}
outline.addEventListener('click',e=>{
  const b=e.target.closest('[data-o]');
  if(b){
    if(b.dataset.o==='close')outline.classList.remove('on');
    if(b.dataset.o==='md'){
      const md=slides.map((s,i)=>'# '+(i+1)+'. '+(s.title||'')+'\n\n'+String(s.body||'').split('\n').filter(Boolean).map(l=>'- '+l).join('\n')+(s.notes?'\n\n> 備忘稿：'+s.notes.replace(/\n/g,' '):'')).join('\n\n---\n\n');
      if(iv){const p=prompt('儲存大綱',docName+'.md');if(p)iv('write_text',{path:p,data:md});}
      else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md]));a.download=docName+'.md';a.click();}
    }
    if(b.dataset.o==='notesprint'){
      const h=slides.map((s,i)=>'<div style="page-break-after:always;font:14px/1.7 sans-serif;padding:24px"><h2>'+(i+1)+'. '+esc(s.title)+'</h2><pre style="white-space:pre-wrap;font:14px/1.7 sans-serif">'+esc(s.notes||'（無）')+'</pre></div>').join('');
      const f=document.createElement('iframe');f.style.cssText='position:fixed;right:100%';document.body.appendChild(f);
      f.srcdoc='<html><body>'+h+'</body></html>';f.onload=()=>{f.contentWindow.print();setTimeout(()=>f.remove(),1500);};
    }
    return;
  }
  if(e.target.tagName==='INPUT')return;
  const oi=e.target.closest('.oi');if(oi){cur=+oi.dataset.i;outline.classList.remove('on');render();}
});
outline.addEventListener('change',e=>{
  const inp=e.target.closest('input[data-t]');if(inp){commit();slides[+inp.dataset.t].title=inp.value;render();}
});
function searchSlides(){
  const q=prompt('搜尋投影片（標題/內容/備忘稿）');if(!q)return;
  const i=slides.findIndex(s=>(s.title||'').includes(q)||(s.body||'').includes(q)||(s.notes||'').includes(q));
  if(i>=0){cur=i;render();Wtoast('跳到第 '+(i+1)+' 張');}else Wtoast('找不到');
}
(function(){
  const g=[...tb.querySelectorAll('.grp')].find(x=>x.querySelector('.gcap').textContent==='投影片');
  const mk=(a,l)=>{const b=document.createElement('button');b.dataset.a=a;b.innerHTML=ic(a)+'<span>'+l+'</span>';g.querySelector('.grow').appendChild(b);};
  mk('outline','大綱');mk('search','搜尋');
  tb.addEventListener('click',e=>{
    const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='outline')showOutline();
    if(b.dataset.a==='search')searchSlides();
  });
})();
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&!stage.classList.contains('on')&&e.target.tagName!=='INPUT'&&e.target.tagName!=='TEXTAREA'){e.preventDefault();searchSlides();}
  if(!stage.classList.contains('on'))return;
  if(e.key==='PageDown'){e.preventDefault();next();}
  if(e.key==='PageUp'){e.preventDefault();prev();}
  if(e.key==='Home'){e.preventDefault();pi=visible()[0]??0;show();}
  if(e.key==='End'){e.preventDefault();const v=visible();pi=v[v.length-1]??0;show();}
});
render();

function Wtoast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2000);}
