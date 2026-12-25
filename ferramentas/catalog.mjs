import fs from 'fs';
const J=f=>JSON.parse(fs.readFileSync('data/'+f)),ix=J('index.json'),ord=J('order.json'),det=J('sets.json');
const enL=await (await fetch('https://api.tcgdex.net/v2/en/sets')).json(),en=Object.fromEntries(enL.map(s=>[s.id,s]));
const N={'Raras Incríveis':['Rara Incrível',4],'Rare Secreta':['Rara Secreta',6],'Shiny rara':['Rara Brilhante',4],'Shiny rara V':['Rara Brilhante V',5],'Shiny rara VMAX':['Rara Brilhante VMAX',5],'Brilhante Ultra Rara':['Ultra Rara Brilhante',5],'None':['Raridade não informada',0],'Futuristic Rare':['Rara Futurista',6],'Mega Attack Rare':['Rara Mega Ataque',5],'Pikachu Rare':['Rara Pikachu',5],'RGB Rare':['Rara RGB',6],'Hiper rara':['Hiper Rara',6],'Mega Hiper Raro':['Mega Hiper Rara',6],'ACE SPEC Raro':['Rara ACE SPEC',4],'Promo':['Promocional',3],'Comum':['Comum',1],'Incomum':['Incomum',2],'Rara':['Rara',3],'Rara Holo':['Rara Holo',3],'Rara Dupla':['Rara Dupla',4],'Rara Holo V':['Rara Holo V',4],'Rara Holo VMAX':['Rara Holo VMAX',4],'Rara Holo VSTAR':['Rara Holo VSTAR',4],'Rara Radiante':['Rara Radiante',4],'Ultra Rara':['Ultra Rara',5],'Arte Completa de Treinador':['Arte Completa de Treinador',5],'Ilustração Rara':['Ilustração Rara',5],'Ilustração Rara Especial':['Ilustração Rara Especial',6],'Rara Preto e Branco':['Rara Preto e Branco',6]};
const used=[...new Set(ix.map(c=>c.r))];for(const r of used)if(!N[r])throw r;
const SN={'Sword & Shield':'Espada e Escudo','Sun & Moon':'Sol e Lua','Trainer kits':'Kits de Treinador',"McDonald's Collection":'McDonald’s'};
const S=det.filter((s,k)=>det.findIndex(x=>x.id===s.id)===k&&ix.some(c=>c.s===s.id)).sort((a,b)=>b.releaseDate.localeCompare(a.releaseDate)),si=Object.fromEntries(S.map((s,i)=>[s.id,i]));
// Poucos pedidos por vez: muitos juntos falham em silêncio e os logotipos somem.
const has=async u=>{for(let k=0;k<4;k++){try{const r=await fetch(u,{method:'HEAD',signal:AbortSignal.timeout(8000)});if(r.ok)return true;if(r.status===404)return false}catch{}await new Promise(r=>setTimeout(r,300*(k+1)))}throw Error('sem resposta: '+u)};
// Sem logotipo em nenhum idioma: foto do pacote no TCGplayer.
const PH={me06:712099,'30th':696613};
const sets=Array(S.length);let nx=0;await Promise.all(Array.from({length:8},async()=>{while(nx<S.length){const k=nx++,s=S[k];let logo;for(const l of new Set([s.logo,`https://assets.tcgdex.net/pt/${s.serie.id}/${s.id}/logo`,en[s.id]?.logo,`https://assets.tcgdex.net/fr/${s.serie.id}/${s.id}/logo`]))if(l&&!logo&&await has(l+'.webp'))logo=l+'.webp';sets[k]={id:s.id,n:s.name,en:en[s.id]?.name,se:s.serie.id,sn:SN[s.serie.name]||s.serie.name,d:s.releaseDate,of:s.cardCount.official,ab:s.abbreviation?.official,logo,ph:logo?undefined:PH[s.id]}}}));
if(sets.filter(s=>s.logo).length<70)throw Error('logotipos sumiram');
const seen=new Set(ord),all=[...ord,...ix.map((_,i)=>i).filter(i=>!seen.has(i))];
const cards=all.map(i=>{const c=ix[i];return c.i==3?[si[c.s],c.l,c.n,used.indexOf(c.r),3,c.tp]:[si[c.s],c.l,c.n,used.indexOf(c.r),c.i]});
fs.writeFileSync('app/catalog.json',JSON.stringify({rar:used.map(r=>N[r]),sets,cards}));
console.log('sets',sets.length,'sem logo',sets.filter(s=>!s.logo).map(s=>s.id).join(),'cards',cards.length,fs.statSync('app/catalog.json').size);
