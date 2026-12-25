// Simula fotos: perspectiva, enquadramento, luz, sombra, reflexo, desfoque, ruido; fonte = imagem baixada de novo (pt ou en)
import fs from 'fs';import sharp from 'sharp';globalThis.OPT=JSON.parse(process.env.OPT||'{}');const TAG=process.env.TAG||'';const {loadModel,planes,recognize}=await import('../app/match.js');
const {loadEnergy,refineEnergy}=await import('../app/energy.js');const eb=fs.readFileSync('data/energy.bin'),EN=loadEnergy(eb.buffer.slice(eb.byteOffset,eb.byteOffset+eb.length));const rec=(f,k)=>refineEnergy(EN,recognize(M,planes(f,FW,FH,4,g.w),g,k),f,FW,FH,g);
const [part,parts,N]=[+process.argv[2],+process.argv[3],+process.argv[4]],lang=process.argv[5]||'pt';
const b=fs.readFileSync(`data/model${TAG}.bin`),M=loadModel(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),ix=JSON.parse(fs.readFileSync('data/index.json')),ord=JSON.parse(fs.readFileSync('data/order.json')),sets=JSON.parse(fs.readFileSync('data/sets.json'));
const ser=Object.fromEntries(sets.map(s=>[s.id,s.serie.id]));let seed=7+part*977;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32},u=(a,b)=>a+(b-a)*rnd();
const FW=180,FH=240,g={x:25,y:29,w:130,h:182};
const pool=ord.map((k,i)=>i).filter(i=>['sv','me','swsh'].includes(ser[ix[ord[i]].s]));
let ok=0,ok3=0,nm=0,n=0,TT=0;const good=[],bad=[],neg=[],miss=[];
function noise(a){return (rnd()+rnd()+rnd()-1.5)*a}
function render(src){const o=new Uint8ClampedArray(FW*FH*4),sc=u(.88,1.06),r=u(-.06,.06),cx=FW/2+u(-6,6),cy=FH/2+u(-7,7),pj=()=>u(-4.5,4.5),c=Math.cos(r),s=Math.sin(r);
 const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const x=a*g.w/2*sc,y=b*g.h/2*sc;return[cx+x*c-y*s+pj(),cy+x*s+y*c+pj()]});
 const bg=[u(30,220),u(30,220),u(30,220)],gain=[u(.7,1.15),u(.7,1.1),u(.6,1.1)],gx=u(-.35,.35),gy=u(-.35,.35),off=u(0,35),hx=u(20,160),hy=u(30,210),hr=u(8,30),ha=rnd()<.6?u(80,230):0,ph=u(0,6),fo=rnd()<.4?u(10,35):0;
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){let U=.5,V=.5;for(let i=0;i<5;i++){const a=(1-U)*(1-V),b=U*(1-V),cc=U*V,d=(1-U)*V,ex=a*q[0][0]+b*q[1][0]+cc*q[2][0]+d*q[3][0]-x,ey=a*q[0][1]+b*q[1][1]+cc*q[2][1]+d*q[3][1]-y,xu=(1-V)*(q[1][0]-q[0][0])+V*(q[2][0]-q[3][0]),yu=(1-V)*(q[1][1]-q[0][1])+V*(q[2][1]-q[3][1]),xv=(1-U)*(q[3][0]-q[0][0])+U*(q[2][0]-q[1][0]),yv=(1-U)*(q[3][1]-q[0][1])+U*(q[2][1]-q[1][1]),D=xu*yv-xv*yu;U-=(ex*yv-ey*xv)/D;V-=(xu*ey-yu*ex)/D}
  const k=(y*FW+x)*4,l=1+gx*(x/FW-.5)*2+gy*(y/FH-.5)*2,gl=ha*Math.exp(-((x-hx)**2+(y-hy)**2)/hr**2);const ins=U>=0&&U<1&&V>=0&&V<1,o2=ins?((V*src.h|0)*src.w+(U*src.w|0))*3:0;
  for(let z=0;z<3;z++)o[k+z]=((ins?src.d[o2+z]+fo*Math.sin(ph+U*9+V*7+z*2):bg[z]+12*Math.sin(x*.3+y*.1))*gain[z]*l+off)*.9+gl+noise(22);o[k+3]=255}
 return o}
