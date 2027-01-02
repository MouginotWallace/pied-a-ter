// Ce qu'on dit d'une commune : bulle au survol, faits en bref dans la liste, aperçu sur mobile, fiche complète
import {el,ico,bouton,fr,maj,de,euros,parM2,distance,duree,lieux} from './outils.js?v=19';
import {E,F,BIEN,EQ,best,classe,how,departs,plageMatin,prixM2,vente,nomBien,sansVentes,ecart,foret,bois,lac,sentiers,mer,aeroport,ski,habitants} from './etat.js?v=19';
import {motif,actifs} from './criteres.js?v=19';
import {mensualite} from './pret.js?v=19';
import {boutonGarder} from './selection.js?v=19';
const PAYSAGE=['pre','colza','soir','soir'];
export const etiquette=t=>el('span',t+' min','etq c'+classe(t));
const trop=c=>sansVentes(c)?'ventes non publiées ici':'trop peu de ventes';

// --- Faits en bref : icône et texte court
function fait(i,t,long){const s=el('span',null,'fait');s.append(ico(i));if(long)s.append(el('span',long,'sr'));s.append(t);return s}
const court=k=>k?`${k}\u00a0km`:'moins de 1\u00a0km';
const FAITS={
 prix:c=>{const v=vente(c);return v?fait('prix',`${euros(v[2]*1000)}${v[4]?`, ${v[4]}\u00a0m²`:''}`,`${maj(nomBien())}, prix habituel\u00a0: `):prixM2(c)?fait('prix',parM2(prixM2(c))):fait('prix','Prix inconnu')},
 foret:c=>foret(c)&&fait('arbre','forêt\u00a0'+court(foret(c).km)),
 bois:c=>bois(c)!=null&&fait('arbre',bois(c)+'\u00a0% de bois'),
 lac:c=>lac(c)&&fait('eau','lac\u00a0'+court(lac(c).km)),
 mer:c=>mer(c)!=null&&fait('eau','mer\u00a0'+court(mer(c))),
 sen:c=>sentiers(c)!=null&&fait('sentier','sentiers\u00a0'+sentiers(c)+'\u00a0km'),
 aero:c=>aeroport(c)&&fait('avion','aéroport\u00a0'+duree(aeroport(c).min)),
 ski:c=>ski(c)&&fait('ski','ski\u00a0'+duree(ski(c).min)),
 pop:c=>fait('commune',habitants(c)),
};
// Le prix, puis ce que la personne a demandé (critère ou tri), sinon la forêt
export function faits(c){
 const d=el('div',null,'faits'),voulu=actifs().map(x=>x.k[0]),K=[...new Set(['prix',...voulu,E.tri,'foret','lac'])].filter(k=>FAITS[k]).slice(0,Math.max(2,Math.min(5,1+[...new Set([...voulu,E.tri])].filter(k=>FAITS[k]&&k!=='prix').length)));
 d.append(...K.map(k=>FAITS[k](c)).filter(Boolean));return d;
}

// --- Bulles
function info(n,fort,suite){const p=el('div',null,'info'),d=el('div');d.append(el('b',fort));if(suite)d.append(el('small',suite));p.append(ico(n),d);return p}
function enTete(nom,sous,t,c){const h=el('div',null,'tetebulle'),d=el('div');d.append(el('strong',nom));if(sous)d.append(el('small',sous));h.append(d);if(t)h.append(el('span',t+' min','etq '+c));return h}
// Une ligne courte : ce qu'il y a sur place, puis ce qui manque le plus
function surPlace(c){
 const ici=EQ.map(x=>x[0]).filter((_,i)=>!ecart(c.e[i])),sans=EQ.map(x=>x[0]).filter((_,i)=>ecart(c.e[i])),k=ecart(c.e[2]),sup=k?`supermarché à ${k} km`:'';
 if(!sans.length)return info('sac','Tout sur place','école, collège, commerces et santé');
 if(!ici.length)return info('sac','Ni école ni commerce courant',sup);
 if(ici.length<5)return info('sac',maj(ici.join(', ')),sup);
 return info('sac',`${ici.length} équipements sur ${EQ.length}`,'sauf '+sans.join(', '));
}
export function bulleCommune(c){
 const e=el('div'),r=E.par.get(c),sous=`${c.cp}, ${habitants(c)}`,arr=E.ARR[E.A].nom;
 if(!c.o.length){e.append(enTete(c.nom,sous),el('p',`Aucune gare à 20 min de voiture ou moins ne mène à ${arr} en une heure de train.`,'motif'));return e}
 const [i,d]=best(c)||c.o[0],g=E.G[i],t=d+g.t;
 e.append(enTete(c.nom,sous,t,r?'c'+classe(t):'hors'));
 if(!r)e.append(el('p','Hors de vos critères. '+motif(c),'motif'));
 e.append(info('voiture',d+' min de voiture','jusqu\'à la gare '+de(g.nom)),info('train',g.t+' min de train',`jusqu'à ${arr}, ${how(g)}, ${g.n} ${g.n>1?'départs':'départ'} le matin`));
 const v=vente(c),p=prixM2(c);
 e.append(v?info('prix',`${maj(nomBien())}\u00a0: ${euros(v[2]*1000)}`,[v[4]&&`${v[4]} m²`,v[5]&&`terrain de ${fr(v[5])} m²`,p&&parM2(p)].filter(Boolean).join(', ')):info('prix',p?parM2(p):'Prix inconnu',trop(c)));
 if(c.e)e.append(surPlace(c));
 const n=[foret(c)&&'forêt à '+distance(foret(c).km),lac(c)&&'lac à '+distance(lac(c).km)].filter(Boolean);
 if(n.length)e.append(info('arbre',maj(n.join(', ')),sentiers(c)?sentiers(c)+' km de sentiers balisés autour':''));
 e.append(el('p','Cliquez pour voir la fiche.','geste'));return e;
}
export function bulleGare(i){
 const e=el('div'),g=E.G[i],n=E.C.filter(c=>c.o.some(([k])=>k===i)).length;
 e.append(enTete('Gare '+de(g.nom)),info('train',g.t+' min de train',`jusqu'à ${E.ARR[E.A].nom}, ${how(g)}`),info('horloge',g.n+(g.n>1?' départs':' départ')+' le matin',plageMatin()),info('maison',lieux(n),'à 20 min de voiture ou moins'),el('p',F.gare!==''&&+F.gare===i?'Cliquez pour revoir toutes les gares.':'Cliquez pour zoomer et ne garder que cette gare.','geste'));return e;
}

