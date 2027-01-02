{
const $=i=>document.getElementById(i);
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const css=v=>{const e=el('i');e.style.color=`var(${v})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};
const flip=r=>r.map(([a,b])=>[b,a]);
const plat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’-]/g,' ');
// « de Lyon », « d'Angers », « du Mans »
const de=n=>/^[aeiouyàâéèêëîïôœ]/i.test(n)?"d'"+n:/^Le /.test(n)?'du '+n.slice(3):/^Les /.test(n)?'des '+n.slice(4):'de '+n;
const fr=n=>n.toLocaleString('fr-FR');
const ico=n=>{const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),u=document.createElementNS(N,'use');s.setAttribute('class','ico');s.setAttribute('aria-hidden','true');u.setAttribute('href','#i-'+n);s.append(u);return s};
const bouton=(t,c,f)=>{const b=el('button',t,'btn '+c);b.type='button';b.onclick=f;return b};
const calme=matchMedia('(prefers-reduced-motion:reduce)');
const doigt=matchMedia('(hover:none)');// Écran tactile : la fiche s'ouvre, la bulle ferait double emploi
const large=matchMedia('(min-width:821px)');
const PAGE=30;
// Leaflet rend chaque gare atteignable au clavier, sans nom : 91 arrêts inutiles à Lyon. La liste et le menu « Gare de départ » les remplacent.
L.Layer.include({_addFocusListeners(){}});

// IDX : villes ; V : ville affichée ; ARR, A : gares d'arrivée et celle choisie ; G : gares ; C : communes
let IDX=[],V,ARR=[],A=0,G,C,map,R,P={},rows=[],par=new Map(),shown=PAGE,sel=null,retour=null,dernier=null,tour=0,auto=true;
let couches=[],ZO=[],tourC,hors,voies=[],RAIL=[],VOIES=[],gm=[];

// Le curseur va de 20 à 80 min ; 80 veut dire « sans limite » (20 min de voiture et 60 de train au plus)
const total=()=>+$('tot').value>=80?999:+$('tot').value;
// Les trois couronnes de la charte, puis « plus loin »
const classe=t=>t<=30?1:t<=45?2:t<=60?3:4;
const PAYSAGE=['pre','colza','soir','soir'];
const how=g=>g.corr===0?'direct':g.corr+' correspondance'+(g.corr>1?'s':'');
const precis=()=>V.id==='lyon'&&A===0;
const dep=g=>precis()?g.n+' départs entre 6 h et 9 h 30':g.n+` départs pour arriver entre ${debut()} et 9 h 30`;
// Trains seulement : horaires calculés avec le fichier de la SNCF, sans métro ni tram
const debut=()=>ARR[A].trains?'7 h 20':'7 h 30';
const best=c=>{const g=$('gare').value,m=+$('car').value;return c.o.find(([i,d])=>d<=m&&(g===''||i===+g)&&(!$('corr').checked||G[i].corr===0))};
// Prix médian au m² du bien choisi : p = [prix maison, ventes, prix appartement, ventes], absent si inconnu
const BIEN={maison:['Maison',0,'maisons'],appartement:['Appartement',2,'appartements']};
const prixDe=(c,b=$('bien').value)=>c.p?.[BIEN[b][1]]||null;
const euros=p=>fr(p)+'\u00a0€/m²';
const sansVentes=c=>/^(57|67|68)$/.test(c.dep);// Alsace et Moselle : ventes non publiées
const avecPrix=()=>C.filter(c=>c.p).length>C.length/10;
const inconnu=c=>sansVentes(c)?'Non publié':'Trop peu de ventes';
// Équipements, dans l'ordre de c.e : un nombre, ou [rang dans NOMS de la commune la plus proche, km]
const EQ=[['école','Écoles'],['collège','Collèges'],['supermarché','Supermarchés'],['épicerie','Épiceries et supérettes'],['boulangerie','Boulangeries'],['médecin','Médecins généralistes'],['pharmacie','Pharmacies'],['crèche','Crèches']];
let NOMS=[];
const voulus=()=>[...document.querySelectorAll('[name=eq]:checked')].map(e=>+e.value);
const km=e=>typeof e==='number'?0:e[1];
const maj=s=>s[0].toUpperCase()+s.slice(1);
const etiquette=t=>el('span',t+' min','etq c'+classe(t));
const lieux=n=>`${fr(n)} ${n>1?'villes et villages':'ville ou village'}`;

// Message lu par les lecteurs d'écran, sans déplacer le focus
let attente;
const dire=(t,ms=500)=>{clearTimeout(attente);attente=setTimeout(()=>{$('dit').textContent='';setTimeout(()=>$('dit').textContent=t,60)},ms)};
function montrer(e){const y=e.getBoundingClientRect().top;if(y<0||y>innerHeight*.55)e.scrollIntoView({block:'start',behavior:calme.matches?'auto':'smooth'})}

function titre(){
 const T=total(),g=$('gare').value;
 return `${rows.length?lieux(rows.length):'Aucune ville, aucun village'} ${T<999?`à ${T}\u00a0min ou moins ${de(ARR[A].nom)}`:g!==''?'autour de cette gare':`autour ${de(V.nom)}`}${$('prix').value?`, ${BIEN[$('bien').value][2]} à ${euros(+$('prix').value)} au plus`:''}${souhaits()}`;
}
function souhaits(){
 const L=voulus(),m=+$('loin').value;if(!L.length)return '';
 return `, avec ${L.length>3?`vos ${L.length} équipements`:L.map(i=>EQ[i][0]).join(', ').replace(/, ([^,]*)$/,' et $1')}${m?` à ${m}\u00a0km ou moins`:''}`;
}
// Sous le choix du prix : ce qu'il mesure, et ce qu'il masque
function notePrix(){
 const ok=avecPrix(),m=$('prix').value;$('prix').disabled=$('bien').disabled=!ok;
 if(!ok){$('prix').value='';$('notep').textContent='Les prix des ventes ne sont pas publiés en Alsace ni en Moselle.';return}
 let n=0;if(m){const v=$('prix').value;$('prix').value='';n=trouver(total()).filter(r=>!prixDe(r.c)).length;$('prix').value=v}
 $('notep').textContent='Prix médian des ventes de juillet 2021 à juin 2026.'+(C.some(sansVentes)?' Non publié en Alsace et en Moselle.':'')+(n?` Sans prix connu, donc masqués\u00a0: ${lieux(n)}.`:'');
}

function curseur(){const T=total(),t=T<999?T+' min':'Sans limite';$('totv').textContent=t;$('tot').setAttribute('aria-valuetext',T<999?`${T} minutes au plus`:t)}

function arret(r){
 const li=el('li',null,r.c===dernier?'choisi':''),d=el('div'),b=el('button',r.c.nom,'nom');b.type='button';b.onclick=()=>pick(r.c,b);
 d.append(b,el('small',`Gare ${de(G[r.i].nom)}, ${how(G[r.i])}`),el('small',`${r.d} min en voiture, ${G[r.i].t} min en train`));
 if(avecPrix()){const p=prixDe(r.c),[nom]=BIEN[$('bien').value];d.append(el('small',p?`${nom}\u00a0: ${euros(p)}`:`${nom}\u00a0: prix inconnu`))}
 // La commune survolée dans la liste se voit sur la carte
 li.onmouseenter=b.onfocus=()=>teinte(r.c,true);li.onmouseleave=b.onblur=()=>teinte(r.c);
 li.append(el('i'),d,etiquette(r.t));return li;
}
function liste(){
 $('res').textContent=titre();$('voir').textContent=rows.length?`Voir ${lieux(rows.length)}`:'Voir les résultats';
 $('source').textContent=`Horaires du mardi 12 janvier 2027, relevés entre le 31 décembre 2026 et le 1er janvier 2027.`;
 const g=$('gare').value,I=$('info');I.hidden=g==='';
 if(g!==''){const x=G[+g];I.replaceChildren(el('strong','Gare '+de(x.nom)),el('div',`${x.t} min jusqu'à ${ARR[A].nom}, ${how(x)}, ${dep(x)}.`),bouton('Voir toutes les gares','second',()=>{$('gare').value='';run();$('res').focus()}))}
 const L=$('ligne'),d=el('li',null,'depart'),t=el('div');t.append(el('b',ARR[A].nom),el('small','Votre arrivée. Puis du plus proche au plus loin.'));d.append(el('i'),t);
 L.classList.toggle('libre',$('tri').value!=='t');L.hidden=!rows.length;
 L.replaceChildren(d,...rows.slice(0,shown).map(arret));
 const reste=rows.length-shown;$('more').hidden=reste<=0;$('more').textContent=`Voir ${Math.min(PAGE,reste)} arrêts de plus`;
 $('copy').hidden=!rows.length;$('vide').hidden=!!rows.length;
 if(!rows.length)secours();
}
// Aucun résultat : on dit pourquoi, puis quoi faire
function secours(){
 const q=$('q').value.trim(),b=$('elargir'),T=total(),mieux=trouver(999);
 if(mieux.length){
  const m=Math.min(...mieux.map(r=>r.t)),T2=Math.min(80,Math.ceil(m/5)*5),n=mieux.filter(r=>T2>=80||r.t<=T2).length;
  $('pourquoi').textContent=`Rien à ${T} min ou moins avec ces réglages. ${T2>=80?'Sans limite de temps':`À ${T2} min`}, il y en a ${n}.`;
  b.textContent=T2>=80?'Enlever la limite':`Passer à ${T2} min`;b.onclick=()=>{$('tot').value=T2;run();$('res').focus()};
 }else{
  $('pourquoi').textContent=q?`«\u00a0${q}\u00a0» ne correspond à aucune ville ni aucun village avec ces réglages. C'est peut-être à plus de 20 min d'une gare.`:`Rien ne correspond à ces réglages. ${voulus().length?'Retirez un équipement ou augmentez sa distance.':`Augmentez ${$('prix').value?'le prix ou ':''}le temps de voiture, ou choisissez une autre gare.`}`;
  b.textContent='Effacer les réglages';b.onclick=effacer;
 }
}

let vague=Infinity,image=0,garantie=0;// vague : temps jusqu'où la carte est déjà coloriée
function teinte(c,fort=c===sel){const r=par.get(c),v=r&&r.t<=vague;c.l.setStyle({fillColor:v?P['c'+classe(r.t)]:P.zone,fillOpacity:c.o.length?1:0,color:P.encre,weight:fort?4:.6,opacity:fort?1:v?.28:c.o.length?.11:0});if(fort)c.l.bringToFront()}
function peindre(){C.forEach(c=>teinte(c));if(sel)sel.l.bringToFront()}
// Les couleurs partent de la gare d'arrivée et gagnent les communes, de la plus proche à la plus lointaine
function finir(){cancelAnimationFrame(image);clearTimeout(garantie);if(vague<Infinity){vague=Infinity;peindre()}}
function deployer(){
 if(calme.matches||document.hidden||!rows.length)return;
 const L=rows.slice().sort((a,b)=>a.t-b.t),max=L[L.length-1].t,t0=performance.now();let k=0;vague=0;peindre();
 const pas=t=>{vague=Math.max(0,(t-t0)/1100*max);while(k<L.length&&L[k].t<=vague)teinte(L[k++].c);if(k<L.length)image=requestAnimationFrame(pas);else finir()};
 image=requestAnimationFrame(pas);garantie=setTimeout(finir,2500);
}
// Repère de la gare d'arrivée
let pin;
function reperer(){
 const e=el('div'),p=el('span',null,'plaque');p.append(ico('train'),ARR[A].nom);e.append(el('span',null,'rond'),p);
 pin?.remove();pin=L.marker([ARR[A].xy[1],ARR[A].xy[0]],{pane:'arrivee',interactive:false,keyboard:false,icon:L.divIcon({className:'pin',iconSize:[0,0],html:e})}).addTo(map);
}
// Trajet de la fiche ouverte : pointillés pour la voiture, trait plein pour le train. Un repère, pas le tracé exact.
let trait;
function tracer(c,cadre){
 trait?.remove();trait=null;if(!c)return;
 const ll=p=>L.latLng(p[1],p[0]),a=ll(c.xy),b=ll(G[c.o[0][0]].xy),d=ll(ARR[A].xy),p=map.project(b,12),q=map.project(d,12),m=p.add(q).divideBy(2).add([(q.y-p.y)*.16,(p.x-q.x)*.16]);
 const arc=Array.from({length:33},(_,k)=>{const t=k/32,u=1-t;return map.unproject(p.multiplyBy(u*u).add(m.multiplyBy(2*u*t)).add(q.multiplyBy(t*t)),12)});
 const T=(pts,color,weight,className,dashArray)=>L.polyline(pts,{renderer:R.trajet,pane:'trajet',interactive:false,noClip:true,smoothFactor:0,color,weight,opacity:1,className,dashArray});
 const train=[T(arc,css('--sur-tuile'),9,'trace'),T(arc,css('--tuile'),5,'trace')];
 trait=L.layerGroup([T([a,b],P.surface,8,'route'),T([a,b],css('--sur-tuile'),4,'route','1 8'),...train,L.circleMarker(b,{renderer:R.trajet,pane:'trajet',interactive:false,radius:7,weight:3,color:css('--sur-tuile'),fillColor:css('--colza'),fillOpacity:1})]).addTo(map);
 train.forEach(l=>l.getElement()?.setAttribute('pathLength',1));
 if(!cadre)return;
 // Si la page est en train de défiler vers la fiche (voir montrer), la carte sera entière à l'écran
 const r=$('map').getBoundingClientRect(),defile=$('resultats').getBoundingClientRect().top>innerHeight*.55,bas=large.matches&&r.top>0&&!defile?Math.max(0,r.bottom-innerHeight):0;
 map.fitBounds(L.latLngBounds([a,b,d]),{paddingTopLeft:[60,70],paddingBottomRight:[60,50+bas],maxZoom:11.5,animate:!calme.matches});
}

// Bulle au survol : à côté du pointeur, jamais coupée par le bord de la carte ou de l'écran
const Bulle=L.Tooltip.extend({options:{className:'bulle',opacity:1},_setPosition(pos){
 const e=this._container,m=this._map,p=m.layerPointToContainerPoint(pos),t=m.getSize(),y0=m.getContainer().getBoundingClientRect().top,w=e.offsetWidth,h=e.offsetHeight,M=8,D=18;
 const haut=Math.max(0,-y0)+M,bas=Math.min(t.y,innerHeight-y0)-h-M;
 let x=p.x+D,y=p.y-h/2;
 if(x+w+M>t.x)x=p.x-D-w;
 if(x<M){x=Math.max(M,Math.min(p.x-w/2,t.x-w-M));y=p.y-D-h>=haut?p.y-D-h:p.y+D}
 L.DomUtil.setPosition(e,m.containerPointToLayerPoint([x,Math.max(haut,Math.min(y,bas))]).round());
}});
const bulle=(f,o)=>new Bulle(o).setContent(f);
function info(n,fort,suite){const p=el('div',null,'info'),d=el('div');d.append(el('b',fort));if(suite)d.append(el('small',suite));p.append(ico(n),d);return p}
function enTete(nom,sous,t,c){const h=el('div',null,'tetebulle'),d=el('div');d.append(el('strong',nom));if(sous)d.append(el('small',sous));h.append(d);if(t)h.append(el('span',t+' min','etq '+c));return h}
// Pourquoi une commune n'est pas dans la liste : même ordre que trouver()
function motif(c,o){
 const g=$('gare').value,m=+$('car').value,b=$('bien').value,p=prixDe(c,b),T=total(),max=+$('prix').value;
 if(!o){
  const L=g===''?c.o:c.o.filter(([i])=>i===+g);
  if(!L.length)return `La gare ${de(G[+g].nom)} est à plus de 20 min de voiture.`;
  if($('corr').checked&&!L.some(([i])=>G[i].corr===0))return 'Pas de train direct.';
  return `Pas de gare à ${m} min de voiture ou moins avec ces réglages.`;
 }
 if(max&&!p)return `Prix inconnu pour ${b==='maison'?'une maison':'un appartement'}.`;
 if(max&&p>max)return `${BIEN[b][0]} à ${euros(p)}, au-dessus de votre maximum.`;
 const E=voulus().find(i=>km(c.e[i])>+$('loin').value);
 if(E!==undefined)return `${maj(EQ[E][0])} à ${km(c.e[E])} km.`;
 if(o[1]+G[o[0]].t>T)return `Plus long que vos ${T} min.`;
 return 'Ne correspond pas au nom cherché.';
}
// Une ligne courte : ce qu'il y a sur place, puis ce qui manque le plus
function surPlace(c){
 const ici=EQ.map(x=>x[0]).filter((_,i)=>!km(c.e[i])),sans=EQ.map(x=>x[0]).filter((_,i)=>km(c.e[i])),k=km(c.e[2]),sup=k?`supermarché à ${k} km`:'';
 if(!sans.length)return info('sac','Tout sur place','école, collège, commerces et santé');
 if(!ici.length)return info('sac','Ni école ni commerce courant',sup);
 if(ici.length<5)return info('sac',maj(ici.join(', ')),sup);
 return info('sac',`${ici.length} équipements sur ${EQ.length}`,'sauf '+sans.join(', '));
}
function bulleCommune(c){
 const e=el('div'),r=par.get(c),sous=`${c.cp}, ${fr(c.pop||0)} habitants`;
 if(!c.o.length){e.append(enTete(c.nom,sous),el('p',`Aucune gare à 20 min de voiture ou moins ne mène à ${ARR[A].nom} en une heure de train.`,'motif'));return e}
 const o=best(c),[i,d]=o||c.o[0],g=G[i],t=d+g.t,n=c.o.length-1;
 e.append(enTete(c.nom,sous,t,r?'c'+classe(t):'hors'));
 if(!r)e.append(el('p','Hors de vos réglages. '+motif(c,o),'motif'));
 e.append(info('voiture',d+' min de voiture','jusqu\'à la gare '+de(g.nom)),info('train',g.t+' min de train',`jusqu'à ${ARR[A].nom}, ${how(g)}`),info('horloge',g.n+(g.n>1?' départs':' départ')+' le matin',precis()?'entre 6 h et 9 h 30':`pour arriver entre ${debut()} et 9 h 30`));
 const [a,b]=['maison','appartement'].map(k=>prixDe(c,k));
 e.append(a||b?info('prix',a?`Maison\u00a0: ${euros(a)}`:`Appartement\u00a0: ${euros(b)}`,a&&b?`Appartement\u00a0: ${euros(b)}`:`${a?'Appartement':'Maison'}\u00a0: trop peu de ventes`):info('prix','Prix au m² inconnu',sansVentes(c)?'ventes non publiées ici':'trop peu de ventes'));
 if(c.e)e.append(surPlace(c));
 e.append(el('p',`Cliquez pour voir la fiche${n?n>1?` et les ${n} autres gares`:' et l\'autre gare':''}.`,'geste'));return e;
}
function bulleGare(i){
 const e=el('div'),g=G[i],n=C.filter(c=>c.o.some(([k])=>k===i)).length,choisie=$('gare').value===String(i);
 e.append(enTete('Gare '+de(g.nom)),info('train',g.t+' min de train',`jusqu'à ${ARR[A].nom}, ${how(g)}`),info('horloge',g.n+(g.n>1?' départs':' départ')+' le matin',precis()?'entre 6 h et 9 h 30':`pour arriver entre ${debut()} et 9 h 30`),info('maison',lieux(n),'à 20 min de voiture ou moins'),el('p',choisie?'Cliquez pour revoir toutes les gares.':'Cliquez pour zoomer et ne garder que cette gare.','geste'));return e;
}

// Fiche : remplace la liste, « Retour » remet le focus et la position
function segment(n,t,c){const s=el('span',null,c),d=el('div');s.style.flex=t;d.append(el('small',maj(n)),el('b',t+' min'));s.append(ico(n),d);return s}
function porte(d,t){const p=el('div',null,'porte');p.setAttribute('role','img');p.setAttribute('aria-label',`${d} minutes de voiture au plus, puis ${t} minutes de train`);p.append(segment('voiture',d,''),segment('train',t,'train'));return p}
function alerte(t){const p=el('p',null,'alerte');p.append(ico('alerte'),el('span',t));return p}
function fiche(){
 const c=sel,F=$('fiche'),[i,d]=c.o[0],g=G[i],T=d+g.t;
 const haut=el('div',null,'vuehaut'),im=el('img'),r=bouton('','',()=>fermer(true));r.append(ico('retour'),'Retour à la liste');
 im.src=`paysages/${PAYSAGE[classe(T)-1]}.svg`;im.alt='';haut.append(im,r);
 const tete=el('div',null,'entete'),n=el('div'),h=el('h2',c.nom),m=el('p',String(T),'minutes');h.tabIndex=-1;h.id='tfiche';m.append(el('small',' min'));n.append(h,el('small',`${c.cp}, ${fr(c.pop||0)} habitants`));tete.append(n,m);
 const dl=el('dl');[['Gare conseillée',g.nom],['Trajet en train',how(g)[0].toUpperCase()+how(g).slice(1)],['Le matin',g.n+' départs'],['Gares à 20 min ou moins',c.o.length],...Object.keys(BIEN).map(b=>[BIEN[b][0]+' au m²',prixDe(c,b)?euros(prixDe(c,b)):inconnu(c)])].forEach(([a,b])=>{const x=el('div');x.append(el('dt',a),el('dd',b));dl.append(x)});
 F.replaceChildren(haut,tete,porte(d,g.t),el('p',`${T} min de voiture et de train, jusqu'à ${ARR[A].nom}. Ajoutez le stationnement, l'attente et la marche. Le trait sur la carte est un repère, pas le tracé exact.`,'doux petit'),dl);
 if(c.p){const v=Object.keys(BIEN).filter(b=>prixDe(c,b)).map(b=>`${fr(c.p[BIEN[b][1]+1])} ${BIEN[b][2]}`);F.append(el('p',`Prix médians des ventes de juillet 2021 à juin 2026 : ${v.join(' et ')}. Le prix d'un bien dépend de son état et de son terrain.`,'doux petit'))}
 // Les défauts se disent avant le bouton
 if(g.corr)F.append(alerte(g.corr>1?`Il faut changer ${g.corr} fois en route.`:'Il faut changer une fois en route.'));
 if(g.n<=4)F.append(alerte(`Seulement ${dep(g)}.`));
 F.append(bouton(`Voir ce qu'il y a autour de cette gare`,'second',()=>{fermer(false);$('gare').value=i;run();$('res').focus();montrer($('resultats'))}));
 if(c.e){
  const l=el('dl');EQ.forEach(([,nom],i)=>{const x=el('div'),e=c.e[i];x.append(el('dt',nom),el('dd',km(e)?`${NOMS[e[0]]}, ${e[1]} km`:fr(e),km(e)?'ailleurs':''));l.append(x)});
  F.append(el('h3','Écoles, commerces et santé'),l,el('p','Nombre dans la commune au 1er janvier 2025 (source : Insee). Sinon, commune la plus proche, à vol d\'oiseau.','doux petit'));
 }
 if(c.o.length<2)return;
 const N=4,R=c.o.slice(1),ul=el('ul',null,'autres');ul.setAttribute('role','list');
 const ligne=([k,v])=>{const x=G[k],li=el('li'),a=el('div'),b=el('b',x.nom);a.append(b,el('small',`${v} min en voiture, ${x.t} min en train, ${how(x)}`),el('small',dep(x)));li.append(a,etiquette(v+x.t));return li};
 ul.append(...R.slice(0,N).map(ligne));F.append(el('h3','Les autres gares à 20 min ou moins'),ul);
 if(R.length>N)F.append(bouton(`Voir ${R.length-N} gare${R.length-N>1?'s':''} de plus`,'second',e=>{const L=R.slice(N).map(ligne);ul.append(...L);e.target.remove();const t=L[0].querySelector('b');t.tabIndex=-1;t.focus()}));
}
function pick(c,source){
 if($('fiche').hidden)retour={nom:c,y:scrollY,source:!!source};
 sel=dernier=c;fiche();$('liste').hidden=true;$('fiche').hidden=false;$('resultats').setAttribute('aria-labelledby','tfiche');
 peindre();$('tfiche').focus({preventScroll:true});montrer($('resultats'));
 // Depuis la liste, la carte montre tout le trajet ; depuis la carte, elle ne bouge pas
 auto=false;tracer(c,!!source);
}
function fermer(rendre){
 if($('fiche').hidden)return;const c=sel;sel=null;tracer(null);if(rendre)liste();$('fiche').hidden=true;$('fiche').replaceChildren();$('liste').hidden=false;$('resultats').setAttribute('aria-labelledby','res');peindre();
 if(!rendre)return;
 const k=rows.findIndex(r=>r.c===c),b=k>=0&&$('ligne').children[k+1]?.querySelector('button');
 if(retour?.source&&b){scrollTo({top:retour.y,behavior:'instant'});b.focus({preventScroll:true})}else{$('res').focus({preventScroll:true});montrer($('resultats'))}
}

function trouver(T){
 const q=plat($('q').value.trim()),m=+$('prix').value,E=voulus(),loin=+$('loin').value,L=[];
 C.forEach(c=>{const o=best(c),p=m&&prixDe(c);if(!o||m&&!(p&&p<=m)||E.some(i=>km(c.e[i])>loin))return;const t=o[1]+G[o[0]].t;if(t<=T&&(!q||c.key.includes(q)))L.push({c,i:o[0],d:o[1],t})});return L;
}
function run(){
 curseur();if(!C)return;finir();notePrix();
 const s=$('tri').value,nom=(x,y)=>x.c.nom.localeCompare(y.c.nom,'fr');
 rows=trouver(total()).sort((x,y)=>(s==='nom'?0:s==='pop'?y.c.pop-x.c.pop:s==='prix'?(prixDe(x.c)||1e9)-(prixDe(y.c)||1e9):s==='d'?x.d-y.d||x.t-y.t:x.t-y.t)||nom(x,y));
 par=new Map(rows.map(r=>[r.c,r]));shown=PAGE;$('lc4').hidden=total()<999&&total()<=60;
 const n=[$('car').value!=='20',$('gare').value!=='',$('corr').checked,$('prix').value!=='',voulus().length].filter(Boolean).length;
 $('actifs').textContent=n?` (${n} réglage${n>1?'s':''})`:'';$('sans').hidden=!n&&$('bien').value==='maison'&&$('loin').value==='0';$('raz').hidden=!n&&!$('q').value&&$('tot').value===DEFAUT;
 fermer(false);liste();peindre();viser();dire(titre());
}
const DEFAUT='60';
// Critères du panneau « Affiner » ; le temps total, la recherche et le tri n'en font pas partie
function sansCriteres(){$('car').value='20';$('gare').value='';$('corr').checked=false;$('prix').value='';$('bien').value='maison';document.querySelectorAll('[name=eq]').forEach(e=>e.checked=false);$('loin').value='0'}
function effacer(){sansCriteres();$('q').value='';$('tot').value=DEFAUT;run();$('res').focus({preventScroll:true});montrer($('resultats'))}

function theme(){
 P={c1:css('--t1'),c2:css('--t2'),c3:css('--t3'),c4:css('--t4'),zone:css('--surface'),encre:css('--encre'),bord:css('--trait-fort'),surface:css('--surface')};if(!C)return;
 tourC.setStyle({color:P.bord});hors.setStyle({fillColor:P.zone,color:P.encre});gm.forEach(grossir);peindre();
}
const lire=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});

