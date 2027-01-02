// Panneau des filtres : relie les champs de index.html (data-k) aux réglages F, dessine les curseurs à deux poignées, s'ouvre en plein écran sur mobile et en tiroir sur tablette
import {$,el,fr,bouton,grand,lieux,ico,maj} from './outils.js?v=22';
import {E,F,DEFAUTS,PIECES,avecPrix,sansVentes,nomBien,vente,mer,bois,ski} from './etat.js?v=22';
import {PLAGES,trouver,actifs,retirer,toutRetirer,neuf} from './criteres.js?v=22';
let lancer=()=>{};

// --- Curseur à deux poignées, avec deux champs pour saisir un montant exact
const curseurs={};
function creer(boite){
 const k=boite.dataset.plage,P=PLAGES[k],n=P.pas.length,f=el('fieldset',null,'plage'),lg=el('legend',P.nom),dit=el('output',null,'valeur'),tete=el('div',null,'ligne2'),barres=el('div',null,'barres'),piste=el('div',null,'double'),plein=el('i'),bas=el('input'),haut=el('input'),bornes=el('div',null,'bornes');
 barres.setAttribute('aria-hidden','true');barres.append(...P.pas.map(()=>el('i')));dit.setAttribute('aria-hidden','true');
 const C=[bas,haut].map((r,j)=>{
  const nom=j?'maximum':'minimum';r.type='range';r.min=0;r.max=n;r.step=1;r.setAttribute('aria-label',`${P.nom}, ${nom}`);
  const l=el('label'),t=el('input');t.type='text';t.inputMode='numeric';t.autocomplete='off';t.placeholder='Libre';l.append(el('span',maj(nom)+` (${P.unite})`),t);bornes.append(l);
  r.addEventListener('input',()=>{
   // Une poignée ne dépasse jamais l'autre
   const a=+bas.value,b=+haut.value;if(j&&b<=a)haut.value=a+1;if(!j&&a>=b)bas.value=b-1;
   F[k][j]=j?(+haut.value===n?null:P.pas[+haut.value]):(+bas.value===0?null:P.pas[+bas.value]);lancer();
  });
  t.addEventListener('change',()=>{const v=parseInt(t.value.replace(/\D/g,''),10);F[k][j]=v>0?v:null;const [x,y]=F[k];if(x!=null&&y!=null&&x>y)F[k]=[y,x];lancer()});
  return {r,t};
 });
 const rail=el('span');rail.append(plein);piste.append(rail,bas,haut);tete.append(dit);f.append(lg,tete,barres,piste,bornes);boite.replaceWith(f);
 const rang=(v,j)=>{if(v==null)return j?n:0;let i=0;while(i<n-1&&P.pas[i+1]<=v)i++;if(j&&P.pas[i]<v)i++;return j?Math.max(1,i):Math.min(n-1,i)};
 curseurs[k]={f,maj(ok){
  const [a,b]=F[k],i=rang(a,0),j=rang(b,1);bas.value=i;haut.value=j;
  plein.style.left=i/n*100+'%';plein.style.right=(1-j/n)*100+'%';
  // Les deux poignées réunies au bout : celle du bas passe devant pour rester attrapable
  bas.style.zIndex=i>n/2?2:1;
  bas.setAttribute('aria-valuetext',a==null?'Sans minimum':P.f(a));haut.setAttribute('aria-valuetext',b==null?'Sans maximum':P.f(b));
  C[0].t.value=a==null?'':fr(a);C[1].t.value=b==null?'':fr(b);
  dit.textContent=a==null&&b==null?'Sans limite':a!=null&&b!=null?`${P.f(a)} à ${P.f(b)}`:a!=null?`dès ${P.f(a)}`:`jusqu'à ${P.f(b)}`;
  [...C.map(c=>c.r),...C.map(c=>c.t)].forEach(x=>x.disabled=!ok);
  // Barres : combien de communes à chaque prix, une fois les autres critères appliqués
  const T=Array(n).fill(0);if(ok)trouver({sauf:k}).forEach(r=>{const v=P.val?.(r.c),e=P.etendue?P.etendue(r.c):v!=null&&[v,v];if(!e)return;const [x,y]=e.map(m=>P.pas.findLastIndex(p=>p<=m));for(let q=x;q<=y;q++)T[q]++});
  const max=Math.max(...T,1);[...barres.children].forEach((x,q)=>{x.style.height=T[q]?Math.max(6,T[q]/max*100)+'%':'0';x.className=q>=i&&q<j?'dans':''});
 }};
}

