// Les critères : une ligne par filtre. Ajouter un filtre, c'est ajouter une ligne ici et un champ dans index.html (data-k).
// k : réglage(s) remis à zéro quand on retire le critère ; g : groupe du panneau ; on : actif ? ; ok : la commune convient ? ; non : pourquoi elle ne convient pas ; mot : étiquette
import {fr,euros,parM2,distance,duree,maj} from './outils.js?v=22';
import {E,F,DEFAUTS,PIECES,EQ,best,total,vente,prixM2,nomBien,ecart,foret,bois,lac,sentiers,mer,aeroport,ski} from './etat.js?v=22';
const m2=n=>fr(n)+'\u00a0m²';
const entre=(v,[a,b])=>v!=null&&(a==null||v>=a)&&(b==null||v<=b);
const pose=([a,b])=>a!=null||b!=null;
export const borne=([a,b],f)=>a!=null&&b!=null?`${f(a)} à ${f(b)}`:a!=null?`${f(a)} ou plus`:`${f(b)} ou moins`;
const tailles=[['Moins de 2 000 habitants',0,1999],['2 000 à 10 000 habitants',2000,10000],['Plus de 10 000 habitants',10001,1e9]];
const connu=c=>vente(c)?'':`Moins de 5 ventes connues pour ${F.bien==='m'?'une':'un'} ${nomBien()}.`;
// Budget : au moins une vente sur quatre sous le maximum, et une sur quatre au-dessus du minimum (1er et 3e quarts)
const quarts=c=>{const v=vente(c);return v&&[v[1]*1000,v[3]*1000]};
const sous=c=>F.bud[1]==null||quarts(c)[0]<=F.bud[1],dessus=c=>F.bud[0]==null||quarts(c)[1]>=F.bud[0];
// Quand le prix habituel sort du budget, ce qui fait garder la commune
export function quart(c){
 const v=vente(c),[a,b]=F.bud;if(!v)return '';
 if(b!=null&&v[2]*1000>b&&sous(c))return `1 vente sur 4 à ${euros(v[1]*1000)} ou moins`;
 return a!=null&&v[2]*1000<a&&dessus(c)?`1 vente sur 4 à ${euros(v[3]*1000)} ou plus`:'';
}
// Curseurs à deux poignées : valeurs possibles et lecture de la commune. etendue : du premier au dernier prix, pour les barres
export const PLAGES={
 bud:{nom:'Budget',unite:'€',etendue:quarts,f:euros,pas:[0,50,75,100,125,150,175,200,225,250,275,300,325,350,375,400,450,500,550,600,700,800,1000,1200].map(x=>x*1000)},
 m2:{nom:'Prix au m²',unite:'€/m²',val:c=>prixM2(c),f:parM2,pas:[0,750,1000,1250,1500,1750,2000,2250,2500,2750,3000,3250,3500,3750,4000,4500,5000,5500,6000,7000,8000,10000]},
 surf:{nom:'Surface habitable',unite:'m²',val:c=>vente(c)?.[4]??null,f:m2,pas:[0,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,180,200]},
 ter:{nom:'Surface du terrain',unite:'m²',val:c=>F.bien==='m'?vente(c)?.[5]??null:null,f:m2,pas:[0,100,200,300,400,500,600,700,800,900,1000,1250,1500,1750,2000,2500,3000,5000]},
};
const plage=(k,g,verbe)=>({k:[k],g,on:()=>pose(F[k])&&(k!=='ter'||F.bien==='m'),ok:c=>entre(PLAGES[k].val(c),F[k]),non:c=>{const v=PLAGES[k].val(c);return v==null?(k==='m2'?'Prix au m² inconnu.':connu(c)):`${verbe} ${PLAGES[k].f(v)}, ${F[k][0]!=null&&v<F[k][0]?'sous votre minimum':'au-dessus de votre maximum'}.`},mot:()=>borne(F[k],PLAGES[k].f)});
const autour=(k,g,lit,nom)=>({k:[k],g,on:()=>F[k]!=='',ok:c=>{const v=lit(c);return v!=null&&v<=+F[k]},non:c=>{const v=lit(c);return `${nom} ${v==null?'trop loin':'à '+distance(v)}.`},mot:()=>`${nom} à ${F[k]} km ou moins`});
export const CRIT=[
 {k:['car'],g:'trajet',on:()=>F.car<20,mot:()=>`${F.car} min de voiture au plus`},
 {k:['gare'],g:'trajet',on:()=>F.gare!=='',mot:()=>'Gare\u00a0: '+E.G[+F.gare]?.nom},
 {k:['dir'],g:'trajet',on:()=>F.dir,mot:()=>'Trains directs'},
 {k:['dep'],g:'trajet',on:()=>F.dep>0,ok:(c,i)=>E.G[i].n>=F.dep,non:(c,i)=>`${E.G[i].n} ${E.G[i].n>1?'départs':'départ'} le matin seulement.`,mot:()=>`${F.dep} départs le matin ou plus`},
 {k:['pi'],g:'bien',on:()=>F.pi>0,ok:c=>!!vente(c),non:connu,mot:()=>maj(nomBien(2))},
 {k:['bud'],g:'bien',on:()=>pose(F.bud),ok:c=>!!vente(c)&&sous(c)&&dessus(c),non:c=>!vente(c)?connu(c):`Moins d'un quart des ventes à ${sous(c)?`${euros(F.bud[0])} ou plus`:`${euros(F.bud[1])} ou moins`}.`,mot:()=>borne(F.bud,euros)},
 plage('m2','bien','Prix\u00a0:'),
 {...plage('surf','bien','Surface habituelle\u00a0:'),mot:()=>borne(F.surf,m2)},
 {...plage('ter','bien','Terrain habituel\u00a0:'),mot:()=>'Terrain\u00a0: '+borne(F.ter,m2)},
 {k:['pop'],g:'commune',on:()=>F.pop.length>0,ok:c=>F.pop.some(i=>c.pop>=tailles[i][1]&&c.pop<=tailles[i][2]),non:c=>`${fr(c.pop)} habitants.`,mot:()=>F.pop.map(i=>tailles[i][0]).join(', ').replace(/ habitants, /g,', ')},
 {k:['dpt'],g:'commune',on:()=>F.dpt!=='',ok:c=>c.dep===F.dpt,non:c=>`Dans le département ${c.dep}.`,mot:()=>'Département '+F.dpt},
 ...EQ.map(([nom],i)=>({k:['eq',i],g:'commune',on:()=>F.eq.includes(i),ok:c=>ecart(c.e[i])<=F.loin,non:c=>`${maj(nom)} à ${ecart(c.e[i])} km.`,mot:()=>maj(nom)+(F.loin?` à ${F.loin} km ou moins`:'')})),
 autour('foret','nature',c=>foret(c)?.km,'Forêt publique'),
 {k:['bois'],g:'nature',on:()=>F.bois>0,ok:c=>bois(c)>=F.bois,non:c=>bois(c)==null?'Part de bois inconnue.':`${bois(c)} % de bois.`,mot:()=>`${F.bois} % de bois ou plus`},
 autour('lac','nature',c=>lac(c)?.km,'Lac ou étang'),
 {k:['sen'],g:'nature',on:()=>F.sen>0,ok:c=>sentiers(c)>=F.sen,non:c=>`${sentiers(c)??0} km de sentiers balisés autour.`,mot:()=>`${F.sen} km de sentiers ou plus`},
 autour('mer','nature',mer,'Mer'),
 {k:['aero'],g:'acces',on:()=>F.aero!=='',ok:c=>aeroport(c)?.min<=+F.aero,non:c=>aeroport(c)?`Aéroport à ${duree(aeroport(c).min)}.`:'Aéroport à plus de 2 h.',mot:()=>`${F.grand?'Grand aéroport':'Aéroport'} à ${duree(+F.aero)} ou moins`},
 {k:['ski'],g:'acces',on:()=>F.ski!=='',ok:c=>ski(c)?.min<=+F.ski,non:c=>ski(c)?`Ski à ${duree(ski(c).min)}.`:'Ski à plus de 2 h.',mot:()=>`Ski à ${duree(+F.ski)} ou moins`},
];
export const actifs=()=>CRIT.filter(x=>x.on());
export function retirer(x){if(x.k[0]==='eq')F.eq=F.eq.filter(i=>i!==x.k[1]);else x.k.forEach(k=>F[k]=structuredClone(DEFAUTS[k]))}
// Tout sauf le temps total, qui est toujours réglé
export function toutRetirer(){const t=F.t;Object.assign(F,structuredClone(DEFAUTS));F.t=t}
export const neuf=()=>!actifs().length&&F.bien==='m'&&!F.loin&&!F.grand;

