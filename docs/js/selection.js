// Communes gardées par la personne, sur cet appareil seulement : comparateur, dossier à imprimer, tableau et lien
import {$,el,bouton,fr,maj,de,euros,parM2,distance,duree,copier,telecharger,dire} from './outils.js?v=19';
import {E,F,EQ,BIEN,best,how,prixM2,vente,nomBien,ecart,foret,bois,lac,sentiers,mer,aeroport,ski} from './etat.js?v=19';
import {actifs,ecrireAdresse} from './criteres.js?v=19';
import {mensualite} from './pret.js?v=19';
const CLE='pied-a-ter-selection';
let tout={},titre='',revenir=()=>{},ouvrir=()=>{};
try{const t=JSON.parse(localStorage.getItem(CLE));if(t&&typeof t==='object')tout=t}catch(e){/* stockage refusé : la sélection dure le temps de la visite */}
const ids=()=>Array.isArray(tout[E.V?.id])?tout[E.V.id]:[];
const communes=()=>ids().map(i=>E.C.find(c=>c.id===i)).filter(Boolean);
export const nombre=()=>ids().length;
export function compter(){const n=nombre();document.querySelectorAll('.nbsel').forEach(b=>{b.textContent=n||'';b.hidden=!n})}
function ecrire(L){tout[E.V.id]=L;if(!L.length)delete tout[E.V.id];try{localStorage.setItem(CLE,JSON.stringify(tout))}catch(e){/* idem */}compter()}
export function ajouter(L){ecrire([...new Set([...ids(),...L.filter(i=>E.C.some(c=>c.id===i))])])}
function peindre(b,oui){b.setAttribute('aria-pressed',oui);b.classList.toggle('garde',oui);if(b.dataset.long)b.lastChild.textContent=oui?'Dans ma sélection':'Garder dans ma sélection'}
export function boutonGarder(c,court){
 const b=court?bouton('','rond',null,'marque'):bouton('Garder dans ma sélection','second',null,'marque');b.dataset.garde=c.id;
 if(court)b.setAttribute('aria-label',`Garder ${c.nom}`);else b.dataset.long=1;
 b.onclick=()=>{const L=ids(),oui=!L.includes(c.id);ecrire(oui?[...L,c.id]:L.filter(i=>i!==c.id));document.querySelectorAll(`[data-garde="${c.id}"]`).forEach(x=>peindre(x,oui));dire(oui?`${c.nom} ajouté à votre sélection`:`${c.nom} retiré de votre sélection`,0)};
 peindre(b,ids().includes(c.id));return b;
}

