// Point d'entrée : ville, liste, vues (liste, carte, sélection), adresse de la page
import {$,el,plat,de,fr,lieux,bouton,lire,calme,moyen,dire,montrer,copier} from './outils.js?v=22';
import {E,F,DEFAUTS,total,how,departs,plageMatin,vente,prixM2,foret,lac,sentiers,mer,aeroport,ski} from './etat.js?v=22';
import {trouver,actifs,retirer,toutRetirer,neuf,ecrireAdresse,lireAdresse} from './criteres.js?v=22';
import * as panneau from './panneau.js?v=22';
import * as carte from './carte.js?v=22';
import * as choix from './selection.js?v=22';
import * as pret from './pret.js?v=22';
import {etiquette,faits,fiche,apercu} from './fiche.js?v=22';
const PREMIERES=10,PAGE=20;// communes montrées d'abord, puis à chaque « Voir plus »
let shown=PREMIERES,retour=null,tour=0;

// Tris : valeur d'une ligne, et sens (-1 : du plus grand au plus petit). Les valeurs inconnues vont à la fin.
const TRIS={t:['Temps total',r=>r.t],d:['Temps de voiture',r=>r.d],prix:['Prix habituel du bien',r=>vente(r.c)?.[2]],m2:['Prix au m²',r=>prixM2(r.c)],surf:['Surface habituelle',r=>vente(r.c)?.[4],-1],ter:['Terrain habituel',r=>vente(r.c)?.[5],-1],pop:['Nombre d\'habitants',r=>r.c.pop,-1],foret:['Forêt la plus proche',r=>foret(r.c)?.km],lac:['Lac le plus proche',r=>lac(r.c)?.km],sen:['Sentiers balisés',r=>sentiers(r.c),-1],mer:['Mer la plus proche',r=>mer(r.c)],aero:['Aéroport le plus proche',r=>aeroport(r.c)?.min],ski:['Ski le plus proche',r=>ski(r.c)?.min],nom:['Nom',()=>0]};
const titre=()=>{const T=total(),n=E.rows.length;return `${n?lieux(n):'Aucune ville, aucun village'} ${T<999?`à ${T}\u00a0min ou moins ${de(E.ARR[E.A].nom)}`:F.gare!==''?'autour de cette gare':`autour ${de(E.V.nom)}`}`};