// Communes qui conviennent ; « sauf » ignore un critère, pour les barres des curseurs
export function trouver({T=total(),sauf,q=E.q}={}){
 const A=actifs().filter(x=>x.ok&&x.k[0]!==sauf),L=[];
 E.C.forEach(c=>{const o=best(c);if(!o)return;const t=o[1]+E.G[o[0]].t;if(t<=T&&(!q||c.key.includes(q))&&A.every(x=>x.ok(c,o[0])))L.push({c,i:o[0],d:o[1],t})});return L;
}
// Pourquoi une commune n'est pas dans la liste
export function motif(c){
 const o=best(c);
 if(!o){
  const L=F.gare===''?c.o:c.o.filter(([i])=>i===+F.gare);
  if(!L.length)return 'Cette gare est à plus de 20 min de voiture.';
  if(F.dir&&!L.some(([i])=>E.G[i].corr===0))return 'Pas de train direct.';
  return `Pas de gare à ${F.car} min de voiture ou moins avec ces critères.`;
 }
 const x=actifs().find(x=>x.ok&&!x.ok(c,o[0]));if(x)return x.non(c,o[0]);
 return o[1]+E.G[o[0]].t>total()?`Plus long que vos ${F.t} min.`:'Ne correspond pas au nom cherché.';
}