// --- Lignes du comparateur. sens : -1 si le plus petit est le mieux, 1 si c'est le plus grand, 0 si cela dépend de chacun
const trajet=c=>{const o=best(c)||c.o[0];return o?{g:E.G[o[0]],d:o[1],t:o[1]+E.G[o[0]].t}:null};
const nul={t:'Inconnu'},loin=t=>({t});
const LIGNES=()=>{const b=F.bien,M=BIEN[b].nom;return [
 ['Voiture et train',c=>{const x=trajet(c);return x?{t:duree(x.t),v:x.t,s:`${x.d} min puis ${x.g.t} min`}:loin('Plus d\'une heure de train')},-1],
 ['Gare',c=>{const x=trajet(c);return x?{t:x.g.nom,s:how(x.g)}:{t:''}},0],
 ['Trains le matin',c=>{const x=trajet(c);return x?{t:x.g.n+(x.g.n>1?' départs':' départ'),v:x.g.n}:{t:''}},1],
 [`Prix habituel, ${nomBien()}`,c=>{const v=vente(c);return v?{t:euros(v[2]*1000),v:v[2],s:`souvent ${fr(v[1])} à ${fr(v[3])} k€`}:nul},-1],
 [`Surface, ${nomBien()}`,c=>{const v=vente(c);return v?.[4]?{t:fr(v[4])+'\u00a0m²',v:v[4],s:v[5]?`terrain ${fr(v[5])} m²`:''}:nul},1],
 [`Prix au m², ${M}`,c=>{const p=prixM2(c);return p?{t:parM2(p),v:p}:nul},-1],
 E.pret&&['Mensualité estimée',c=>{const v=vente(c),m=v&&mensualite(v[2]*1000);return v?{t:euros(m),v:m,s:'pour ce prix habituel'}:nul},-1],
 ['Habitants',c=>({t:fr(c.pop||0)}),0],
 ['Écoles, commerces, santé',c=>{const s=EQ.filter((_,i)=>ecart(c.e[i])).map(x=>x[0]);return {t:`${EQ.length-s.length} sur ${EQ.length} sur place`,v:EQ.length-s.length,s:s.length?'sans '+s.join(', '):''}},1],
 ['Forêt publique',c=>{const f=foret(c);return f?{t:maj(distance(f.km)),v:f.km,s:f.nom}:loin('Plus de 40 km')},-1],
 ['Part boisée',c=>bois(c)!=null?{t:bois(c)+' %',v:bois(c)}:nul,1],
 ['Lac ou étang',c=>{const l=lac(c);return l?{t:maj(distance(l.km)),v:l.km,s:l.nom}:loin('Plus de 40 km')},-1],
 ['Sentiers balisés à 5 km ou moins',c=>sentiers(c)!=null?{t:fr(sentiers(c))+' km',v:sentiers(c)}:nul,1],
 E.C.some(c=>mer(c)!=null)&&['Mer',c=>mer(c)!=null?{t:maj(distance(mer(c))),v:mer(c)}:loin('Plus de 40 km'),-1],
 ['Aéroport',c=>{const a=aeroport(c,false);return a?{t:duree(a.min),v:a.min,s:a.nom}:loin('Plus de 2 h')},-1],
 E.C.some(c=>ski(c))&&['Station de ski',c=>{const s=ski(c);return s?{t:duree(s.min),v:s.min,s:s.nom}:loin('Plus de 2 h')},-1],
].filter(Boolean)};