function arret(r){
 const li=el('li',null,r.c===E.dernier?'choisi':''),d=el('div'),b=el('button',r.c.nom,'nom');b.type='button';b.onclick=()=>choisir(r.c,b);
 d.append(b,el('small','Gare '+de(E.G[r.i].nom)),el('small',`${r.d} min de voiture, ${E.G[r.i].t} min de train, ${how(E.G[r.i])}`),faits(r.c));
 // La commune survolée dans la liste se voit sur la carte
 li.onmouseenter=b.onfocus=()=>carte.teinte(r.c,true);li.onmouseleave=b.onblur=()=>carte.teinte(r.c);
 const f=el('div',null,'fin');f.append(etiquette(r.t),choix.boutonGarder(r.c,true));li.append(el('i'),d,f);return li;
}
function liste(){
 const n=E.rows.length;$('res').textContent=titre();$('compte').textContent=n?lieux(n):'Aucun résultat';$('voir').textContent=n?`Voir ${fr(n)} résultat${n>1?'s':''}`:'Aucun résultat';
 const I=$('info');I.hidden=F.gare==='';
 if(F.gare!==''){const x=E.G[+F.gare];I.replaceChildren(el('strong','Gare '+de(x.nom)),el('div',`${x.t} min jusqu'à ${E.ARR[E.A].nom}, ${how(x)}, ${departs(x)}.`),bouton('Voir toutes les gares','second',()=>{F.gare='';lancer();$('res').focus()}))}
 const L=$('ligne'),d=el('li',null,'depart'),t=el('div');t.append(el('b',E.ARR[E.A].nom),el('small','Votre arrivée. Puis du plus proche au plus loin.'));d.append(el('i'),t);
 L.classList.toggle('libre',E.tri!=='t');L.hidden=!n;L.replaceChildren(d,...E.rows.slice(0,shown).map(arret));
 const reste=n-shown,k=Math.min(PAGE,reste);$('suite').hidden=reste<=0;L.classList.toggle('coupee',reste>0);$('montrees').textContent=`${fr(shown)} communes affichées sur ${fr(n)}`;$('more').textContent=`Voir ${k} commune${k>1?'s':''} de plus`;
 $('exporter').hidden=!n;$('vide').hidden=!!n;if(!n)secours();
}
// Aucun résultat : on dit pourquoi, puis quoi faire
function secours(){
 const b=$('elargir'),T=total(),P=$('pourquoi'),mieux=trouver({T:999});
 if(E.q&&!mieux.length&&trouver({T:999,q:''}).length){
  P.textContent=`«\u00a0${$('q').value.trim()}\u00a0» ne correspond à aucune ville ni aucun village avec ces critères. C'est peut-être à plus de 20 min d'une gare.`;b.textContent='Effacer le nom';b.onclick=()=>{$('q').value='';lancer();$('q').focus()};return;
 }
 if(mieux.length){
  const m=Math.min(...mieux.map(r=>r.t)),T2=Math.min(80,Math.ceil(m/5)*5),n=mieux.filter(r=>T2>=80||r.t<=T2).length;
  P.textContent=`Rien à ${T} min ou moins avec ces critères. ${T2>=80?'Sans limite de temps':`À ${T2} min`}, il y en a ${n}.`;
  b.textContent=T2>=80?'Enlever la limite':`Passer à ${T2} min`;b.onclick=()=>{F.t=T2;lancer();$('res').focus()};return;
 }
 // Quel critère bloque le plus ?
 const avant=structuredClone(F);let top;
 actifs().forEach(x=>{retirer(x);const n=trouver().length;Object.assign(F,structuredClone(avant));if(n&&(!top||n>top.n))top={x,n}});
 if(top){P.textContent=`Rien ne correspond à tous vos critères. Sans «\u00a0${top.x.mot()}\u00a0», il y en a ${top.n}.`;b.textContent='Enlever ce critère';b.onclick=()=>{retirer(top.x);lancer();$('res').focus()};return}
 P.textContent='Rien ne correspond à tous vos critères. Enlevez-en quelques-uns.';b.textContent='Tout effacer';b.onclick=()=>{toutRetirer();F.t=DEFAUTS.t;$('q').value='';lancer();$('res').focus()};
}

// --- Calcul, après chaque réglage
function lancer(){
 if(!E.C)return;carte.finir();E.q=plat($('q').value.trim());panneau.remplir();
 const [,val,sens=1]=TRIS[E.tri]||TRIS.t,cle=r=>{const v=val(r);return v==null?Infinity:v*sens};
 E.rows=trouver().sort((x,y)=>{const a=cle(x),b=cle(y);return (a===b?0:a<b?-1:1)||(E.tri==='nom'?0:x.t-y.t)||x.c.nom.localeCompare(y.c.nom,'fr')});
 E.par=new Map(E.rows.map(r=>[r.c,r]));shown=PREMIERES;
 fermer(false);fermerApercu();panneau.etiquettes();liste();carte.peindre();carte.legende();carte.viser();dire(titre());ecrire();
}
// L'adresse suit les réglages : on peut la garder ou l'envoyer. Écriture groupée : les navigateurs refusent plus de 200 changements en 10 s.
let plume;
const ecrire=()=>{clearTimeout(plume);plume=setTimeout(()=>history.replaceState(null,'',choix.hachage(ecrireAdresse())),250)};

