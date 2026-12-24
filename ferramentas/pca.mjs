import fs from 'fs';globalThis.OPT=JSON.parse(process.env.OPT||'{}');const TAG=process.env.TAG||'';const {planes,describe,DIM}=await import('../app/match.js');
const K=+process.argv[2]||96,W=63,H=88,B=fs.readFileSync('data/thumbs.bin'),ix=JSON.parse(fs.readFileSync('data/index.json'));
const keep=ix.map((x,i)=>i).filter(i=>ix[i].i),n=keep.length,D=new Float32Array(n*DIM),q=[0,0,W,0,W,H,0,H];
keep.forEach((k,i)=>describe(planes(B.subarray(k*W*H*3,(k+1)*W*H*3),W,H,3,W),q,D.subarray(i*DIM,(i+1)*DIM)));
const mean=new Float32Array(DIM);for(let i=0;i<n;i++)for(let j=0;j<DIM;j++)mean[j]+=D[i*DIM+j]/n;
for(let i=0;i<n;i++)for(let j=0;j<DIM;j++)D[i*DIM+j]-=mean[j];
let V=new Float32Array(K*DIM).map(()=>Math.random()-.5);
const orth=()=>{for(let a=0;a<K;a++){const x=V.subarray(a*DIM,(a+1)*DIM);for(let b=0;b<a;b++){const y=V.subarray(b*DIM,(b+1)*DIM);let t=0;for(let j=0;j<DIM;j++)t+=x[j]*y[j];for(let j=0;j<DIM;j++)x[j]-=t*y[j]}let s=0;for(const z of x)s+=z*z;s=1/Math.sqrt(s);for(let j=0;j<DIM;j++)x[j]*=s}};
orth();const S=Math.ceil(n/5000);
for(let it=0;it<9;it++){const U=new Float32Array(K*DIM);const last=it==8;for(let i=it%S;i<n;i+=S){const d=D.subarray(i*DIM,(i+1)*DIM);for(let k=0;k<K;k++){const o=k*DIM;let t=0;for(let j=0;j<DIM;j++)t+=d[j]*V[o+j];for(let j=0;j<DIM;j++)U[o+j]+=t*d[j]}}V=U;orth()}
const C=new Int8Array(n*K);
for(let i=0;i<n;i++){const p=new Float32Array(K);let m=0;for(let k=0;k<K;k++){let t=0;for(let j=0;j<DIM;j++)t+=D[i*DIM+j]*V[k*DIM+j];p[k]=t;m=Math.max(m,Math.abs(t))}for(let k=0;k<K;k++)C[i*K+k]=Math.round(p[k]/m*127)}
fs.writeFileSync(`data/model${TAG}.bin`,Buffer.concat([Buffer.from(new Uint32Array([n,K]).buffer),Buffer.from(mean.buffer),Buffer.from(V.buffer),Buffer.from(C.buffer)]));
fs.writeFileSync('data/order.json',JSON.stringify(keep));console.log(n,K,fs.statSync(`data/model${TAG}.bin`).size);
