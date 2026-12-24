// Recorta cada embalagem das fotos de conjunto. Saida: packs/refs.json (caixas em px + quem fica na frente)
import fs from 'fs';import sharp from 'sharp';
const ok=JSON.parse(fs.readFileSync('packs/ok.json')).filter(p=>!/mini|3-card|trick|mcdonald|first partner|special promo/i.test(p.n)&&p.d>='2017');
const key=p=>p.g;const S=200,PART=+process.argv[2],SHEET=process.argv[2]=='sheet';
const FRONT={657875:'left',649711:'right',668624:'right',512831:'right',515079:'right',478759:'right',492290:'right'};
async function raw(f,w,h){return (await sharp(f).flatten({background:'#fff'}).resize(w,h,{fit:'fill'}).removeAlpha().raw().toBuffer())}
const ch=b=>{const n=b.length/3,Y=new Float32Array(n),C=new Float32Array(n);for(let i=0;i<n;i++){const r=b[i*3],g=b[i*3+1],l=b[i*3+2],y=.3*r+.59*g+.11*l;Y[i]=y*.6;C[i]=l-y}return[Y,C]};
const groups={};for(const p of ok)(groups[key(p)]??=[]).push(p);
const refs=[];
await Promise.all(Object.entries(groups).filter((_,i)=>i%8==PART).map(async([g,L])=>{
 const one=L.find(p=>/booster pack$/i.test(p.n)&&!/sleeved/i.test(p.n)),bun=L.find(p=>/art bundle/i.test(p.n)&&!/sleeved/i.test(p.n)&&Math.max(p.w,p.h)>500);
 if(!one)return console.log('sem unitario',g);
 const t=await sharp(`packs/${one.id}.jpg`).trim({background:'#fff',threshold:18}).toBuffer({resolveWithObject:true});fs.writeFileSync(`packs/t${one.id}.png`,await sharp(t.data).png().toBuffer());
 const ar=t.info.width/t.info.height;refs.push({g,d:one.d,f:`t${one.id}.png`,b:[0,0,t.info.width,t.info.height],hid:[],k:'one'});
 if(!bun)return console.log('sem conjunto',g);
 const N=+(bun.n.match(/Set of (\d)/)||[0,4])[1],k=S/Math.max(bun.w,bun.h),W=Math.round(bun.w*k),H=Math.round(bun.h*k),B=ch(await raw(`packs/${bun.id}.jpg`,W,H));
 let best=null;
 for(let pw=.2;pw<=.52;pw*=1.03){const w=pw*S,h=w/ar;if(h>H*1.03||w>W)continue;const tw=Math.round(w),th=Math.round(h),T=ch(await raw(t.data,tw,th));const P=[];for(let y=th*.035;y<th*.19;y+=2)for(let x=tw*.1;x<tw*.9;x+=2)P.push([x|0,y|0]);
  const sc=T.map(c=>{const v=P.map(([x,y])=>c[y*tw+x]),m=v.reduce((a,b)=>a+b)/v.length;return{v:v.map(z=>z-m),e:Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0))}});
  const score=(ox,oy)=>{let s=0;for(let c=0;c<2;c++){const I=B[c];let m=0,q=0,d=0;for(let i=0;i<P.length;i++){const X=Math.min(W-1,Math.max(0,ox+P[i][0])),Y=Math.min(H-1,Math.max(0,oy+P[i][1])),z=I[Y*W+X];m+=z;q+=z*z;d+=z*sc[c].v[i]}s+=d/Math.sqrt(Math.max(1,q-m*m/P.length))/sc[c].e*(c?.6:.4)}return s};const pk=[];for(let oy=-2;oy+th*.2<H&&oy+th<=H+6;oy+=2)for(let ox=-2;ox+tw<=W+2;ox+=2){const s=score(ox,oy);if(s>.35)pk.push([s,ox,oy])}
  pk.sort((a,b)=>b[0]-a[0]);const o=[];for(const p of pk){if(o.every(q=>Math.abs(q[1]-p[1])>tw*.2||Math.abs(q[2]-p[2])>th*.12))o.push(p);if(o.length==N)break}for(const p of o){const[,x0,y0]=p;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const z=score(x0+x,y0+y);if(z>p[0]){p[0]=z;p[1]=x0+x;p[2]=y0+y}}}
  const s=o.reduce((a,b)=>a+b[0],0)+(o.length==N?0:-1);if(!best||s>best.s)best={s,o,tw,th}}
 if(!best||best.o.length<2)return console.log('falhou',g);
 const F=FRONT[bun.id]||'low',bx=best.o.map(([s,x,y])=>({s,b:[x/k,y/k,best.tw/k,best.th/k]}));
 const rank=b=>F=='left'?-b[0]:F=='right'?b[0]:b[1];
 for(const a of bx){const r={g,d:bun.d,f:`${bun.id}.jpg`,b:a.b.map(Math.round),s:+a.s.toFixed(2),k:'bun',hid:bx.filter(c=>c!==a&&rank(c.b)>rank(a.b)+(F=='low'?best.th/k*.1:0)).map(c=>c.b.map(Math.round))};refs.push(r)}
}));
if(!SHEET)fs.writeFileSync(`packs/refs-${PART}.json`,JSON.stringify(refs));
if(SHEET){for(let i=0;i<8;i++)refs.push(...JSON.parse(fs.readFileSync(`packs/refs-${i}.json`)));
fs.writeFileSync('packs/refs.json',JSON.stringify(refs));
const T=[110,200],C=14,V=refs.filter(r=>r.k=='bun').sort((a,b)=>b.d.localeCompare(a.d)||a.g.localeCompare(b.g));console.log('refs',refs.length,'conj',V.length,'piores',V.map(r=>[r.s,r.g]).sort((a,b)=>a[0]-b[0]).slice(0,8).join(' ; '));
const comp=await Promise.all(V.map(async(r,i)=>{const [x,y,w,h]=r.b,m=await sharp(`packs/${r.f}`).metadata(),L=Math.max(0,x),U=Math.max(0,y),wz=Math.min(m.width-L,w),hz=Math.min(m.height-U,h);const sv=`<svg width="${T[0]}" height="${T[1]}">${r.hid.map(q=>`<rect x="${(q[0]-x)/w*T[0]}" y="${(q[1]-y)/h*T[1]}" width="${T[0]}" height="${T[1]}" fill="#f0f" fill-opacity=".75"/>`).join('')}<text x="2" y="10" font-size="9" font-family="Arial" stroke="#fff" stroke-width="2" paint-order="stroke">${r.g.replace(/&/g,'+').slice(0,20)} ${r.s}</text></svg>`;return{input:await sharp(await sharp(`packs/${r.f}`).extract({left:L,top:U,width:wz,height:hz}).toBuffer()).resize(T[0],T[1],{fit:'fill'}).composite([{input:Buffer.from(sv)}]).png().toBuffer(),left:i%C*T[0],top:(i/C|0)*T[1]}}));
await sharp({create:{width:C*T[0],height:Math.ceil(V.length/C)*T[1],channels:3,background:'#fff'}}).composite(comp).jpeg({quality:85}).toFile('packs/s-cut.jpg');
}
