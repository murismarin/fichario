import fs from 'fs';import sharp from 'sharp';import {planes,describe,GW,GH,DIM} from '../../app/match.js';
const R=JSON.parse(fs.readFileSync('packs/refs.json')),N=GW*GH,out=[];
for(const r of R){const m=await sharp(`packs/${r.f}`).metadata(),[x,y,w,h]=r.b,k=110/w,W=Math.round(m.width*k),H=Math.round(m.height*k),px=await sharp(`packs/${r.f}`).flatten({background:'#fff'}).resize(W,H,{fit:'fill'}).removeAlpha().raw().toBuffer();
 const im=planes(px,W,H,3,110),X=x*k,Y=y*k,A=w*k,B=h*k,d=describe(im,[X,Y,X+A,Y,X+A,Y+B,X,Y+B]);const mx=Math.max(...d.map(Math.abs)),b=Buffer.alloc(DIM+N);for(let i=0;i<DIM;i++)b.writeInt8(Math.round(d[i]/mx*127),i);
 let vis=0;for(let c=0;c<N;c++){const u=(c%GW+.5)/GW,v=((c/GW|0)+.5)/GH,px=x+u*w,py=y+v*h,e=w*.09;const hid=r.hid.some(q=>px>q[0]-e&&px<q[0]+q[2]+e&&py>q[1]-e&&py<q[1]+q[3]+e)||px<4||py<4||px>m.width-4||py>m.height-4;b[DIM+c]=hid?0:1;vis+=!hid}r.vis=vis/N;out.push(b)}
fs.writeFileSync('packs/packs.bin',Buffer.concat(out));fs.writeFileSync('packs/refs.json',JSON.stringify(R));console.log(R.length,out.length*(DIM+N),'menos visiveis',R.map(r=>[+r.vis.toFixed(2),r.set]).sort((a,b)=>a[0]-b[0]).slice(0,6).join(' '));