// Change la gare d'arrivée : temps des gares, gares utilisables de chaque commune, zones et textes
function arrivee(id){
 A=Math.max(0,ARR.findIndex(a=>a.id===id));$('arr').value=ARR[A].id;const d=ARR[A].nom,garde=sel;
 G.forEach(g=>{g.ok=!!g.a[A];[g.t,g.n,g.corr]=g.a[A]||[]});
 C.forEach(c=>c.o=c.toutes.filter(([i])=>G[i].ok).sort((x,y)=>x[1]*1.5+G[x[0]].t-y[1]*1.5-G[y[0]].t));
 const avant=$('gare').value,o0=el('option','Toutes les gares');o0.value='';
 $('gare').replaceChildren(o0,...G.map((g,i)=>[g,i]).filter(x=>x[0].ok).sort((x,y)=>x[0].nom.localeCompare(y[0].nom,'fr')).map(([g,i])=>{const o=el('option',g.nom);o.value=i;return o}));
 $('gare').value=avant!==''&&G[+avant]?.ok?avant:'';
 // Toutes les bordures, sous les communes qui les recouvrent : il ne reste que le tour de l'ensemble
 RAIL=VOIES[A];voies.forEach(l=>l.setLatLngs(RAIL.map(flip)));
 tourC.setLatLngs([...hors.getLatLngs(),...C.filter(c=>c.o.length).flatMap(c=>c.l.getLatLngs())]);
 gm.forEach((m,i)=>G[i].ok?m.addTo(map):m.remove());
 document.title=`${V.nom}, arrivée ${d} : à combien de minutes voulez-vous vivre ? | Pied-à-TER`;
 $('csv').href=`villes/${V.id}/communes${A?'-'+ARR[A].id:''}.csv`;$('csv').textContent=`télécharger la liste de ${V.nom}, arrivée ${d} (CSV)`;
 $('mtrain').textContent=ARR[A].trains?`C'est la durée habituelle des trajets les plus rapides pour arriver entre ${debut()} et 9 h 30, le mardi 12 janvier 2027, d'après les horaires de la SNCF. Seuls les trains régionaux comptent : ni métro, ni tram, ni car, ni TGV.`:(precis()?'C\'est la durée habituelle des trajets les plus rapides entre 6 h et 9 h 30, le mardi 12 janvier 2027.':'C\'est la durée habituelle des trajets les plus rapides pour arriver entre 7 h 30 et 9 h 30, le mardi 12 janvier 2027. Ces temps sont estimés\u00a0: comptez quelques minutes d\'écart.')+` Le métro ou le tram est compté quand le train n'arrive pas à ${d}.`;
 $('ligne').classList.add('neuf');setTimeout(()=>$('ligne').classList.remove('neuf'),700);
 theme();run();reperer();ajuster();nommer();deployer();
 if(garde?.o.length){sel=garde;tracer(garde);fiche();$('liste').hidden=true;$('fiche').hidden=false;$('resultats').setAttribute('aria-labelledby','tfiche');peindre()}
}