// --- Fiche : remplace la liste, « Retour » remet le focus et la position
function ouvrirFiche(c){
 E.sel=E.dernier=c;$('fiche').replaceChildren(...fiche(c,{retour:()=>fermer(true),autour:i=>{fermer(false);F.gare=String(i);lancer();if(!moyen.matches)vue('carte');else{$('res').focus({preventScroll:true});montrer($('resultats'))}}}));
 $('liste').hidden=true;$('fiche').hidden=false;$('resultats').setAttribute('aria-labelledby','tfiche');carte.peindre();
}
function choisir(c,source){
 // Sur mobile, toucher la carte ouvre d'abord un aperçu
 if(!source&&!moyen.matches){voirApercu(c);return}
 if($('fiche').hidden||document.body.dataset.vue==='selection')retour={y:scrollY,source:!!source,vue:document.body.dataset.vue};
 fermerApercu();if(document.body.dataset.vue!=='liste')vue('liste');ouvrirFiche(c);
 $('tfiche').focus({preventScroll:true});montrer($('resultats'));
 // Depuis la liste, la carte montre tout le trajet ; depuis la carte, elle ne bouge pas
 if(moyen.matches)carte.tracer(c,source instanceof Element);
}
function fermer(rendre){
 if($('fiche').hidden)return;const c=E.sel;E.sel=null;carte.tracer(null);if(rendre)liste();$('fiche').hidden=true;$('fiche').replaceChildren();$('liste').hidden=false;$('resultats').setAttribute('aria-labelledby','res');carte.peindre();
 if(!rendre)return;
 if(retour?.vue==='carte'&&!moyen.matches){vue('carte');voirApercu(c);return}
 if(retour?.vue==='selection'){vue('selection');return}
 const k=E.rows.findIndex(r=>r.c===c),b=k>=0&&$('ligne').children[k+1]?.querySelector('button');
 if(retour?.source&&b){scrollTo({top:retour.y,behavior:'instant'});b.focus()}else{$('res').focus({preventScroll:true});montrer($('resultats'))}
}
function voirApercu(c){
 E.sel=c;$('apercu').replaceChildren(...apercu(c,()=>choisir(c,true),()=>{fermerApercu();$('map').focus()}));$('apercu').hidden=false;carte.peindre();carte.tracer(c);dire(`${c.nom}, aperçu en bas de la carte`);
}
function fermerApercu(){if($('apercu').hidden)return;$('apercu').hidden=true;$('apercu').replaceChildren();E.sel=null;carte.tracer(null);carte.peindre()}

// Clic sur le fond de la carte, ou Échap depuis la carte : plus de commune ni de gare choisie. Les critères restent.
function deselectionner(){
 if(!E.sel&&F.gare==='')return;
 const ouverte=!$('fiche').hidden&&moyen.matches;E.dernier=null;
 if(ouverte&&F.gare===''&&retour?.vue==='liste'){fermer(true);return}// comme « Retour » : chacun retrouve sa place dans la liste
 if(F.gare!==''){F.gare='';lancer()}else{fermer(false);fermerApercu();liste()}
 if(ouverte){$('res').focus({preventScroll:true});montrer($('resultats'))}
}