// --- Réglages -> champs
const jauges={t:v=>v>=80?'Sans limite':v+' min',bois:v=>v?`${v} % ou plus`:'Peu importe',sen:v=>v?`${v} km ou plus`:'Peu importe'};
export function remplir(){
 document.querySelectorAll('[data-k]').forEach(x=>{
  const k=x.dataset.k,v=F[k];
  if(x.type==='radio')x.checked=x.value===String(v);
  else if(x.type==='checkbox')x.checked=Array.isArray(v)?v.includes(+x.value):v;
  else{if(x.tagName==='SELECT'&&![...x.options].some(o=>o.value===String(v)))F[k]=typeof v==='number'?+x.options[0].value:'';x.value=F[k]}
  if(jauges[k]&&x.type==='range'){$('v-'+k).textContent=jauges[k](+x.value);x.setAttribute('aria-valuetext',jauges[k](+x.value));x.style.setProperty('--p',(x.value-x.min)/(x.max-x.min)*100+'%')}
 });
 const ok=avecPrix();
 document.querySelectorAll('input[name=pi]').forEach((x,i)=>{x.disabled=!ok;x.nextElementSibling.textContent=i?i===PIECES?i+'+':i:F.bien==='m'?'Toutes':'Tous'});
 Object.entries(curseurs).forEach(([,c])=>c.maj(ok));curseurs.ter.f.hidden=F.bien!=='m';
 // Communes masquées seulement parce que leur prix est inconnu
 let n=0;const P=['pi','bud','m2','surf','ter'];
 if(ok&&actifs().some(x=>P.includes(x.k[0]))){const g=P.map(k=>F[k]),pi=F.pi;F.pi=0;P.slice(1).forEach(k=>F[k]=[null,null]);n=trouver().filter(r=>!vente(r.c,F.bien,pi)).length;P.forEach((k,i)=>F[k]=g[i])}
 $('noteprix').textContent=!ok?'Les prix des ventes ne sont pas publiés en Alsace ni en Moselle.':`D'après les ventes de 2021 à 2025 pour ${F.bien==='m'?'une':'un'} ${nomBien()}. Le budget garde les communes où au moins une vente sur quatre est ${F.bud[0]==null?'sous votre maximum':F.bud[1]==null?'au-dessus de votre minimum':'sous votre maximum, et une sur quatre au-dessus de votre minimum'}.`+(E.C.some(sansVentes)?' Non publié en Alsace et en Moselle.':'')+(n?` Sans prix connu, donc masqués\u00a0: ${lieux(n)}.`:'');
 const A=actifs();document.querySelectorAll('[data-g]').forEach(g=>{const n=A.filter(x=>x.g===g.dataset.g).length,b=g.querySelector('.compte');b.textContent=n||'';b.hidden=!n;b.setAttribute('aria-label',`${n} ${n>1?'critères actifs':'critère actif'}`)});
 document.querySelectorAll('.nbcriteres').forEach(b=>{b.textContent=A.length;b.hidden=!A.length});
 document.querySelectorAll('.sans').forEach(b=>b.hidden=neuf());
}
// Ce qui change avec la ville : gares, départements, mer et ski quand il y en a
export function ville(){
 const opt=(t,v)=>{const o=el('option',t);o.value=v;return o};
 const D=[...new Set(E.C.map(c=>c.dep))].sort();$('dpt').replaceChildren(opt('Tous',''),...D.map(d=>opt(d,d)));$('dpt').closest('.champ').hidden=D.length<2;
 const a=f=>E.C.some(c=>f(c)!=null);$('mer').closest('.champ').hidden=!a(mer);
 const s=a(ski);$('ski').closest('.champ').hidden=!s;$('sansski').hidden=s;$('bois').closest('.regle').hidden=E.C.filter(c=>bois(c)!=null).length<E.C.length/2;
}
// Un critère sans données ici ne doit pas tout masquer : prix en Alsace, mer à Dijon, ski à Brest
export function nettoyer(){
 const a=f=>E.C.some(c=>f(c)!=null),vider=K=>K.forEach(k=>F[k]=structuredClone(DEFAUTS[k]));
 if(!avecPrix())vider(['pi','bud','m2','surf','ter']);if(!a(mer))vider(['mer']);if(!a(ski))vider(['ski']);if(!E.C.some(c=>c.dep===F.dpt))vider(['dpt']);
}
export function gares(){
 const opt=(t,v)=>{const o=el('option',t);o.value=v;return o};
 $('gare').replaceChildren(opt('Toutes les gares',''),...E.G.map((g,i)=>[g,i]).filter(x=>x[0].ok).sort((x,y)=>x[0].nom.localeCompare(y[0].nom,'fr')).map(([g,i])=>opt(g.nom,i)));
}

