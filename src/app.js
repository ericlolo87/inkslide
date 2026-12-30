import {buildPptx} from './pptx.mjs';
const $=s=>document.querySelector(s);
const iv=window.__TAURI__&&window.__TAURI__.core.invoke;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const THEMES=[['經典綠','#0b3d24','#ffffff','#12a150'],['簡白','#ffffff','#1a2230','#12a150'],['深黑','#101418','#e8ecf4','#3ddc84'],['暖橙','#241a05','#fff','#f5a623'],['藍調','#0e1a3a','#eaf0ff','#3d5ef0'],['紅韻','#3a0b0b','#fff','#e03131']];
let slides=[{title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地',theme:0,img:null,shapes:[],notes:'開場：今天講台灣地形。\n\n重點：四大地形。\n\n提問：你住哪種地形？'}],cur=0;
const th=s=>THEMES[s.theme||0];
function slideHTML(s){
  const[bg,fg,ac]=th(s);
  const shapes=(s.shapes||[]).map(sh=>'<div style="position:absolute;left:'+sh.x+'%;top:'+sh.y+'%;width:'+sh.w+'%;height:'+sh.h+'%;background:'+sh.color+';'+(sh.type==='ellipse'?'border-radius:50%;':'')+'display:flex;align-items:center;justify-content:center;color:#fff">'+esc(sh.text||'')+'</div>').join('');
  const img=s.img?'<img src="'+s.img+'" style="position:absolute;right:4%;bottom:6%;max-width:40%;max-height:50%;border-radius:8px">':'';
  return '<div class="sl" style="background:'+bg+';color:'+fg+'"><h1 style="color:'+ac+'">'+esc(s.title)+'</h1><ul>'+s.body.split('\n').filter(Boolean).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>'+shapes+img+'</div>';
}
let sidebarOn=false;
function toggleSidebar(){sidebarOn=!sidebarOn;const sb=$('#sidebar-notes');if(!sb){const d=document.createElement('div');d.id='sidebar-notes';document.body.appendChild(d);}$('#sidebar-notes').classList.toggle('on',sidebarOn);renderSidebar();}
function renderSidebar(){const sb=$('#sidebar-notes');if(!sb||!sidebarOn)return;const arr=segs(slides[cur]);sb.innerHTML='<b>備忘稿段落</b>'+arr.map((x,i)=>'<div class="seg'+(i===seg?' cur':'')+'" data-seg="'+i+'">'+esc(x)+'</div>').join('');sb.onclick=e=>{const x=e.target.closest('[data-seg]');if(x){seg=+x.dataset.seg;renderSidebar();}};}
function render(){
  $('#thumbs').innerHTML=slides.map((s,i)=>'<div class="th'+(i===cur?' on':'')+'" data-i="'+i+'">'+(i+1)+'. '+esc(s.title||'（空白）')+'</div>').join('');
  $('#title').value=slides[cur].title;$('#body').value=slides[cur].body;$('#notes').value=slides[cur].notes||'';
  $('#notecount').textContent=(slides[cur].notes||'').length+' 字';renderSidebar();
  $('#preview').innerHTML=slideHTML(slides[cur]);
  $('#theme').value=slides[cur].theme||0;
  $('#scount').textContent='投影片 '+(cur+1)+'/'+slides.length;
}
$('#thumbs').addEventListener('click',e=>{const t=e.target.closest('.th');if(t){cur=+t.dataset.i;render();}});
$('#title').addEventListener('input',e=>{slides[cur].title=e.target.value;render();});
$('#body').addEventListener('input',e=>{slides[cur].body=e.target.value;render();});
$('#notes').addEventListener('input',e=>{slides[cur].notes=e.target.value;$('#notecount').textContent=e.target.value.length+' 字';});
const IC={add:'M8 3v10M3 8h10',del:'M3 8h10',up:'M8 3l4 4H4zM8 7v6',down:'M8 13l4-4H4zM8 9V3',img:'M2 3h12v10H2zM6 6a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM2 11l4-4 3 3 2-2 3 3',shape:'M3 3h10v10H3z',clearshape:'M3 3h10v10H3zM5 5l6 6M11 5l-6 6',present:'M4 3v10l8-5z',save:'M13 15H3a1 1 0 01-1-1V2a1 1 0 011-1h8l3 3v10a1 1 0 01-1 1zM5 1v3h6V1',open:'M1 12V4a1 1 0 011-1h3l2 2h6a1 1 0 011 1v6a1 1 0 01-1 1H2a1 1 0 01-1-1z',pdf:'M3 1h10v14H3zM6 6h4M6 9h4M6 12h4',pptx:'M3 1h10v14H3zM6 5h4v4H6z',grid:'M2 2h12v12H2zM2 8h12M8 2v12',dark:'M8 2a6 6 0 100 12 6 6 0 000-12z'};
const ic=a=>'<svg class="ic" viewBox="0 0 16 16"><path d="'+(IC[a]||IC.add)+'" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
const tb=$('#tb');
function mkBtn(a,l,hot){const b=document.createElement('button');b.dataset.a=a;b.innerHTML=ic(a)+'<span>'+l+'</span>';if(hot)b.classList.add('hot');return b;}
const G={};
function grp(n){const g=document.createElement('div');g.className='grp';g.innerHTML='<div class="grow"></div><div class="gcap">'+n+'</div>';G[n]=g;return g;}
function add(g,a,l,hot){g.querySelector('.grow').appendChild(mkBtn(a,l,hot));}
const gHome=grp('投影片');add(gHome,'add','新增');add(gHome,'del','刪除');add(gHome,'up','上移');add(gHome,'down','下移');
const gIns=grp('插入');add(gIns,'img','圖片');add(gIns,'shape','形狀');add(gIns,'clearshape','清除');
const gDes=grp('設計');
    const fmtBtn=document.createElement('button');fmtBtn.dataset.a='fmt';fmtBtn.innerHTML=ic('grid')+'<span>格式</span>';gDes.querySelector('.grow').appendChild(fmtBtn);
    const sideBtn=document.createElement('button');sideBtn.dataset.a='sidebar';sideBtn.innerHTML=ic('grid')+'<span>側欄</span>';gDes.querySelector('.grow').appendChild(sideBtn);
    const diagBtn=document.createElement('button');diagBtn.dataset.a='diag';diagBtn.innerHTML=ic('grid')+'<span>診斷</span>';gDes.querySelector('.grow').appendChild(diagBtn);
    const reshufBtn=document.createElement('button');reshufBtn.dataset.a='reshuffle';reshufBtn.innerHTML=ic('grid')+'<span>隨機</span>';gDes.querySelector('.grow').appendChild(reshufBtn);
    const hideBtn=document.createElement('button');hideBtn.dataset.a='hide';hideBtn.innerHTML=ic('grid')+'<span>隱藏</span>';gHome.querySelector('.grow').appendChild(hideBtn);
const themeSel=document.createElement('select');themeSel.id='theme';themeSel.innerHTML=THEMES.map((t,i)=>'<option value="'+i+'">'+t[0]+'</option>').join('');
gDes.querySelector('.grow').appendChild(themeSel);
const fontSel=document.createElement('select');fontSel.id='font';fontSel.innerHTML='<option value="">字型</option><option>Noto Sans TC</option><option>Microsoft JhengHei</option><option>DFKai-SB</option><option>serif</option>';
gDes.querySelector('.grow').appendChild(fontSel);
add(gDes,'grid','格線');add(gDes,'dark','深色');
const gShow=grp('放映');add(gShow,'present','放映',true);
const gFile=grp('檔案');add(gFile,'save','儲存');add(gFile,'open','開啟');add(gFile,'pdf','PDF');add(gFile,'pptx','PPTX');
const panels={};
function mkPanel(n,gs){const p=document.createElement('div');p.className='ribpanel';p.dataset.p=n;gs.forEach(g=>p.appendChild(g));panels[n]=p;tb.appendChild(p);}
mkPanel('首頁',[gHome]);mkPanel('插入',[gIns]);mkPanel('設計',[gDes]);mkPanel('放映',[gShow]);mkPanel('檔案',[gFile]);
const strip=document.createElement('div');strip.id='tabstrip';
strip.innerHTML='<button class="tab home" data-t="home">⌂ 首頁</button>'+Object.keys(panels).map((n,i)=>'<button class="tab'+(i===0?' on':'')+'" data-t="'+n+'">'+n+'</button>').join('');
tb.parentNode.insertBefore(strip,tb);
Object.values(panels).forEach(p=>p.classList.toggle('on',p.dataset.p==='首頁'));
strip.addEventListener('click',e=>{const t=e.target.closest('.tab');if(!t)return;
  if(t.dataset.t==='home'){showHome();return;}
  strip.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===t));
  Object.values(panels).forEach(p=>p.classList.toggle('on',p.dataset.p===t.dataset.t));});
