import {zip,unzip} from './zip.mjs';
export function exportPlugin(slides,name){
  const manifest={app:'inkslide',kind:'deck-plugin',version:1,name:name||'簡報',created:new Date().toISOString(),count:slides.length};
  return zip([
    {name:'plugin.json',data:JSON.stringify(manifest,null,2)},
    {name:'slides.json',data:JSON.stringify(slides)},
    {name:'README.txt',data:'InkSlide 外掛包\n於 InkSlide「檔案→載入外掛」選擇本 .zip 即可還原簡報（含圖片/形状/備忘稿/主題）。'}
  ]);
}
export async function importPlugin(buf){
  const z=await unzip(buf);
  if(!z['plugin.json']||!z['slides.json'])throw new Error('非 InkSlide 外掛包');
  const m=JSON.parse(z['plugin.json']);
  if(m.app!=='inkslide')throw new Error('外掛類型不符');
  return {slides:JSON.parse(z['slides.json']),name:m.name};
}