// --- Étiquettes des critères actifs, au-dessus de la liste
export function etiquettes(){
 const U=$('criteres'),A=actifs();U.hidden=!A.length;
 U.replaceChildren(...A.map((x,i)=>{const li=el('li'),b=bouton(x.mot(),'puce',()=>{retirer(x);lancer();const L=U.querySelectorAll('button');(L[Math.min(i,L.length-1)]||$('res')).focus()});b.append(ico('croix'));b.setAttribute('aria-label','Enlever\u00a0: '+x.mot());li.append(b);return li}));
}

// --- Ouverture : toujours visible sur grand écran, sinon boîte de dialogue
const autres=()=>document.querySelectorAll('.bandeau,#resultats,.carte,.texte,footer,.onglets,.evitement');
let source;
export function ouvrir(b){
 if(grand.matches){$('filtres').focus();return}
 source=b;const p=$('filtres');document.body.classList.add('tiroir');p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');autres().forEach(x=>x.inert=true);p.scrollTop=0;$('fermerfiltres').focus();
}
export function fermer(rendre=true){
 if(!document.body.classList.contains('tiroir'))return;
 document.body.classList.remove('tiroir');const p=$('filtres');p.removeAttribute('role');p.removeAttribute('aria-modal');autres().forEach(x=>x.inert=false);if(rendre)source?.focus();
}
export function demarrer(f){
 lancer=f;document.querySelectorAll('[data-plage]').forEach(creer);
 document.querySelectorAll('[data-k]').forEach(x=>x.addEventListener(x.type==='range'?'input':'change',()=>{
  const k=x.dataset.k,d=F[k];
  if(x.type==='checkbox')F[k]=Array.isArray(d)?[...document.querySelectorAll(`[data-k=${k}]:checked`)].map(y=>+y.value):x.checked;
  else F[k]=typeof d==='number'?+x.value:x.value;
  // Le prix d'une maison et celui d'un appartement n'ont rien à voir : les bornes repartent de zéro
  if(k==='bien'){F.pi=0;for(const q of ['bud','m2','surf','ter'])F[q]=[null,null]}
  lancer();
 }));
 document.querySelectorAll('.sans').forEach(b=>b.addEventListener('click',()=>{toutRetirer();lancer();if(document.activeElement===document.body||document.activeElement.hidden)(b.closest('#filtres')?$('filtres'):$('res')).focus({preventScroll:true})}));
 $('fermerfiltres').addEventListener('click',()=>fermer());grand.addEventListener('change',()=>fermer(false));
 $('voile').addEventListener('click',()=>fermer());
 // Le clavier reste dans le panneau tant qu'il est ouvert ; Échap le ferme
 $('filtres').addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('tiroir')){e.stopPropagation();fermer()}});
}