themeSel.onchange=e=>{slides[cur].theme=+e.target.value;render();};
    let fmtOn=false;
    tb.addEventListener('click',e=>{if(e.target.closest('[data-a="fmt"]')){fmtOn=!fmtOn;let fp=$('#fmt-panel');if(!fp){fp=document.createElement('div');fp.id='fmt-panel';fp.innerHTML='<b>格式</b><label>字型 <select id="fp-font"><option>Noto Sans TC</option><option>Microsoft JhengHei</option><option>DFKai-SB</option></select></label><label>大小 <input type="number" id="fp-size" value="24"></label><label>顏色 <input type="color" id="fp-color" value="#1a2230"></label><label>動畫 <select id="fp-anim"><option value="">無</option><option value="anim-fade">淡入</option><option value="anim-fly">飛入</option></select></label>';document.body.appendChild(fp);fp.onchange=()=>{const f=$('#fp-font').value,sz=$('#fp-size').value,c=$('#fp-color').value,a=$('#fp-anim').value;$('#title').style.fontFamily=f;$('#title').style.fontSize=sz+'px';$('#title').style.color=c;$('#body').style.fontFamily=f;$('#body').style.fontSize=(sz-4)+'px';$('#body').style.color=c;slides[cur].anim=a;};}fp.classList.toggle('on',fmtOn);}});
