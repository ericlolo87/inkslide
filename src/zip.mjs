const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c;}return t;})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;};
const te=s=>new TextEncoder().encode(s);
const cat=a=>{const n=a.reduce((x,p)=>x+p.length,0);const o=new Uint8Array(n);let i=0;for(const p of a){o.set(p,i);i+=p.length;}return o;};
export function zip(files){
  const parts=[],central=[];let off=0;
  for(const f of files){const name=te(f.name),data=typeof f.data==='string'?te(f.data):f.data,crc=crc32(data);
    const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);lh.setUint16(26,name.length,true);
    parts.push(new Uint8Array(lh.buffer),name,data);
    const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint32(16,crc,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);ch.setUint16(28,name.length,true);ch.setUint32(42,off,true);
    central.push(new Uint8Array(ch.buffer),name);off+=30+name.length+data.length;}
  const cs=central.reduce((a,p)=>a+p.length,0);const eo=new DataView(new ArrayBuffer(22));
  eo.setUint32(0,0x06054b50,true);eo.setUint16(8,files.length,true);eo.setUint16(10,files.length,true);eo.setUint32(12,cs,true);eo.setUint32(16,off,true);
  return cat([...parts,...central,new Uint8Array(eo.buffer)]);
}
export async function unzip(buf){
  const u=new Uint8Array(buf),out={};let i=0;
  while(i<u.length-4){
    if(u[i]===0x50&&u[i+1]===0x4b&&u[i+2]===3&&u[i+3]===4){
      const method=u[i+8]|u[i+9]<<8;
      const csize=u[i+18]|u[i+19]<<8|u[i+20]<<16|u[i+21]<<24;
      const nlen=u[i+26]|u[i+27]<<8,elen=u[i+28]|u[i+29]<<8;
      const name=new TextDecoder().decode(u.subarray(i+30,i+30+nlen));
      const data=u.subarray(i+30+nlen+elen,i+30+nlen+elen+csize);
      if(method===8){const ds=new DecompressionStream('deflate-raw');out[name]=await new Response(new Blob([data]).stream().pipeThrough(ds)).text();}
      else out[name]=new TextDecoder().decode(data);
      i+=30+nlen+elen+csize;
    }else i++;
  }
  return out;
}
