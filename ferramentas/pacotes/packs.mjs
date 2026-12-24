import fs from 'fs';
const G=JSON.parse(fs.readFileSync('packs/groups.json')).results;console.log('grupos',G.length,G.slice(0,3));
const L=G.filter(g=>g.publishedOn>'2011-01');let i=0;const out=[];
await Promise.all(Array.from({length:6},async()=>{while(i<L.length){const g=L[i++];try{const r=await fetch(`https://tcgcsv.com/tcgplayer/3/${g.groupId}/products`,{headers:{'User-Agent':'card-catalog/1.0'},signal:AbortSignal.timeout(20000)});if(!r.ok){console.log(g.name,r.status);continue}for(const p of (await r.json()).results)if(/booster pack|sleeved|blister|art bundle/i.test(p.name)&&!/case|box of|display/i.test(p.name))out.push({g:g.name,d:g.publishedOn.slice(0,10),id:p.productId,n:p.name,u:p.imageUrl,c:p.imageCount})}catch(e){console.log(g.name,String(e))}}}));
fs.writeFileSync('packs/list.json',JSON.stringify(out));console.log('produtos',out.length);
out.filter(p=>/booster pack|art bundle/i.test(p.n)).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,60).forEach(p=>console.log(p.d,'|',p.g,'|',p.n,'|',p.id,p.c));
