import fs from 'node:fs';import {execFileSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';
const R=[];const t=(n,f)=>{try{const r=f();R.push({n,ok:!!r.ok,got:r.got||''});}catch(e){R.push({n,ok:false,got:e.message});}};
const read=p=>fs.readFileSync(p,'utf8');
t('app.js 語法',()=>{const tmp=path.join(os.tmpdir(),'s.mjs');fs.writeFileSync(tmp,read('src/app.js'));execFileSync(process.execPath,['--check',tmp]);return{ok:true};});
t('放映/ PDF/儲存',()=>{const s=read('src/app.js');return{ok:['present','pdf','save','open'].every(x=>s.includes(x)),got:'ok'};});
t('原生已註冊',()=>{const s=read('src-tauri/src/lib.rs');return{ok:s.includes('generate_handler![')&&s.includes('write_text'),got:'ok'};});
const pass=R.filter(x=>x.ok).length;
R.forEach((x,i)=>console.log((i+1)+'. ['+(x.ok?'PASS':'FAIL')+'] '+x.n+' '+x.got));
console.log('總計 '+pass+'/'+R.length);process.exit(pass===R.length?0:1);