// --- Aperçu sur mobile, en bas de la carte
export function apercu(c,ouvrir,fermer){
 const [i,d]=best(c)||c.o[0],g=E.G[i],t=d+g.t,b=el('div',null,'tetebulle'),n=el('div'),h=el('div',null,'actions'),x=bouton('','rond',fermer,'croix');x.append(el('span','Fermer','sr'));
 n.append(el('strong',c.nom),el('small',`Gare ${de(g.nom)}, ${d} min de voiture, ${g.t} min de train`));b.append(n,etiquette(t),x);h.append(bouton('Voir la fiche','',ouvrir),boutonGarder(c,true));
 return [b,faits(c),h];
}

// --- Fiche complète
function segment(n,t,c){const s=el('span',null,c),d=el('div');s.style.flex=t;d.append(el('small',maj(n)),el('b',t+' min'));s.append(ico(n),d);return s}
function porte(d,t){const p=el('div',null,'porte');p.setAttribute('role','img');p.setAttribute('aria-label',`${d} minutes de voiture au plus, puis ${t} minutes de train`);p.append(segment('voiture',d,''),segment('train',t,'train'));return p}
function alerte(t){const p=el('p',null,'alerte');p.append(ico('alerte'),el('span',t));return p}
function liste(L){const dl=el('dl');L.filter(Boolean).forEach(([a,b,sous,cl])=>{const x=el('div'),y=el('dd',b,cl);if(sous)y.append(el('small',sous));x.append(el('dt',a),y);dl.append(x)});return dl}
function partie(i,t){const h=el('h3');h.append(ico(i),t);return h}
// Prix réels par nombre de pièces : médiane, puis fourchette de la moitié des ventes
function ventes(c,b){
 const L=(c.v?.[b]||[]).map((v,i)=>[v,i]).filter(([v])=>v);if(!L.length)return null;
 const t=el('table',null,'ventes'),h=el('tr'),hd=el('thead'),bd=el('tbody');t.append(el('caption',maj(BIEN[b].pl)),hd,bd);hd.append(h);
 ['Pièces','Prix habituel','Surface'].forEach(x=>{const y=el('th',x);y.scope='col';h.append(y)});
 L.forEach(([v,i])=>{const r=el('tr',null,i&&i===F.pi&&b===F.bien?'voulu':''),n=el('th',BIEN[b].pieces[i]);n.scope='row';n.append(el('small',`${fr(v[0])} ventes`));
  const p=el('td',euros(v[2]*1000)),s=el('td',v[4]?fr(v[4])+'\u00a0m²':'');p.append(el('small',`souvent de ${fr(v[1])} à ${fr(v[3])}\u00a0k€`));if(v[5])s.append(el('small',`terrain ${fr(v[5])}\u00a0m²`));r.append(n,p,s);bd.append(r)});
 return t;
}
function logement(c){
 const S=[partie('prix','Se loger')],T=['m','a'].map(b=>ventes(c,b)).filter(Boolean),b=F.bien,p=prixM2(c),v=vente(c),max=F.bud[1];
 if(max&&p){const q=max/p;S.push(el('p',`Avec ${euros(max)}, vous pouvez viser environ ${fr(Math.round(q))} m² pour ${b==='m'?'une maison':'un appartement'} ici.`,'encart'))}
 if(v&&E.pret)S.push(el('p',`${maj(nomBien())} au prix habituel\u00a0: environ ${euros(mensualite(v[2]*1000))} par mois, avec votre apport et votre prêt.`,'encart'));
 S.push(liste(['m','a'].map(k=>[maj(BIEN[k].nom)+' au m²',prixM2(c,k)?euros(prixM2(c,k)):maj(trop(c)),null,prixM2(c,k)?'':'ailleurs'])));
 if(T.length)S.push(...T,el('p','« Habituel » veut dire médian : la moitié des biens s\'est vendue moins cher. « Souvent » couvre la moitié des ventes, sans les plus basses ni les plus hautes. Ventes de 2021 à 2025, au m² de juillet 2021 à juin 2026.','doux petit'));
 return S;
}
function dehors(c){
 const f=foret(c),l=lac(c),loin='À plus de 40 km';if(!c.n)return[];
 return [partie('arbre','Nature'),liste([['Forêt publique',f?maj(distance(f.km)):loin,f?.nom],['Part boisée',bois(c)==null?'Inconnue':bois(c)+' %','de la commune'],['Lac, étang ou plan d\'eau',l?maj(distance(l.km)):loin,l?.nom],['Sentiers balisés',fr(sentiers(c))+' km','à 5 km ou moins'],mer(c)!=null&&['Mer',maj(distance(mer(c)))]]),el('p','À vol d\'oiseau depuis la mairie. Une rive ou un bois peut être privé ou fermé au public.','doux petit')];
}
function partir(c){
 if(!c.x)return[];const a=aeroport(c,false),g=aeroport(c,true),s=ski(c),rien='Plus de 2 h';
 return [partie('avion','Aéroport et ski'),liste([['Aéroport le plus proche',a?duree(a.min):rien,a?.nom],g?.nom!==a?.nom&&['Grand aéroport',g?duree(g.min):rien,g?.nom],['Station de ski',s?duree(s.min):rien,s&&`${s.nom}, ${fr(s.pistes)} km de pistes`]]),el('p','En voiture, sans bouchons ni neige. Durée maximale, par palier de 5 min pour l\'aéroport et de 10 min pour le ski.','doux petit')];
}
export function fiche(c,{retour,autour}){
 const [i,d]=c.o[0],g=E.G[i],T=d+g.t,X=[],arr=E.ARR[E.A].nom;
 const haut=el('div',null,'vuehaut'),im=el('img');im.src=`paysages/${PAYSAGE[classe(T)-1]}.svg`;im.alt='';haut.append(im,bouton('Retour à la liste','',retour,'retour'));
 const tete=el('div',null,'entete'),n=el('div'),h=el('h2',c.nom),m=el('p',String(T),'minutes');h.tabIndex=-1;h.id='tfiche';m.append(el('small',' min'));n.append(h,el('small',`${c.cp}, ${habitants(c)}`));tete.append(n,m);
 const act=el('div',null,'actions');act.append(boutonGarder(c),bouton('Voir autour de cette gare','texte',()=>autour(i),'train'));
 X.push(haut,tete,porte(d,g.t),el('p',`${T} min de voiture et de train, jusqu'à ${arr}. Ajoutez le stationnement, l'attente et la marche. Le trait sur la carte est un repère, pas le tracé exact.`,'doux petit'));
 // Les défauts se disent avant le reste
 if(g.corr)X.push(alerte(g.corr>1?`Il faut changer ${g.corr} fois en route.`:'Il faut changer une fois en route.'));
 if(g.n<=4)X.push(alerte(`Seulement ${departs(g)}.`));
 X.push(act,liste([['Gare conseillée',g.nom],['Trajet en train',maj(how(g))],['Le matin',g.n+' départs'],['Gares à 20 min ou moins',c.o.length]]),...logement(c),...dehors(c),...partir(c));
 if(c.e)X.push(partie('sac','Écoles, commerces et santé'),liste(EQ.map(([,nom],k)=>{const e=c.e[k];return [nom,ecart(e)?`${E.noms[e[0]]}, ${e[1]} km`:fr(e),null,ecart(e)?'ailleurs':'']})),el('p','Nombre dans la commune au 1er janvier 2025 (source : Insee). Sinon, commune la plus proche, à vol d\'oiseau.','doux petit'));
 if(c.o.length<2)return X;
 const N=4,R=c.o.slice(1),ul=el('ul',null,'autres');ul.setAttribute('role','list');
 const ligne=([k,v])=>{const x=E.G[k],li=el('li'),a=el('div'),b=el('b',x.nom);a.append(b,el('small',`${v} min en voiture, ${x.t} min en train, ${how(x)}`),el('small',departs(x)));li.append(a,etiquette(v+x.t));return li};
 ul.append(...R.slice(0,N).map(ligne));X.push(partie('train','Les autres gares à 20 min ou moins'),ul);
 if(R.length>N)X.push(bouton(`Voir ${R.length-N} gare${R.length-N>1?'s':''} de plus`,'second',e=>{const L=R.slice(N).map(ligne);ul.append(...L);e.target.remove();const t=L[0].querySelector('b');t.tabIndex=-1;t.focus()}));
 return X;
}
