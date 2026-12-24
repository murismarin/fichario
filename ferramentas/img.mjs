import fs from 'fs';import sharp from 'sharp';
sharp.concurrency(4);
const det=JSON.parse(fs.readFileSync('data/sets.json')),R=JSON.parse(fs.readFileSync('data/rar.json'));
const keep=new Set(['bw','xy','sm','swsh','sv','me']);
const L=[];for(const s of det)if(keep.has(s.serie.id))for(const c of s.cards)if(R[c.id])L.push({c,s});
const W=63,H=88,buf=Buffer.alloc(L.length*W*H*3),st=new Uint8Array(L.length);
let i=0,t0=Date.now(),n=0;
const urls=({c,s})=>{const en=`https://assets.tcgdex.net/en/${s.serie.id}/${s.id}/${c.localId}/low.webp`;return c.image?[c.image+'/low.webp',en]:[en]};
await Promise.all(Array.from({length:28},async()=>{while(i<L.length){const k=i++;const u=urls(L[k]);
 for(let j=0;j<u.length&&!st[k];j++)for(let a=0;a<3;a++){try{const r=await fetch(u[j],{signal:AbortSignal.timeout(15000)});if(r.status==404)break;if(!r.ok)continue;
  const o=await sharp(Buffer.from(await r.arrayBuffer())).flatten({background:'#777'}).resize(W,H,{fit:'fill'}).removeAlpha().toColourspace('srgb').raw().toBuffer();
  if(o.length!==W*H*3)throw 1;o.copy(buf,k*W*H*3);st[k]=(c=>c)(u[j].includes('/pt/')?1:2);break}catch(e){}}
 if(++n%1500==0)console.log(n,L.length,((Date.now()-t0)/1e3|0)+'s')}}));
fs.writeFileSync('data/thumbs.bin',buf);
fs.writeFileSync('data/index.json',JSON.stringify(L.map(({c,s},k)=>({id:c.id,n:c.name,l:c.localId,s:s.id,r:R[c.id],i:st[k]}))));
const q=[0,0,0];st.forEach(x=>q[x]++);console.log('done none/pt/en',q,(Date.now()-t0)/1e3);