fontSel.onchange=e=>{const f=e.target.value;$('#preview').style.fontFamily=f;$('#title').style.fontFamily=f;$('#body').style.fontFamily=f;};
tb.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='add'){slides.splice(cur+1,0,{title:'新投影片',body:'',theme:slides[cur].theme,img:null,shapes:[],notes:''});cur++;}
  if(a==='del'&&slides.length>1){slides.splice(cur,1);cur=Math.max(0,cur-1);}
  if(a==='up'&&cur>0){[slides[cur-1],slides[cur]]=[slides[cur],slides[cur-1]];cur--;}
  if(a==='down'&&cur<slides.length-1){[slides[cur+1],slides[cur]]=[slides[cur],slides[cur+1]];cur++;}
  if(a==='img'){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{slides[cur].img=r.result;render();};r.readAsDataURL(f);};i.click();}
  if(a==='shape')slides[cur].shapes.push({type:Math.random()<.5?'rect':'ellipse',x:55,y:20,w:20,h:18,color:th(slides[cur])[3],text:'圖形'});
  if(a==='clearshape')slides[cur].shapes=[];
  if(a==='grid')$('#preview').classList.toggle('grid');
    if(a==='reshuffle'){for(let i=slides.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[slides[i],slides[j]]=[slides[j],slides[i]];}cur=0;render();}
    if(a==='hide'){slides[cur].hidden=!slides[cur].hidden;render();Wtoast(slides[cur].hidden?'已隱藏':'已顯示');}
    if(a==='diag')toggleDiag();
    if(a==='sidebar')toggleSidebar();
  if(a==='dark')document.body.classList.toggle('dark');
  if(a==='present')present();
  if(a==='pdf')pdf();
  if(a==='pptx')pptx();
  if(a==='save')save();
  if(a==='open')open();
  render();
});
function b64(u){let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s);}
function pptx(){const u=buildPptx(slides);
  if(iv){const p=prompt('儲存 PPTX','簡報.pptx');if(p)iv('write_b64',{path:p,data:b64(u)});}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u]));a.download='簡報.pptx';a.click();}}
function pdf(){
  const h=slides.map(s=>'<div class="page">'+slideHTML(s)+'</div>').join('');
  const f=document.createElement('iframe');f.style.cssText='position:fixed;right:100%';document.body.appendChild(f);
  f.srcdoc='<html><head><style>.page{page-break-after:always;height:100vh}.page .sl{height:100%;position:relative;padding:6vh 8vw}h1{font-size:32px}li{font-size:20px;margin:8px 0 8px 24px}</style></head><body>'+h+'</body></html>';
  f.onload=()=>{f.contentWindow.print();setTimeout(()=>f.remove(),1500);};}
