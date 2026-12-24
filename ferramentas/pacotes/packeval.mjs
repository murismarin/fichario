// Fotos simuladas. A = foto de OUTRO produto (blister/avulsa com mesma arte); B = avulsa contra so as fotos de conjunto; C = arte do conjunto com o nome trocado (idioma); D = cartas; E = cena sem nada
import fs from 'fs';import sharp from 'sharp';import {planes} from '../../app/match.js';import {loadPacks,recognizePack} from '../../app/pack.js';
const part=+process.argv[2],REP=+process.argv[3]||2,R=JSON.parse(fs.readFileSync('packs/refs.json')),bf=fs.readFileSync('packs/packs.bin'),M=loadPacks(bf.buffer.slice(bf.byteOffset,bf.byteOffset+bf.length));
const S=bf.length/R.length,sub=f=>{const I=R.map((r,i)=>i).filter(i=>f(R[i])),b=Buffer.concat(I.map(i=>bf.subarray(i*S,(i+1)*S)));return{M:loadPacks(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),I}};
const all={M,I:R.map((_,i)=>i)},bunOnly=sub(r=>r.k=='bun'),hasBun=new Set(R.filter(r=>r.k=='bun').map(r=>r.set));
let seed=31+part*977;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/2**32,u=(a,b)=>a+(b-a)*rnd(),noise=a=>(rnd()+rnd()+rnd()-1.5)*a;const FW=180,FH=240,g={x:38,y:25,w:104,h:190};
const load=async(f,b)=>{let s=sharp(`packs/${f}`).flatten({background:'#fff'});if(b){const m=await sharp(`packs/${f}`).metadata();const l=Math.max(0,b[0]),t=Math.max(0,b[1]);s=sharp(await s.extract({left:l,top:t,width:Math.min(m.width-l,b[2]),height:Math.min(m.height-t,b[3])}).png().toBuffer())}const{data,info}=await s.resize(300).removeAlpha().raw().toBuffer({resolveWithObject:true});return{d:data,w:info.width,h:info.height}};
function render(src){const o=new Uint8ClampedArray(FW*FH*4),sc=u(.88,1.07),r=u(-.06,.06),cx=FW/2+u(-6,6),cy=FH/2+u(-7,7),pj=()=>u(-4,4),c=Math.cos(r),s=Math.sin(r),ar=src?src.w/src.h:1,hh=g.h/2*sc,ww=hh*ar;
 const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const x=a*ww,y=b*hh;return[cx+x*c-y*s+pj(),cy+x*s+y*c+pj()]}),bg=[u(30,220),u(30,220),u(30,220)],gain=[u(.7,1.15),u(.7,1.1),u(.6,1.1)],gx=u(-.35,.35),gy=u(-.35,.35),off=u(0,35);
 // amassados: faixas brilhantes e ondulacao
 const st=Array.from({length:4},()=>({x:u(30,150),y:u(20,220),a:u(0,3.1),w:u(2,6),l:u(15,60),p:u(40,190)})),wa=u(.5,2),wp=u(0,6);
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){let U=.5,V=.5;const X=x+wa*Math.sin(y/17+wp),Yy=y+wa*Math.sin(x/14+wp);for(let i=0;i<5;i++){const a=(1-U)*(1-V),b=U*(1-V),cc=U*V,d=(1-U)*V,ex=a*q[0][0]+b*q[1][0]+cc*q[2][0]+d*q[3][0]-X,ey=a*q[0][1]+b*q[1][1]+cc*q[2][1]+d*q[3][1]-Yy,xu=(1-V)*(q[1][0]-q[0][0])+V*(q[2][0]-q[3][0]),yu=(1-V)*(q[1][1]-q[0][1])+V*(q[2][1]-q[3][1]),xv=(1-U)*(q[3][0]-q[0][0])+U*(q[2][0]-q[1][0]),yv=(1-U)*(q[3][1]-q[0][1])+U*(q[2][1]-q[1][1]),D=xu*yv-xv*yu;U-=(ex*yv-ey*xv)/D;V-=(xu*ey-yu*ex)/D}
  const k=(y*FW+x)*4,l=1+gx*(x/FW-.5)*2+gy*(y/FH-.5)*2,ins=src&&U>=0&&U<1&&V>=0&&V<1,o2=ins?((V*src.h|0)*src.w+(U*src.w|0))*3:0;let gl=0;for(const e of st){const dx=x-e.x,dy=y-e.y,p=dx*Math.cos(e.a)+dy*Math.sin(e.a),n=-dx*Math.sin(e.a)+dy*Math.cos(e.a);gl+=e.p*Math.exp(-(n*n)/e.w**2-(p*p)/e.l**2)}
  const wh=ins&&src.d[o2]>250&&src.d[o2+1]>250&&src.d[o2+2]>250&&(U<.1||U>.9||V<.1);
  for(let z=0;z<3;z++)o[k+z]=((ins&&!wh?src.d[o2+z]:bg[z]+12*Math.sin(x*.3+y*.1))*gain[z]*l+off)*.9+gl+noise(22);o[k+3]=255}return o}
const run=(m,s)=>{const t=performance.now(),h=recognizePack(m.M,planes(render(s),FW,FH,4,g.w),g).map(x=>({r:R[m.I[x.i]],s:x.s}));ms.push(performance.now()-t);return h},ms=[],out=[];
const rec=(k,want,h)=>out.push([k,want,h[0].r.set,+h[0].s.toFixed(3),+(h[0].s-(h.find(x=>x.r.set!=h[0].r.set)?.s??h.at(-1).s)).toFixed(3),h.some(x=>x.r.set==want)?1:0]);
const g2s=Object.fromEntries(R.map(r=>[r.g,r.set]));const P=JSON.parse(fs.readFileSync('packs/ok.json'));
const A=P.filter(p=>/sleeved booster pack$/i.test(p.n)&&g2s[p.g]&&p.w/p.h<.62&&p.w>300),B=R.filter(r=>r.k=='one'&&hasBun.has(r.set)),C=R.filter(r=>r.k=='bun'&&!r.hid.length);
const mine=a=>a.filter((_,i)=>i%8==part);
for(let z=0;z<REP;z++){for(const p of mine(A))rec('A',g2s[p.g],run(all,await load(p.id+'.jpg')));
 for(const r of mine(B))rec('B',r.set,run(bunOnly,await load(r.f)));
 for(const r of mine(C)){const s=await load(r.f,r.b),o=await load(...(x=>[x.f,x.b])(C[rnd()*C.length|0]));for(let y=s.h*.7|0;y<s.h;y++)for(let x=0;x<s.w;x++){const a=(y*s.w+x)*3,b=(Math.min(o.h-1,y)*o.w+x)*3;for(let c=0;c<3;c++)s.d[a+c]=o.d[b+c]}rec('C',r.set,run(all,s))}
 const cs=fs.readdirSync('samp').filter(f=>/webp/.test(f));for(let i=0;i<6;i++)rec('D','-',run(all,await load('../samp/'+cs[rnd()*cs.length|0])));for(let i=0;i<3;i++)rec('E','-',run(all,null))}
fs.writeFileSync(`packs/ev-${part}.json`,JSON.stringify({out,ms}));