// Adresse partageable : seuls les réglages modifiés y figurent
export function ecrireAdresse(){
 const p=new URLSearchParams();
 for(const [k,d] of Object.entries(DEFAUTS)){
  const v=F[k];if(JSON.stringify(v)===JSON.stringify(d))continue;
  if(k==='gare'){const g=E.G[+v];if(g)p.set(k,g.nom);continue}
  p.set(k==='pi'?'pieces':k,Array.isArray(v)?(Array.isArray(d)&&d.length===2?v.map(x=>x??'').join('-'):v.join('.')):v===true?'1':v);
 }
 return p;
}
export function lireAdresse(p){
 Object.assign(F,structuredClone(DEFAUTS));const n=(k,a,b)=>{const v=Number(p.get(k));return p.get(k)!==null&&Number.isFinite(v)&&v>=a&&v<=b?v:DEFAUTS[k]};
 F.t=Math.round(n('t',20,80)/5)*5;F.car=[5,10,15,20].includes(n('car',5,20))?n('car',5,20):20;F.dep=n('dep',0,99);F.loin=n('loin',0,10);F.bois=n('bois',0,60);F.sen=n('sen',0,100);
 F.bien=p.get('bien')==='a'?'a':'m';
 // « pi » : liens d'avant la séparation des petites maisons, où 1 voulait dire « 3 pièces et moins »
 const avant=Math.trunc(n('pi',0,4));F.pi=p.has('pieces')?Math.trunc(n('pieces',0,PIECES)||0):avant&&F.bien==='m'?avant+2:avant;
 F.dir=p.get('dir')==='1';F.grand=p.get('grand')==='1';
 for(const k of ['bud','m2','surf','ter']){const m=/^(\d{0,8})-(\d{0,8})$/.exec(p.get(k)||'');if(m)F[k]=[m[1]?+m[1]:null,m[2]?+m[2]:null]}
 for(const [k,max] of [['eq',EQ.length],['pop',tailles.length]])F[k]=[...new Set((p.get(k)||'').split('.').filter(x=>/^\d$/.test(x)).map(Number))].filter(x=>x<max);
 for(const k of ['foret','lac','mer','aero','ski'])if(/^\d{1,3}$/.test(p.get(k)||''))F[k]=String(+p.get(k));
 if(/^\w{2,3}$/.test(p.get('dpt')||''))F.dpt=p.get('dpt');
 return p.get('gare')||'';// le nom de la gare devient un rang une fois la ville chargée
}