function save(){const d=JSON.stringify({slides});
  if(iv){const p=prompt('儲存 .inks','簡報.inks');if(p)iv('write_text',{path:p,data:d});}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([d]));a.download='簡報.inks';a.click();}}
function open(){if(!iv)return;const p=prompt('開啟 .inks');if(!p)return;
  iv('read_text',{path:p}).then(t=>{slides=JSON.parse(t).slides;cur=0;render();});}
let pi=0,t0=0,timer=null,seg=0,scrolling=false,scrollSpeed=42,paused=false;
const segs=s=>String(s.notes||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
let diagOn=false,fps=0,frames=0,lastFps=Date.now();
function toggleDiag(){diagOn=!diagOn;let d=$('#diag');if(!d){d=document.createElement('div');d.id='diag';document.body.appendChild(d);}d.classList.toggle('on',diagOn);if(diagOn)requestAnimationFrame(countFps);}
function countFps(ts){frames++;if(ts-lastFps>=1000){fps=frames;frames=0;lastFps=ts;const d=$('#diag');if(d)d.textContent='FPS: '+fps+' | Mem: '+(performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+'MB':'N/A');}if(diagOn)requestAnimationFrame(countFps);}
function present(){
  pi=cur;const st=$('#stage');st.classList.add('on');
  let bar=$('#stagebar');if(!bar){bar=document.createElement('div');bar.id='stagebar';document.body.appendChild(bar);}
  bar.innerHTML='<button data-s="prev">← 上一張</button><button data-s="next">下一張 →</button><button data-s="pen">畫筆</button><button data-s="erase">擦除</button><button data-s="laser">雷射筆</button><button data-s="spot">聚光燈</button><button data-s="conf">彩帶</button><button data-s="tele">題詞視窗</button><button data-s="over">總覽</button><span class="sp"></span><span id="clock">00:00</span><button data-s="fs">全螢幕</button><button data-s="end">結束 (Esc)</button>';
  bar.style.display='flex';
  let tp=$('#teleprompt');if(!tp){tp=document.createElement('div');tp.id='teleprompt';document.body.appendChild(tp);}
  let sp=$('#spot');if(!sp){sp=document.createElement('div');sp.id='spot';document.body.appendChild(sp);}
  let lz=$('#laser');if(!lz){lz=document.createElement('div');lz.id='laser';document.body.appendChild(lz);}
  let ov=$('#overview');if(!ov){ov=document.createElement('div');ov.id='overview';document.body.appendChild(ov);}
  let cv=$('#pencanvas');if(!cv){cv=document.createElement('canvas');cv.id='pencanvas';document.body.appendChild(cv);}
  cv.width=innerWidth;cv.height=innerHeight;
  const ctx=cv.getContext('2d');
  let pen=false,erase=false,laser=false,spot=false,spotR=150,spotD=88;
  let tpFont=40,tpLine=1.8,tpMargin=8,tpFocus=38,tpMirror=false,tpLight=false;
  function show(){const sl=slides[pi];st.innerHTML='<div class="sl '+(sl.anim||'')+'">'+slideHTML(sl).replace('<div class="sl"','<div')+'</div><div class="pg">'+(pi+1)+'/'+slides.length+'</div>';seg=0;ctx.clearRect(0,0,cv.width,cv.height);renderTele();}
  function openIndependent(){const w=window.open('','teleprompt','width=400,height=600');w.document.write('<html><head><style>body{background:#111;color:#eee;font:40px sans-serif;padding:20px}</style></head><body id="tp"></body></html>');w.onload=()=>{const update=()=>{const arr=segs(slides[pi]);w.document.getElementById('tp').innerHTML=arr.map((x,i)=>'<div style="margin:10px 0;'+(i===seg?'color:#e03131;font-weight:bold':'')+'">'+esc(x)+'</div>').join('');};update();setInterval(update,500);};}
    function renderTele(){
    const arr=segs(slides[pi]);
    tp.innerHTML='<div class="tp-h"><b>題詞視窗</b><span>'+(pi+1)+'/'+slides.length+'</span><span>段落 '+(seg+1)+'/'+Math.max(arr.length,1)+'</span><button data-t="x">✕</button></div>'+
    '<div class="tp-body" id="tpbody" style="font-size:'+tpFont+'px;line-height:'+tpLine+';padding:0 '+tpMargin+'vw;'+(tpMirror?'transform:scaleX(-1);':'')+(tpLight?'background:#f5f0e8;color:#222;':'')+'">'+
      '<div class="focusline" style="top:'+tpFocus+'%"></div>'+
      (arr.map((x,i)=>'<div class="seg'+(i===seg?' cur':'')+'" data-seg="'+i+'">'+esc(x)+'</div>').join('')||'<div class="seg">（無備忘稿）</div>')+'</div>'+
    '<div class="tp-next">下一張：'+(slides[pi+1]?esc(slides[pi+1].title):'（結束）')+'</div>'+
    '<div class="tp-ctl"><button data-t="play">'+(scrolling?'⏸ 暫停':'▶ 滾動')+'</button>速度<input type="range" data-t="speed" min="10" max="120" value="'+scrollSpeed+'">'+
    '字級<input type="range" data-t="font" min="20" max="72" value="'+tpFont+'">'+
    '行距<input type="range" data-t="line" min="1" max="3" step="0.1" value="'+tpLine+'">'+
    '邊距<input type="range" data-t="margin" min="2" max="20" value="'+tpMargin+'">'+
    '焦點<input type="range" data-t="focus" min="10" max="80" value="'+tpFocus+'">'+
    '<button data-t="mirror">鏡像</button><button data-t="light">淺色</button><button data-t="prevseg">← 段</button><button data-t="nextseg">段 →</button><button data-t="reset">重設</button><button data-t="indep">獨立視窗</button></div>';
    const body=$('#tpbody');const curEl=body.querySelector('.seg.cur');if(curEl)curEl.scrollIntoView({block:'center'});
  }
  tp.onclick=e=>{
    const s=e.target.closest('[data-seg]');if(s){seg=+s.dataset.seg;renderTele();return;}
    const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;
    if(t==='x')tp.classList.remove('on');
    if(t==='play')scrolling=!scrolling,renderTele();
    if(t==='mirror')tpMirror=!tpMirror,renderTele();
    if(t==='light')tpLight=!tpLight,renderTele();
    if(t==='prevseg')seg=Math.max(0,seg-1),renderTele();
    if(t==='nextseg')seg=Math.min(segs(slides[pi]).length-1,seg+1),renderTele();
    if(t==='reset'){scrollSpeed=42;tpFont=40;tpLine=1.8;tpMargin=8;tpFocus=38;tpMirror=false;tpLight=false;renderTele();}if(t==='indep')openIndependent();
  };
  tp.oninput=e=>{const t=e.target.dataset.t;const v=+e.target.value;
    if(t==='speed')scrollSpeed=v;if(t==='font')tpFont=v;if(t==='line')tpLine=v;if(t==='margin')tpMargin=v;if(t==='focus')tpFocus=v;
    const body=$('#tpbody');if(body){body.style.fontSize=tpFont+'px';body.style.lineHeight=tpLine;body.style.padding='0 '+tpMargin+'vw';
      const fl=body.querySelector('.focusline');if(fl)fl.style.top=tpFocus+'%';}};
  let last=0;
  function loop(ts){if(!st.classList.contains('on'))return;
    if(scrolling&&!paused&&tp.classList.contains('on')){const body=$('#tpbody');if(body){const dt=(ts-last)/1000;body.scrollTop+=scrollSpeed*dt;}}
    last=ts;requestAnimationFrame(loop);}
  requestAnimationFrame(loop);
  function startClock(){t0=Date.now();clearInterval(timer);timer=setInterval(()=>{const e=Math.floor((Date.now()-t0)/1000);const c=$('#clock');if(c)c.textContent=String(Math.floor(e/60)).padStart(2,'0')+':'+String(e%60).padStart(2,'0');},1000);}
  function confetti(){for(let i=0;i<60;i++){const d=document.createElement('div');d.className='confetti';d.style.left=Math.random()*100+'vw';d.style.top='-20px';d.style.background=['#e03131','#f5a623','#12a150','#3d5ef0','#d63384'][i%5];document.body.appendChild(d);
    d.animate([{transform:'translateY(0)'},{transform:'translateY(110vh) rotate('+(Math.random()*720-360)+'deg)'}],{duration:2000+Math.random()*2000}).onfinish=()=>d.remove();}}
  bar.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const a=b.dataset.s;
    if(a==='prev'){pi=Math.max(0,pi-1);show();}
    if(a==='next'){pi=Math.min(slides.length-1,pi+1);show();}
    if(a==='pen'){pen=!pen;erase=false;b.classList.toggle('on',pen);}
    if(a==='erase'){erase=!erase;pen=false;b.classList.toggle('on',erase);}
    if(a==='laser'){laser=!laser;lz.style.display=laser?'block':'none';b.classList.toggle('on',laser);}
    if(a==='spot'){spot=!spot;sp.classList.toggle('on',spot);b.classList.toggle('on',spot);
      let sc=$('#spot-ctl');if(!sc){sc=document.createElement('div');sc.id='spot-ctl';sc.innerHTML='<label>半徑 <input type="range" id="spot-r" min="50" max="400" value="150"></label><label>暗度 <input type="range" id="spot-d" min="50" max="95" value="88"></label>';document.body.appendChild(sc);
        sc.oninput=e=>{if(e.target.id==='spot-r')spotR=+e.target.value;if(e.target.id==='spot-d')spotD=+e.target.value;};}
      sc.classList.toggle('on',spot);}
    if(a==='conf')confetti();
    if(a==='tele'){tp.classList.toggle('on');renderTele();}
    if(a==='over'){ov.classList.add('on');ov.innerHTML=slides.map((s,i)=>'<div class="ov" data-o="'+i+'">'+slideHTML(s)+'</div>').join('');}
    if(a==='end')close();if(a==='fs'){if(!document.fullscreenElement)document.documentElement.requestFullscreen();else document.exitFullscreen();}};
  ov.onclick=e=>{const x=e.target.closest('[data-o]');if(x){pi=+x.dataset.o;ov.classList.remove('on');show();}};
  let drawing=false;
  cv.onpointerdown=e=>{if(!pen&&!erase)return;drawing=true;ctx.beginPath();ctx.moveTo(e.clientX,e.clientY);};
  cv.onpointermove=e=>{
    if(laser){lz.style.left=(e.clientX-7)+'px';lz.style.top=(e.clientY-7)+'px';}
    if(spot)sp.style.background='radial-gradient(circle '+spotR+'px at '+e.clientX+'px '+e.clientY+'px, transparent 0, rgba(0,0,0,'+(spotD/100)+') '+spotR+'px)';
    if(drawing){ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.strokeStyle='#ff2d2d';ctx.lineWidth=erase?24:3;ctx.lineTo(e.clientX,e.clientY);ctx.stroke();}};
  cv.onpointerup=()=>drawing=false;
  cv.style.pointerEvents=(pen||erase)?'auto':'none';
  const mo=new MutationObserver(()=>{cv.style.pointerEvents=(pen||erase)?'auto':'none';});
  function close(){st.classList.remove('on');bar.style.display='none';tp.classList.remove('on');sp.classList.remove('on');lz.style.display='none';ov.classList.remove('on');cv.style.pointerEvents='none';clearInterval(timer);scrolling=false;document.removeEventListener('keydown',h);}
  const h=e=>{
    if(e.key==='Escape')close();
    if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){pi=Math.min(slides.length-1,pi+1);show();}
    if(e.key==='ArrowLeft'){pi=Math.max(0,pi-1);show();}
    if(e.key==='ArrowDown'){seg=Math.min(segs(slides[pi]).length-1,seg+1);renderTele();}
    if(e.key==='ArrowUp'){seg=Math.max(0,seg-1);renderTele();}
    if(e.key==='Control')paused=true;};
  const hu=e=>{if(e.key==='Control')paused=false;};
  document.addEventListener('keydown',h);document.addEventListener('keyup',hu);
  show();startClock();
}
const STPL=[
 ['空白簡報','乾淨一页',()=>{slides=[{title:'',body:'',theme:1,img:null,shapes:[],notes:''}];cur=0;}],
 ['地理：台灣地形','山地/平原/盆地',()=>{slides=[{title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地',theme:0,img:null,shapes:[],notes:'開場：今天講台灣地形。\n\n重點：四大地形。'}];cur=0;}],
 ['自我介紹','姓名/興趣/目標',()=>{slides=[{title:'自我介紹',body:'姓名：\n興趣：\n目標：',theme:4,img:null,shapes:[],notes:''},{title:'我的專長',body:'專長一\n專長二',theme:4,img:null,shapes:[],notes:''}];cur=0;}],
 ['會議簡報','議程/決議/待辦',()=>{slides=[{title:'會議簡報',body:'議程：\n決議：\n待辦：',theme:3,img:null,shapes:[],notes:''}];cur=0;}],
 ['週報','完成/下周',()=>{slides=[{title:'週報',body:'本週完成：\n下周計畫：',theme:2,img:null,shapes:[],notes:''}];cur=0;}]
];
const home=document.createElement('div');home.id='home';document.body.appendChild(home);
function showHome(){
  const hr=new Date().getHours();const greet=hr<12?'早安':hr<18?'午安':'晚安';
  home.innerHTML='<div class="side"><div class="logo"><span class="b">▧</span><div><b>InkSlide</b><div class="sub">阿羅簡報</div></div></div>'+
   '<div class="nav on" data-h="home">首頁</div><div class="nav" data-h="fam">家族</div><div class="nav" data-h="help">說明</div><span class="sp"></span><div class="bk">已自動備份</div></div>'+
   '<div class="main"><div class="top"><div><div class="greet">'+greet+'，開始做簡報吧</div><div class="meta">'+new Date().toLocaleString('zh-TW')+' · linux-x86_64</div></div><span class="sp"></span><button class="hot" id="enter">進入編輯器</button></div>'+
   '<div class="qa"><button data-a="add">＋投影片</button><button data-a="present">放映</button><button data-a="open">開啟舊檔</button><button data-a="pptx">匯出PPTX</button></div>'+
   '<h3>範本 · 點了就開新簡報</h3><div class="tpl">'+STPL.map((t,i)=>'<div class="t" data-t="'+i+'"><div class="pv">'+t[0]+'</div><div class="nm">'+t[0]+'</div><div class="ds">'+t[1]+'</div></div>').join('')+'</div><div id="hsub"></div></div>';
  home.style.display='flex';
  $('#enter').addEventListener('click',()=>home.style.display='none');
  home.querySelector('.tpl').addEventListener('click',e=>{const t=e.target.closest('.t');if(!t)return;STPL[+t.dataset.t][2]();render();home.style.display='none';});
  home.querySelector('.side').addEventListener('click',e=>{const n=e.target.closest('.nav');if(!n)return;
    home.querySelectorAll('.nav').forEach(x=>x.classList.toggle('on',x===n));const sub=$('#hsub');
    if(n.dataset.h==='fam')sub.innerHTML='<h3>Ink 家族</h3><div class="fam">'+[['InkWord','inkword'],['InkCalc','inkcalc'],['InkSlide','inkslide']].map(([a,r])=>'<div class="card"><b>'+a+'</b></div>').join('')+'</div>';
    else if(n.dataset.h==='help')sub.innerHTML='<h3>說明</h3><div class="dim">放映：方向鍵翻頁、Esc 離開、題詞視窗可滾動/鏡像/焦點線、聚光燈/雷射筆/畫筆/彩帶/總覽。</div>';
    else sub.innerHTML='';});
  home.addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a){const t=tb.querySelector('[data-a="'+a.dataset.a+'"]');if(t)t.click();home.style.display='none';}});
}
const bar=document.createElement('div');bar.id='titlebar';
bar.innerHTML='<span class="tname">▧ InkSlide</span><span class="tver" id="tver"></span><span class="tdoc">離線中文簡報</span><span class="tsp"></span><button id="hb">⌂ 首頁</button>';
document.body.insertBefore(bar,document.body.firstChild);
$('#hb').addEventListener('click',showHome);
if(iv)iv('app_version',{}).then(v=>{$('#tver').textContent='v'+v;});
const sb=document.createElement('div');sb.id='statusbar';
sb.innerHTML='<span id="scount"></span><span class="sp"></span><span>原生 · linux-x86_64</span>';
document.body.appendChild(sb);
render();
showHome();
const SL_PV=[
 {title:'',body:'',theme:1},
 {title:'地理：台灣地形',body:'山地\n平原\n盆地\n台地',theme:0},
 {title:'自我介紹',body:'姓名：\n興趣：\n目標：',theme:4},
 {title:'會議簡報',body:'議程：\n決議：\n待辦：',theme:3},
 {title:'週報',body:'本週完成：\n下周計畫：',theme:2}];
const FAM_S=[['InkWord','文書','inkword','#3d5ef0','W'],['InkCalc','試算表','inkcalc','#12a150','▦'],['InkSlide','簡報','inkslide','#e03131','▧'],['InkCut','剪輯','inkcut','#8b5cf6','✂']];
showHome=function(){
  const hr=new Date().getHours();const greet=hr<5?'夜深了':hr<12?'早安':hr<18?'午安':'晚安';
  home.innerHTML='<div class="side"><div class="logo"><span class="b">▧</span><div><b>InkSlide</b><div class="sub">阿羅簡報</div></div></div>'+
   '<div class="nav on" data-h="home">⌂ 首頁</div><div class="nav" data-h="tpl">▤ 範本</div><div class="nav" data-h="fam">◈ 家族</div><div class="nav" data-h="help">? 說明</div><span class="sp"></span><div class="bk">✓ 已自動備份</div></div>'+
   '<div class="main"><div class="hero"><div class="greet">'+greet+'，開始做簡報吧</div>'+
   '<div class="meta">'+new Date().toLocaleString('zh-TW')+' · linux-x86_64 · 題詞・聚光燈・畫筆・PPTX</div>'+
   '<div class="acts"><button class="enter" id="enter">進入編輯器 →</button><button class="blank" data-tpl="0">＋ 空白簡報</button></div></div>'+
   '<div class="body"><div class="chips"><span class="chip" data-a="add">＋ 投影片</span><span class="chip" data-a="present">▶ 放映</span><span class="chip" data-a="open">📂 開啟舊檔</span><span class="chip" data-a="pptx">⬇ 匯出PPTX</span></div>'+
   '<div class="feat"><div class="f"><b>題詞視窗</b><span>滾動/鏡像/焦點線</span></div><div class="f"><b>聚光燈</b><span>半徑/暗度可調</span></div><div class="f"><b>畫筆・雷射</b><span>放映標註</span></div><div class="f"><b>PPTX/PDF</b><span>PowerPoint 可開</span></div></div>'+
   '<div class="sec">範本 · 點了就開新簡報</div><div class="tpl" id="tpl">'+
   STPL.map((t,i)=>'<div class="t" data-t="'+i+'"><div class="pv">'+slideHTML(SL_PV[i])+'</div><div class="nm">'+t[0]+'</div><div class="ds">'+t[1]+'</div></div>').join('')+'</div>'+
   '<div class="sec">Ink 家族</div><div class="fam">'+FAM_S.map(([n,d,r,c,ic])=>'<div class="card" data-fam="https://github.com/ericlolo87/'+r+'"><span class="fi" style="background:'+c+'">'+ic+'</span><div><b>'+n+'</b><span>'+d+'</span></div></div>').join('')+'</div>'+
   '<div id="hsub"></div></div></div>';
  home.style.display='flex';
  $('#enter').addEventListener('click',()=>home.style.display='none');
  home.querySelector('.tpl').addEventListener('click',e=>{const t=e.target.closest('.t');if(!t)return;STPL[+t.dataset.t][2]();render();home.style.display='none';});
  home.querySelector('.hero').addEventListener('click',e=>{const b=e.target.closest('[data-tpl]');if(b){STPL[0][2]();render();home.style.display='none';}});
  home.querySelector('.side').addEventListener('click',e=>{const n=e.target.closest('.nav');if(!n)return;
    home.querySelectorAll('.nav').forEach(x=>x.classList.toggle('on',x===n));
    if(n.dataset.h==='tpl')$('#tpl').scrollIntoView({behavior:'smooth'});
    if(n.dataset.h==='fam')home.querySelector('.fam').scrollIntoView({behavior:'smooth'});
    if(n.dataset.h==='help')$('#hsub').innerHTML='<div class="sec">說明</div><div style="color:var(--t2)">放映：方向鍵翻頁・Esc 離開・題詞視窗可滾動/鏡像/焦點線・聚光燈/雷射筆/畫筆/彩帶/總覽・按住 Ctrl 暫停。</div>';
    if(n.dataset.h==='home')$('#hsub').innerHTML='';});
  home.addEventListener('click',e=>{const c=e.target.closest('[data-fam]');if(c&&iv){iv('open_url',{url:c.dataset.fam});return;}
    const a=e.target.closest('[data-a]');if(a){const t=tb.querySelector('[data-a="'+a.dataset.a+'"]');if(t)t.click();home.style.display='none';}});
};
showHome();