function cadrer(zone,anime){
 if(!ZO.length)return;
 // Le bas de la carte peut dépasser de l'écran : on cadre sur la partie visible, tant que la personne n'a pas bougé la carte
 const r=$('map').getBoundingClientRect(),bas=large.matches?Math.min(r.height*.5,Math.max(0,r.bottom-innerHeight)):0;
 const B=zone||tourC.getBounds(),o={paddingTopLeft:[8,8],paddingBottomRight:[8,8+bas]};
 if(anime&&!calme.matches)map.flyToBounds(B,{...o,duration:.9});else map.fitBounds(B,{...o,animate:false});
}
// Gare choisie, sur la carte ou dans le menu : elle passe en jaune et la carte montre ses 20 minutes de voiture. Sans gare, retour à l'ensemble.
let gareVue='';
// Gares et voies s'affinent sur la vue d'ensemble et grossissent quand on zoome
const ampleur=()=>Math.max(G.length>150?2.8:3.8,Math.min(6,3.8+(map.getZoom()-9)*1.1-(G.length>150?1:0)));
const rayon=i=>ampleur()+(String(i)===$('gare').value?4:0);
function grossir(m,i){const g=String(i)===$('gare').value;m.setStyle({color:P.encre,fillColor:g?css('--colza'):P.surface,weight:g?4.5:Math.max(1.25,ampleur()*.45)}).setRadius(rayon(i))}
function ajuster(){if(!C)return;const e=ampleur();gm.forEach(grossir);voies.forEach((l,i)=>l.setStyle({weight:(i?.5:1.05)*Math.max(2.8,Math.min(5,e*.9))}))}
// Noms : les communes les plus peuplées d'abord, jamais l'un sur l'autre, ni sur une gare ou sur le repère d'arrivée. Zoomer en montre davantage.
let noms=new Map(),plan=new Map();
const regle=el('canvas').getContext('2d');
// Rectangles rangés par carreaux de 128 px, pour ne comparer un nom qu'à ses voisins
const choc=(b,c,x=0,y=0)=>b[0]-x<c[2]&&b[2]+x>c[0]&&b[1]-y<c[3]&&b[3]+y>c[1];
const cle=(i,j)=>i*1e6+j;
function carreaux(){
 const M=new Map(),tour=(b,x,y,f)=>{for(let i=b[0]-x>>7;i<=b[2]+x>>7;i++)for(let j=b[1]-y>>7;j<=b[3]+y>>7;j++)if(f(cle(i,j)))return true;return false};
 return {met:b=>tour(b,0,0,k=>{M.has(k)?M.get(k).push(b):M.set(k,[b])}),touche:(b,x=0,y=0)=>tour(b,x,y,k=>M.get(k)?.some(c=>choc(b,c,x,y)))};
}
function placer(){
 const z=map.getZoom(),px=p=>map.project([p[1],p[0]],z),K=8,rail=new Set(),pris=carreaux(),grandes=carreaux(),arrets=carreaux(),e=ampleur()+2,loin=Math.max(0,Math.min(1,(11-z)/2)),mx=20+22*loin,my=13+15*loin,recul=z-map.getBoundsZoom(tourC.getBounds());plan=new Map();
 RAIL.forEach(l=>{const q=l.map(px);for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],n=Math.max(1,Math.ceil(a.distanceTo(b)/K));for(let k=0;k<=n;k++)rail.add(cle(Math.floor((a.x+(b.x-a.x)*k/n)/K),Math.floor((a.y+(b.y-a.y)*k/n)/K)))}});
 G.forEach(g=>{if(!g.ok)return;const d=px(g.xy);arrets.met([d.x-e,d.y-e,d.x+e,d.y+e])});
 const a=px(ARR[A].xy),pl=pin?.getElement()?.querySelector('.plaque'),w=(pl?.offsetWidth||120)/2+4,hp=(pl?.offsetHeight||32)+24;
 const fixe=[[a.x-13,a.y-13,a.x+13,a.y+13],[a.x-w,a.y-hp,a.x+w,a.y-8]];
 regle.font=getComputedStyle(map.getPane('noms')).getPropertyValue('--nom').trim();
 // « Toulouse » est inutile sous le repère « Toulouse Matabiau »
 const L=C.filter(c=>c.o.length).sort((x,y)=>y.pop-x.pop).slice(0,Math.max(45,C.length/4)*3.2**Math.max(0,recul));if(!ARR.every(x=>x.nom.includes(V.nom)))L.unshift({nom:V.nom,xy:V.xy});
 // Vue d'ensemble : une ville n'est nommée que si c'est la plus grande des environs
 const R=65*loin;
 for(const c of L){
  const p=px(c.xy);if(R){const b=[p.x,p.y,p.x+1,p.y+1];if(grandes.touche(b,R,R))continue;grandes.met(b)}
  const l=regle.measureText(c.nom).width/2+1,h=9,g=e+3;let mieux,prix=Infinity;
  for(const [x,y] of [[0,-g-h],[0,g+h],[g+l,0],[-g-l,0],[l*.7,-g-h],[-l*.7,-g-h],[l*.7,g+h],[-l*.7,g+h],[0,-g-h-9],[0,g+h+9]]){
   const b=[p.x+x-l,p.y+y-h,p.x+x+l,p.y+y+h];
   if(fixe.some(f=>choc(b,f))||pris.touche(b,mx,my)||arrets.touche(b))continue;
   let n=Math.abs(x)*.02+Math.abs(y)*.04;for(let i=Math.floor(b[0]/K);i<=b[2]/K;i++)for(let j=Math.floor(b[1]/K);j<=b[3]/K;j++)if(rail.has(cle(i,j)))n++;
   if(n<prix){prix=n;mieux=[x,y,b]}
  }
  if(mieux&&prix<7){pris.met(mieux[2]);plan.set(c.nom+c.xy,{c,x:mieux[0],y:mieux[1],l})}
 }
}
function montrerNoms(){
 // Un nom coupé par le bord de la carte ou par les boutons de zoom n'est pas affiché
 const t=map.getSize(),entier=n=>{const p=map.latLngToContainerPoint([n.c.xy[1],n.c.xy[0]]);return p.x+n.x-n.l>3&&p.x+n.x+n.l<t.x-3&&p.y+n.y>9&&p.y+n.y<t.y-9&&!(p.x+n.x-n.l<66&&p.y+n.y<120)};
 noms.forEach((b,k)=>{const n=plan.get(k);if(!n||n.x!==b.options.offset[0]||n.y!==b.options.offset[1]||!entier(n)){b.remove();noms.delete(k)}});
 plan.forEach((n,k)=>{if(!noms.has(k)&&entier(n))noms.set(k,L.tooltip({pane:'noms',permanent:true,direction:'center',className:'v',offset:[n.x,n.y],interactive:false}).setLatLng([n.c.xy[1],n.c.xy[0]]).setContent(el('span',n.c.nom)).addTo(map))});
}
let vuZ;
function nommer(){if(!C||!ARR[A])return;vuZ=map.getZoom();placer();montrerNoms()}
function viser(){
 const g=$('gare').value;if(g===gareVue)return;
 [gareVue,g].forEach(i=>{const m=gm[i];if(i===''||!m)return;grossir(m,+i);if(i===g&&m._map)m.bringToFront()});
 gareVue=g;auto=g==='';cadrer(g===''?null:ZO[+g],true);
}