// grupos: pt/en = amostra antiga; ene = energias basicas; pro = promos e kits; gal = galerias
const pos=new Map(ord.map((k,i)=>[k,i])),o1=JSON.parse(fs.readFileSync('data/order-v1.json')),SR=Object.fromEntries(sets.map(s=>[s.id,s]));
const T=[['fogo','fire'],['agua','water'],['grama','planta','grass'],['raios','lightning'],['psiquica','psychic'],['luta','fighting'],['escuridao','darkness'],['metal'],['fada','fairy']];
const fd=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const ET=c=>{const n=fd(c.n);if(!/^energia (de )?\w+( basica)?$|^(basic )?\w+ energy$/.test(n))return null;const k=T.findIndex(w=>w.some(x=>n.includes(x)));return k<0?null:'E'+k};
const NM=c=>ET(c)||fd(c.n);
let src;if(lang=='pt'||lang=='en')src=JSON.parse(fs.readFileSync('samp/man.json'))[lang].map(i=>[pos.get(o1[i]),`samp/${lang}-${i}.webp`]);
else{const G={ene:c=>ET(c),pro:c=>/^(mep|svp|swshp|smp|xyp|m26|20\d\d|tk-|cel25cc)/.test(c.s)&&!ET(c),gal:c=>/tg$|gg$|sv$|^sma|^sm115|^30th-c/.test(c.s)&&c.s.length>4}[lang];src=ix.map((c,k)=>k).filter(k=>ix[k].i&&G(ix[k])).map(k=>{const c=ix[k],f=`fill/img/${(c.s=='30th-c'?'n-':'')+c.id.replace(/[^\w.-]/g,'_')}-${c.i}`;return [pos.get(k),c.i==1||!fs.existsSync(f)?k:f]})}
const mineS=src.filter((_,k)=>k%parts==part);const step=Math.max(1,mineS.length/N),pick=[];for(let q=0;q<Math.min(N,mineS.length);q++)pick.push(mineS[Math.floor(q*step)]);
const th=fs.readFileSync('data/thumbs.bin');
const im=await Promise.all(pick.map(async([i,f])=>{let sh=typeof f=='number'?sharp(th.subarray(f*16632,(f+1)*16632),{raw:{width:63,height:88,channels:3}}).resize(245,342,{kernel:'cubic'}):sharp(f).flatten({background:'#777'}).resize(245);const{data,info}=await sh.removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});return{i,d:data,w:info.width,h:info.height}}));
for(const s of im){if(!s)continue;n++;const f=render(s),t=performance.now(),R=rec(f,8);TT+=performance.now()-t;
 const id=x=>ix[ord[x.i]],w=ix[ord[s.i]],hit=R[0].i==s.i,mg=R[0].gap??R[0].s-(R.find(x=>NM(id(x))!=NM(id(R[0])))?.s??0);ok+=hit;ok3+=R.slice(0,4).some(x=>x.i==s.i);nm+=NM(id(R[0]))==NM(w);(NM(id(R[0]))==NM(w)?good:bad).push([R[0].s,mg]);if(!hit)miss.push(w.id+' '+w.n+' -> '+id(R[0]).id+' '+id(R[0]).n+' '+R[0].s.toFixed(2)+' rank'+(R.findIndex(x=>x.i==s.i)+1));
 // sem carta: fundo com blocos aleatorios
 if(n%3==0){const z=new Uint8ClampedArray(FW*FH*4);const bl=Array.from({length:9},()=>[u(0,FW),u(0,FH),u(15,90),u(15,90),u(0,255),u(0,255),u(0,255)]);for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){let c=[90,80,70];for(const q of bl)if(Math.abs(x-q[0])<q[2]&&Math.abs(y-q[1])<q[3])c=q.slice(4);for(let k=0;k<3;k++)z[(y*FW+x)*4+k]=c[k]+noise(20)}const r=rec(z,8);neg.push([r[0].s,r[0].gap??r[0].s-(r.find(x=>id(x).n!=id(r[0]).n)?.s??0)])}}
console.log(JSON.stringify({n,ok,ok3,nm,ms:TT/n|0,good,bad,neg,miss}));