function tableau(C){
 const t=el('table',null,'compare'),hd=el('thead'),bd=el('tbody'),h=el('tr'),coin=el('th','Critère');coin.scope='col';h.append(coin);t.append(el('caption',`Comparaison de ${C.length} ${C.length>1?'communes':'commune'}`,'sr'),hd,bd);hd.append(h);
 C.forEach(c=>{const x=el('th'),n=el('button',c.nom,'nom');x.scope='col';n.type='button';n.onclick=()=>ouvrir(c);const r=bouton('','rond',()=>{ecrire(ids().filter(i=>i!==c.id));dire(`${c.nom} retiré de votre sélection`,0);afficher();$('tselection').focus()},'croix');r.append(el('span',`Retirer ${c.nom}`,'sr'));const d=el('div');d.append(n,el('small',c.cp));x.append(d,r);h.append(x)});
 LIGNES().forEach(([nom,f,sens])=>{
  const r=el('tr'),th=el('th',maj(nom)),V=C.map(f),N=V.map(x=>x.v).filter(x=>x!=null),top=sens&&N.length>1&&Math.min(...N)<Math.max(...N)?(sens<0?Math.min(...N):Math.max(...N)):null;th.scope='row';r.append(th);
  V.forEach(x=>{const d=el('td',x.t),m=top!=null&&x.v===top;if(m){d.className='mieux';d.append(el('span',' (le mieux)','sr'))}if(x.s)d.append(el('small',x.s));r.append(d)});bd.append(r);
 });
 const z=el('div',null,'defile');z.tabIndex=0;z.setAttribute('role','region');z.setAttribute('aria-label','Tableau de comparaison, à faire défiler');z.append(t);return z;
}
// Version imprimée : une fiche par commune, lisible quel que soit leur nombre
function dossier(C){
 const D=el('div',null,'dossier');
 C.forEach(c=>{const a=el('article'),dl=el('dl');a.append(el('h3',`${c.nom} (${c.cp})`));LIGNES().forEach(([n,f])=>{const v=f(c),x=el('div'),d=el('dd',v.t);if(v.s)d.append(el('small',v.s));x.append(el('dt',maj(n)),d);dl.append(x)});a.append(dl);D.append(a)});return D;
}
export function afficher(){
 const S=$('selection'),C=communes(),h=el('h2','Ma sélection');h.id='tselection';h.tabIndex=-1;const ou=`autour ${de(E.V.nom)}, arrivée ${E.ARR[E.A].nom}`;
 const ailleurs=E.IDX.filter(v=>v.id!==E.V.id&&tout[v.id]?.length),A=ailleurs.length?el('p',null,'doux ailleurs'):null;
 if(A){A.append('Vous avez aussi gardé des communes autour ');ailleurs.forEach((v,i)=>{const a=el('a',de(v.nom));a.href='#'+v.id+'?vue=selection';if(i)A.append(i===ailleurs.length-1?' et ':', ');A.append(a)});A.append('.')}
 const haut=el('div',null,'teteselection');haut.append(bouton('Retour à la recherche','texte',()=>revenir(),'retour'),h);
 if(!C.length){S.replaceChildren(haut,el('p',`Gardez des villes et des villages ${ou} : touchez le signet à côté de leur nom, ils se comparent ici.`,'encart'),...A?[A]:[]);return}
 const champ=el('div',null,'champ'),z=el('div'),l=el('label','Titre du dossier'),q=el('input'),T=el('p',titre,'titredossier');l.htmlFor=q.id='titredossier';q.type='text';q.maxLength=80;q.autocomplete='off';q.placeholder='Par exemple : projet de Camille';q.value=titre;q.oninput=()=>{titre=q.value;T.textContent=titre;T.hidden=!titre};T.hidden=!titre;z.append(l,q);champ.append(z);
 const crit=actifs().map(x=>x.mot()),act=el('div',null,'actions');
 const lien=bouton('Copier le lien','second',()=>copier(adresse(true),lien,'Lien copié'),'lien');
 act.append(bouton('Imprimer le dossier','',()=>print(),'imprimer'),lien,bouton('Télécharger (CSV)','second',()=>exporter(C,'selection'),'fichier'),bouton('Tout retirer','texte',()=>{ecrire([]);afficher();$('tselection').focus()},'croix'));
 S.replaceChildren(haut,T,el('p',`${C.length} ${C.length>1?'communes':'commune'} ${ou}.${crit.length?' Critères\u00a0: '+crit.join(', ')+'.':''}`,'resume'),el('div',null,'rang'),tableau(C),dossier(C),
  el('p',`Le meilleur de chaque ligne est en gras. Temps du mardi 12 janvier 2027, sans stationnement ni attente. Prix médians des ventes de 2021 à 2025. Votre sélection reste sur cet appareil ; le lien la transmet à qui vous voulez.`,'doux petit'),...A?[A]:[]);
 S.querySelector('.rang').append(champ,act);
}
// Lien complet : ville, arrivée, critères et, au besoin, communes gardées
export function adresse(avec){const p=ecrireAdresse();if(avec)p.set('sel',ids().join('.'));return location.href.split('#')[0]+hachage(p)}
export function hachage(p,v=E.V.id,a=E.A?E.ARR[E.A].id:''){const q=p.toString();return '#'+v+(a?'-'+a:'')+(q?'?'+q:'')}
export function exporter(C,quoi){
 const H=['Commune','Code postal','Département','Habitants','Temps total, au plus (min)','Gare','Voiture, au plus (min)','Train (min)','Correspondances','Départs le matin',`Prix habituel, ${nomBien()} (€)`,'Surface habituelle (m²)','Terrain habituel (m²)','Prix au m² (€)','Équipements sur place','Forêt publique (km)','Nom de la forêt','Part boisée (%)','Lac (km)','Nom du lac','Sentiers balisés à 5 km (km)','Mer (km)','Route vers l\'aéroport, au plus (min)','Nom de l\'aéroport','Route vers le ski, au plus (min)','Nom de la station'];
 telecharger(`pied-a-ter-${E.V.id}-${quoi}.csv`,[H,...C.map(c=>{const x=trajet(c),v=vente(c)||[],f=foret(c),l=lac(c),a=aeroport(c,false),s=ski(c);return [c.nom,c.cp,c.dep,c.pop,x?.t,x?.g.nom,x?.d,x?.g.t,x?.g.corr,x?.g.n,v[2]&&v[2]*1000,v[4],v[5],prixM2(c),EQ.filter((_,i)=>!ecart(c.e[i])).length,f?.km,f?.nom,bois(c),l?.km,l?.nom,sentiers(c),mer(c),a?.min,a?.nom,s?.min,s?.nom]})]);
}
export function demarrer(r,o){revenir=r;ouvrir=o}