async function ville(id,arr){
 const v=IDX.find(x=>x.id===id)||IDX[0];
 if(V===v&&C){tour++;$('ville').value=v.id;arrivee(arr);return}
 const n=++tour;$('ville').value=v.id;
 $('resultats').setAttribute('aria-busy','true');if(C)fermer(false);$('res').textContent=`Chargement de ${v.nom}…`;dire(`Chargement de ${v.nom}`,0);
 const [d,geo]=await Promise.all(['data','geo'].map(f=>lire(`villes/${v.id}/${f}.json`)));
 if(n!==tour)return;
 V=v;couches.forEach(l=>l.remove());gm.forEach(m=>m.remove());noms.forEach(t=>t.remove());noms=new Map();plan=new Map();couches=[];sel=dernier=null;rows=[];par=new Map();$('q').value='';$('gare').value=gareVue='';
 ARR=d[0].arrivees;G=d[0].gares;NOMS=d[0].noms;C=d.slice(1);C.forEach(c=>{c.key=plat(c.nom+' '+c.cp);c.toutes=c.o});
 $('arr').replaceChildren(...ARR.map(a=>{const o=el('option',a.nom);o.value=a.id;return o}));
 $('mexcl').textContent=`Non listé\u00a0: ${v.exclues}, où les transports urbains suffisent.`;
 const add=l=>(couches.push(l.addTo(map)),l),poly=p=>p.map(q=>q.map(flip));
 ZO=geo.zone.map(([x0,y0,x1,y1])=>L.latLngBounds([y0,x0],[y1,x1]));VOIES=geo.rail;
 tourC=add(L.polygon([],{renderer:R.zone,pane:'zone',fill:false,weight:3.5,lineJoin:'round',interactive:false}));
 hors=add(L.polygon(geo.hors.map(poly),{renderer:R.com,pane:'com',weight:.6,opacity:.11,fillOpacity:1,interactive:false}));
 C.forEach((c,i)=>{c.l=L.polygon(poly(geo.com[i]),{renderer:R.com,pane:'com'}).on('click',()=>{if(!c.o.length)return;pick(c);if(doigt.matches)setTimeout(()=>c.l.closeTooltip())}).bindTooltip(bulle(()=>bulleCommune(c),{sticky:true}))});
 add(L.featureGroup(C.map(c=>c.l)));
 // Voies ferrées : trait foncé bordé de clair, lisible sur toutes les couleurs de temps, en clair comme en sombre
 voies=['--chaux','--sur-tuile'].map(c=>add(L.polyline([],{renderer:R.rail,pane:'rail',color:css(c),opacity:1,smoothFactor:.5,interactive:false})));
 gm=G.map((x,i)=>L.circleMarker([x.xy[1],x.xy[0]],{renderer:R.gares,pane:'gares',fillOpacity:1}).bindTooltip(bulle(()=>bulleGare(i))).on('click',()=>{$('gare').value=$('gare').value===String(i)?'':i;run();setTimeout(()=>gm[i]?.closeTooltip())}).on('mouseover',e=>e.target.setRadius(rayon(i)+3)).on('mouseout',e=>e.target.setRadius(rayon(i))));
 tourC.setLatLngs(C.flatMap(c=>c.l.getLatLngs()));auto=true;cadrer();
 $('resultats').removeAttribute('aria-busy');arrivee(arr);
}
const rate=e=>{const t="Les données ne répondent pas. Vérifiez votre connexion, puis rechargez la page.";$('resultats').removeAttribute('aria-busy');$('res').textContent=t;dire(t,0);console.error(e)};
// Adresse : #lyon ou #lyon-perrache
const route=()=>{const [,v,a]=location.hash.match(/^#([a-z]+)-?(.*)$/)||[];return ville(v,a).catch(rate)};

async function start(){
 IDX=await lire('villes/index.json');
 $('ville').append(...[...IDX].sort((a,b)=>a.nom.localeCompare(b.nom,'fr')).map(v=>{const o=el('option',v.nom);o.value=v.id;return o}));
 $('ville').addEventListener('change',()=>{location.hash=$('ville').value});
 $('arr').addEventListener('change',()=>{location.hash=V.id+($('arr').selectedIndex?'-'+$('arr').value:'')});
 const bouge=!calme.matches;
 map=L.map('map',{zoomSnap:.25,minZoom:6,maxZoom:14,attributionControl:false,zoomControl:false,zoomAnimation:bouge,fadeAnimation:bouge,inertia:bouge}).setView([45.76,4.86],8);
 L.control.zoom({zoomInTitle:'Zoomer',zoomOutTitle:'Dézoomer'}).addTo(map);
 map.getPane('mapPane').setAttribute('aria-hidden','true');
 ['zone','com','rail','gares','trajet','noms','arrivee'].forEach((n,i)=>{const p=map.createPane(n);p.style.zIndex=300+i*50;if(n!=='com'&&n!=='gares')p.style.pointerEvents='none'});
 R={zone:L.canvas({pane:'zone'}),com:L.canvas({pane:'com'}),rail:L.svg({pane:'rail'}),gares:L.svg({pane:'gares'}),trajet:L.svg({pane:'trajet',padding:1})};
 ['wheel','pointerdown','keydown'].forEach(t=>$('map').addEventListener(t,e=>{if(e.key!=='Tab')auto=false},{passive:true}));
 map.on('zoomend',()=>{ajuster();nommer()}).on('moveend',()=>{if(C&&map.getZoom()===vuZ)montrerNoms()});document.fonts.ready.then(nommer);
 let pause;addEventListener('scroll',()=>{clearTimeout(pause);pause=setTimeout(()=>{if(auto&&large.matches)cadrer()},120)},{passive:true});
 ['car','gare','corr','tri','prix','bien','loin'].forEach(i=>$(i).addEventListener('change',run));document.querySelectorAll('[name=eq]').forEach(e=>e.addEventListener('change',run));['tot','q'].forEach(i=>$(i).addEventListener('input',run));
 addEventListener('hashchange',route);await route();
}

// Liens internes : on déplace le focus sans toucher à l'adresse, qui garde la ville choisie
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const c=$(a.hash.slice(1));if(!c)return;e.preventDefault();c.focus({preventScroll:true});c.scrollIntoView({behavior:calme.matches?'auto':'smooth'})}));
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('fiche').contains(document.activeElement))fermer(true);else if(C)[...C.map(c=>c.l),...gm].forEach(l=>l.closeTooltip())});
$('f').addEventListener('submit',e=>{e.preventDefault();$('res').focus({preventScroll:true});montrer($('resultats'))});
$('raz').addEventListener('click',effacer);
// Le bouton disparaît : le focus revient sur « Affiner » ; la page n'y remonte que s'il est hors de l'écran
$('sans').addEventListener('click',()=>{sansCriteres();run();$('plus').querySelector('summary').focus()});
$('more').addEventListener('click',()=>{const k=shown;shown+=PAGE;liste();$('ligne').children[k+1]?.querySelector('button').focus()});
$('copy').addEventListener('click',async()=>{const b=$('copy');let t;try{await navigator.clipboard.writeText(rows.map(r=>r.c.nom+' ('+r.c.cp+')').join('\n'));t=rows.length>1?fr(rows.length)+' noms copiés':'1 nom copié'}catch(e){t='Copie refusée par le navigateur'}b.textContent=t;dire(t,0);setTimeout(()=>b.textContent='Copier la liste',4000)});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
start().catch(rate);
}
