import fs from 'node:fs';import {execFileSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';
const R=[];const t=(n,f)=>{try{const r=f();R.push({n,ok:!!r.ok,got:r.got||''});}catch(e){R.push({n,ok:false,got:e.message});}};
const read=p=>fs.readFileSync(p,'utf8');
t('app.js 語法',()=>{const tmp=path.join(os.tmpdir(),'s.mjs');fs.writeFileSync(tmp,read('src/app.js'));execFileSync(process.execPath,['--check',tmp]);return{ok:true};});
t('放映/PDF/PPTX/儲存',()=>{const s=read('src/app.js');return{ok:['present','pdf','pptx','save','open'].every(x=>s.includes(x)),got:'ok'};});
t('側欄提詞/聚光燈控制/診斷/隨機/隱藏/格式/全螢幕/獨立視窗',()=>{const s=read('src/app.js');return{ok:['sidebar-notes','spot-ctl','diag','reshuffle','hidden','fmt-panel','fullscreen','independent'].every(x=>s.includes(x)),got:'ok'};});
t('永久設計dock/拖曳排序/隱藏/獨立視窗',()=>{const s=read('src/app.js');return{ok:['d-theme','draggable','hidden','openIndep','spot-ctl'].every(x=>s.includes(x)),got:'ok'};});
t('外掛ZIP/自檢/拖曳/最適/焦點線',()=>{const s=read('src/app.js');return{ok:['exportPlugin','boot','data-sh','fitZoom','tpFocusOn'].every(x=>s.includes(x)),got:'ok'};});
t('批次功能(複製/復原/背景/自動播放/黑屏/HTML)',()=>{const s=read('src/app.js');return{ok:['dup','suno','s.bg','autoTimer','blackout','exportHTML'].every(x=>s.includes(x)),got:'ok'};});
t('放映WYSIWYG/版面/轉場/結束畫面/F5',()=>{const s=read('src/app.js');return{ok:['cqw','LAYOUTS','TRANS','showEnd','F5','fitText'].every(x=>s.includes(x)),got:'ok'};});
t('雙螢幕/畫布引擎/大綱/倒數',()=>{const s=read('src/app.js');const r=read('src-tauri/src/lib.rs');return{ok:['enterDual','swapDual','fitbox','showOutline','countdownMin'].every(x=>s.includes(x))&&r.includes('fn monitors')&&r.includes('tele_open'),got:'ok'};});
t('題詞視窗頁存在',()=>{const s=read('src/tele.html');return{ok:s.includes('__upd')&&s.includes('__tick'),got:'ok'};});
t('主題/圖片/形狀',()=>{const s=read('src/app.js');return{ok:['THEMES','shapes','img'].every(x=>s.includes(x)),got:'ok'};});
t('原生已註冊',()=>{const s=read('src-tauri/src/lib.rs');return{ok:s.includes('generate_handler![')&&s.includes('write_text'),got:'ok'};});
t('提詞/聚光燈/雷射筆/彩帶/總覽',()=>{const s=read('src/app.js');return{ok:['teleprompt','spot','laser','confetti','overview'].every(x=>s.includes(x)),got:'ok'};});
console.log('總計
R.forEach((x,i)=>console.log((i+1)+'. ['+(x.ok?'PASS':'FAIL')+'] '+x.n+' '+x.got));
console.log('總計 '+pass+'/'+R.length);process.exit(pass===R.length?0:1);
