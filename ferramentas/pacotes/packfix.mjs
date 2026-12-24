import fs from 'fs';
let R=[];for(let i=0;i<8;i++)R.push(...JSON.parse(fs.readFileSync(`packs/refs-${i}.json`)));
const M={657875:[[83,93,403,680],[252,158,572,747],[420,225,742,817],[583,293,917,908]],649711:[[543,88,867,678],[407,155,728,743],[273,222,595,813],[138,290,475,903]],512831:[[543,92,867,678],[407,157,728,745],[272,223,595,813],[138,292,473,907]]};
const by={};R.forEach(r=>(by[r.f]??=[]).push(r));const out=[];
for(const [f,L] of Object.entries(by)){const id=parseInt(f);if(M[id]){const B=M[id].map(([a,b,c,d])=>[a,b,c-a,d-b]);B.forEach((b,i)=>out.push({g:L[0].g,d:L[0].d,f,b,s:1,k:'bun',hid:B.slice(0,i)}));continue}
 if(L[0].k=='bun'&&L[0].d<'2019-08-20'&&id!=267044){ // SM em escadinha: a da direita fica na frente
  if(L.reduce((a,b)=>a+b.s,0)/L.length<.5){console.log('fora',L[0].g);continue}
  for(const r of L)r.hid=L.filter(q=>q.b[0]>r.b[0]+10).map(q=>q.b)}
 out.push(...L)}
const C=JSON.parse(fs.readFileSync('app/catalog.json')).sets,nz=s=>s.toLowerCase().replace(/^[a-z]*\d*(\.\d)?: |^sm - |^swsh\d+: |&/g,m=>m=='&'?' ':'').replace(/[^a-z0-9]+/g,' ').trim();
const X={'sword shield base set':'swsh1','scarlet violet base set':'sv01','scarlet violet 151':'sv03.5','sm base set':'sm1','pokemon go':'swsh10.5',celebrations:'cel25','mega evolution':'me01','30th celebration':'30th'};
const miss=new Set();for(const r of out){const n=nz(r.g);r.set=X[n]||C.find(s=>s.en&&nz(s.en)==n)?.id;if(!C.some(s=>s.id==r.set)){miss.add(r.g+'|'+n+'|'+r.set);r.set=null}}
console.log('sem par',[...miss]);const ok=out.filter(r=>r.set);fs.writeFileSync('packs/refs.json',JSON.stringify(ok));
const cov={};ok.forEach(r=>cov[r.set]=(cov[r.set]||0)+1);console.log(ok.length,cov);console.log('sem embalagem',C.filter(s=>/^(sv|me|swsh|sm|30)/.test(s.id)&&!cov[s.id]).map(s=>s.id+' '+s.n).join('; '));