// --- Vues. Dès la tablette, la liste et la carte sont côte à côte.
let hauteur=0;
function vue(v){
 const B=document.body,avant=B.dataset.vue;if(avant==='liste'&&v!=='liste')hauteur=scrollY;
 B.dataset.vue=v;$('selection').hidden=v!=='selection';
 document.querySelectorAll('button[data-vue]').forEach(b=>{if(b.dataset.vue===v)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
 if(v==='selection'){choix.afficher();scrollTo({top:0,behavior:'instant'});$('tselection').focus({preventScroll:true})}
 else{carte.taille();if(v==='carte'){scrollTo({top:0,behavior:'instant'});if(E.sel&&!moyen.matches)carte.tracer(E.sel,true)}else if(avant!==v)scrollTo({top:hauteur,behavior:'instant'})}
}

// --- Gare d'arrivée : temps des gares, gares utilisables de chaque commune, zones et textes
function arrivee(id){
 const {G,C,ARR,V}=E;E.A=Math.max(0,ARR.findIndex(a=>a.id===id));const A=E.A,d=ARR[A].nom;$('arr').value=ARR[A].id;
 G.forEach(g=>{g.ok=!!g.a[A];[g.t,g.n,g.corr]=g.a[A]||[]});
 C.forEach(c=>c.o=c.toutes.filter(([i])=>G[i].ok).sort((x,y)=>x[1]*1.5+G[x[0]].t-y[1]*1.5-G[y[0]].t));
 if(F.gare!==''&&!G[+F.gare]?.ok)F.gare='';
 panneau.gares();panneau.nettoyer();carte.arriver();
 document.title=`${V.nom}, arrivée ${d} : à combien de minutes voulez-vous vivre ? | Pied-à-TER`;
 $('csv').href=`villes/${V.id}/communes${A?'-'+ARR[A].id:''}.csv`;$('csv').textContent=`télécharger la liste de ${V.nom}, arrivée ${d} (CSV)`;
 // trains : ville calculée avec les trains seuls, parce que le métro et le tram n'y font pas gagner de temps
 $('mtrain').textContent=`C'est la durée habituelle des trajets les plus rapides ${plageMatin()}, le mardi 12 janvier 2027, d'après les horaires officiels. ${ARR[A].trains?'Seuls les trains régionaux comptent\u00a0: ni métro, ni tram, ni car, ni TGV.':'Le métro et le tram comptent aussi, avec la marche pour changer\u00a0; ni bus, ni car, ni TGV.'}`;
 $('ligne').classList.add('neuf');setTimeout(()=>$('ligne').classList.remove('neuf'),700);
 lancer();carte.apresArrivee();
}
async function ville(id,arr,gare=''){
 const v=E.IDX.find(x=>x.id===id)||E.IDX[0],n=++tour;$('ville').value=v.id;
 const poser=()=>{const i=E.G.findIndex(g=>g.nom===gare&&g.a[Math.max(0,E.ARR.findIndex(a=>a.id===arr))]);F.gare=gare&&i>=0?String(i):''};
 if(E.V===v&&E.C){poser();arrivee(arr);return}
 $('resultats').setAttribute('aria-busy','true');if(E.C)fermer(false);$('res').textContent=`Chargement de ${v.nom}…`;dire(`Chargement de ${v.nom}`,0);
 const [d,geo]=await Promise.all(['data','geo'].map(f=>lire(`villes/${v.id}/${f}.json?v=22`)));
 if(n!==tour)return;
 if(E.V){$('q').value='';fermerApercu()}
 E.V=v;E.sel=E.dernier=null;E.rows=[];E.par=new Map();
 const t=d[0];E.ARR=t.arrivees;E.G=t.gares;E.noms=t.noms;E.lieux=t.lieux||[];E.aeroports=t.aeroports||[];E.stations=t.stations||[];E.C=d.slice(1);E.C.forEach(c=>{c.key=plat(c.nom+' '+c.cp);c.toutes=c.o});
 const opt=(x,y)=>{const o=el('option',x);o.value=y;return o};
 $('arr').replaceChildren(...E.ARR.map(a=>opt(a.nom,a.id)));
 const a=f=>E.C.some(c=>f(c)!=null),sans=[!a(mer)&&'mer',!a(c=>ski(c))&&'ski',!a(c=>aeroport(c,false))&&'aero'];
 if(sans.includes(E.tri))E.tri='t';if(sans.includes(E.mode))E.mode='t';
 $('tri').replaceChildren(...Object.entries(TRIS).filter(([k])=>!sans.includes(k)).map(([k,[x]])=>opt(x,k)));$('tri').value=E.tri;
 $('mode').replaceChildren(...Object.entries(carte.MODES).filter(([k])=>!sans.includes(k)).map(([k,m])=>opt(m.nom,k)));$('mode').value=E.mode;
 $('mexcl').textContent=`Non listé\u00a0: ${v.exclues}, où les transports urbains suffisent.`;
 panneau.ville();carte.dessiner(geo);choix.compter();poser();
 $('resultats').removeAttribute('aria-busy');arrivee(arr);
}
const rate=e=>{const t="Les données ne répondent pas. Vérifiez votre connexion, puis rechargez la page.";$('resultats').removeAttribute('aria-busy');$('res').textContent=t;dire(t,0);console.error(e)};
// Adresse : #lyon, #lyon-perrache ou #lyon-perrache?t=45&foret=5
async function route(){
 clearTimeout(plume);
 const [,v,a,q]=location.hash.match(/^#([a-z]+)(?:-([a-z-]*))?(?:\?(.*))?$/)||[],p=new URLSearchParams(q||'');
 try{
  await ville(v,a,lireAdresse(p));
  const sel=(p.get('sel')||'').split('.').filter(x=>/^\w{5}$/.test(x));if(sel.length)choix.ajouter(sel);
  if(sel.length||p.get('vue')==='selection')vue('selection');else if(document.body.dataset.vue==='selection')vue('liste');
 }catch(e){rate(e)}
}
// Changer de ville garde les critères, sauf la gare et le département
function aller(v,a){const p=ecrireAdresse();p.delete('gare');if(v!==E.V?.id)p.delete('dpt');location.hash=choix.hachage(p,v,a)}

async function start(){
 // La page est vide tant que les données n'arrivent pas : sans cela, recharger mène en bas de page
 history.scrollRestoration='manual';
 document.body.dataset.vue='liste';
 E.IDX=await lire('villes/index.json?v=22');
 $('ville').append(...[...E.IDX].sort((a,b)=>a.nom.localeCompare(b.nom,'fr')).map(v=>{const o=el('option',v.nom);o.value=v.id;return o}));
 $('ville').addEventListener('change',()=>aller($('ville').value,''));
 $('arr').addEventListener('change',()=>aller(E.V.id,$('arr').selectedIndex?$('arr').value:''));
 pret.demarrer(lancer);panneau.demarrer(lancer);
 choix.demarrer(()=>{vue('liste');$('res').focus({preventScroll:true})},c=>choisir(c,true));
 carte.demarrer(c=>choisir(c),i=>{F.gare=F.gare===String(i)?'':String(i);lancer()},deselectionner);
 $('q').addEventListener('input',lancer);$('tri').addEventListener('change',()=>{E.tri=$('tri').value;lancer()});
 $('mode').addEventListener('change',()=>{E.mode=$('mode').value;carte.peindre();carte.legende();dire(`Carte colorée selon\u00a0: ${carte.MODES[E.mode].nom}`)});
 addEventListener('hashchange',route);await route();
}

document.querySelectorAll('button[data-vue]').forEach(b=>b.addEventListener('click',()=>{if(E.C)vue(b.dataset.vue)}));
// Liens internes : on déplace le focus sans toucher à l'adresse, qui garde la ville et les critères
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
 const c=$(a.hash.slice(1));if(!c)return;e.preventDefault();if(document.body.dataset.vue!=='liste')vue('liste');
 if(a.hash==='#filtres'){panneau.ouvrir(a);return}
 c.focus({preventScroll:true});c.scrollIntoView({behavior:calme.matches?'auto':'smooth'});
}));
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('apercu').hidden)fermerApercu();else if($('fiche').contains(document.activeElement))fermer(true);else{carte.fermerBulles();if($('map').contains(document.activeElement))deselectionner()}});
$('f').addEventListener('submit',e=>e.preventDefault());
$('ouvrirfiltres').addEventListener('click',()=>panneau.ouvrir($('ouvrirfiltres')));
$('voir').addEventListener('click',()=>{panneau.fermer(false);if(document.body.dataset.vue==='carte'&&!moyen.matches)$('ouvrirfiltres').focus();else{$('res').focus({preventScroll:true});montrer($('resultats'))}});
$('more').addEventListener('click',()=>{const k=shown;shown+=PAGE;liste();$('ligne').children[k+1]?.querySelector('button').focus()});
$('partager').addEventListener('click',()=>copier(choix.adresse(),$('partager'),'Lien copié'));
// Questions fréquentes : le bouton dit ce qu'il va faire, même quand les questions sont ouvertes une à une
const questions=[...document.querySelectorAll('.questions details')],toutOuvert=()=>questions.every(d=>d.open);
questions.forEach(d=>d.addEventListener('toggle',()=>$('toutouvrir').textContent=toutOuvert()?'Tout fermer':'Tout ouvrir'));
$('toutouvrir').addEventListener('click',()=>{const o=!toutOuvert();questions.forEach(d=>d.open=o)});
$('exporter').addEventListener('click',()=>choix.exporter(E.rows.map(r=>r.c),'recherche'));
start().catch(rate);
