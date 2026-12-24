import fs from 'fs';
const B='https://api.tcgdex.net/v2/pt/';
const g=async p=>{for(let i=0;i<3;i++){try{const r=await fetch(B+p,{signal:AbortSignal.timeout(25000)});if(r.ok)return await r.json()}catch(e){}}console.log('FAIL',p);return null};
export const pool=async(a,n,f)=>{const o=[];let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<a.length){const k=i++;o[k]=await f(a[k],k)}}));return o};
const [sets,rar]=await Promise.all([g('sets'),g('rarities')]);
const [det,rl]=await Promise.all([pool(sets,10,s=>g('sets/'+encodeURIComponent(s.id))),pool(rar,6,r=>g('cards?rarity='+encodeURIComponent('eq:'+r)))]);
const R={};rar.forEach((r,i)=>{console.log(r,rl[i]?.length);for(const c of rl[i]||[])R[c.id]=r});
fs.writeFileSync('data/sets.json',JSON.stringify(det.filter(Boolean)));fs.writeFileSync('data/rar.json',JSON.stringify(R));
const S={};for(const d of det){if(!d)continue;const x=S[d.serie.id]??={sets:0,cards:0,img:0,rar:0};x.sets++;for(const c of d.cards){x.cards++;x.img+=!!c.image;x.rar+=c.id in R}}
console.table(S);
