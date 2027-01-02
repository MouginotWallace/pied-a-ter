// Carte Leaflet : communes colorées, voies, gares, noms, repère d'arrivée et trajet de la fiche ouverte
/* global L */
import {$,el,css,flip,ico,calme,doigt,moyen,euros,parM2,duree} from './outils.js?v=22';
import {E,F,classe,vente,prixM2,aeroport,ski} from './etat.js?v=22';
import {bulleCommune,bulleGare} from './fiche.js?v=22';
// Leaflet rend chaque gare atteignable au clavier, sans nom : 91 arrêts inutiles à Lyon. La liste et le menu « Gare de départ » les remplacent.
L.Layer.include({_addFocusListeners(){}});
let map,R,P={},couches=[],ZO=[],tourC,hors,voies=[],RAIL=[],VOIES=[],gm=[],auto=true,surCommune,surGare;

// Ce que montrent les couleurs. arr : arrondi des seuils, calculés pour faire quatre groupes égaux
export const MODES={
 t:{nom:'Temps total',val:(c,r)=>r.t,f:duree},
 prix:{nom:'Prix habituel du bien',val:c=>vente(c)?vente(c)[2]*1000:null,arr:10000,f:euros},
 m2:{nom:'Prix au m²',val:c=>prixM2(c),arr:50,f:parM2},
 aero:{nom:'Temps jusqu\'à l\'aéroport',val:c=>aeroport(c)?.min,arr:5,f:duree},
 ski:{nom:'Temps jusqu\'au ski',val:c=>ski(c)?.min,arr:5,f:duree},
};
let seuils=[30,45,60];
function calibrer(){
 const M=MODES[E.mode];if(E.mode==='t'){seuils=[30,45,60];return}
 const V=E.rows.map(r=>M.val(r.c,r)).filter(v=>v!=null).sort((a,b)=>a-b);
 seuils=V.length?[...new Set([.25,.5,.75].map(q=>Math.round(V[Math.floor(q*(V.length-1))]/M.arr)*M.arr))]:[];
}
const teinteDe=(c,r)=>{if(E.mode==='t')return P['c'+classe(r.t)];const v=MODES[E.mode].val(c,r);if(v==null)return P.zone;let k=0;while(k<seuils.length&&v>seuils[k])k++;return P['c'+(k+1)]};
export function legende(){
 const M=MODES[E.mode],li=(c,t)=>{const x=el('li');x.append(el('i',null,c),t);return x},f=M.f,s=seuils;
 const L=s.map((v,k)=>li('c'+(k+1),k?E.mode==='t'?`${s[k-1]+1} à ${v}\u00a0min`:`${f(s[k-1])} à ${f(v)}`:`${f(v)} ou moins`));
 if(s.length&&(E.mode!=='t'||F.t>60))L.push(li('c'+(s.length+1),`Plus de ${f(s.at(-1))}`));
 L.push(li('z',E.mode==='t'?'Hors de vos critères':'Inconnu, ou hors de vos critères'),li('g','Gare'),li('a','Votre arrivée'));$('legende').replaceChildren(...L);
}

let vague=Infinity,image=0,garantie=0;// vague : temps jusqu'où la carte est déjà coloriée
export function teinte(c,fort=c===E.sel){const r=E.par.get(c),v=r&&r.t<=vague;c.l.setStyle({fillColor:v?teinteDe(c,r):P.zone,fillOpacity:c.o.length?1:0,color:P.encre,weight:fort?4:.6,opacity:fort?1:v?.28:c.o.length?.11:0});if(fort)c.l.bringToFront()}
export function peindre(){calibrer();E.C.forEach(c=>teinte(c));if(E.sel)E.sel.l.bringToFront()}
// Les couleurs partent de la gare d'arrivée et gagnent les communes, de la plus proche à la plus lointaine
export function finir(){cancelAnimationFrame(image);clearTimeout(garantie);if(vague<Infinity){vague=Infinity;peindre()}}
export function deployer(){
 if(calme.matches||document.hidden||!E.rows.length)return;
 const Q=E.rows.slice().sort((a,b)=>a.t-b.t),max=Q[Q.length-1].t,t0=performance.now();let k=0;vague=0;peindre();
 const pas=t=>{vague=Math.max(0,(t-t0)/1100*max);while(k<Q.length&&Q[k].t<=vague)teinte(Q[k++].c);if(k<Q.length)image=requestAnimationFrame(pas);else finir()};
 image=requestAnimationFrame(pas);garantie=setTimeout(finir,2500);
}
// Repère de la gare d'arrivée
let pin;
function reperer(){
 const e=el('div'),p=el('span',null,'plaque'),a=E.ARR[E.A];p.append(ico('train'),a.nom);e.append(el('span',null,'rond'),p);
 pin?.remove();pin=L.marker([a.xy[1],a.xy[0]],{pane:'arrivee',interactive:false,keyboard:false,icon:L.divIcon({className:'pin',iconSize:[0,0],html:e})}).addTo(map);
}
// Trajet de la fiche ouverte : pointillés pour la voiture, trait plein pour le train. Un repère, pas le tracé exact.
let trait,vueAvant=null;// vueAvant : la carte y revient quand on ferme la fiche, sauf si la personne l'a bougée entre-temps
export function tracer(c,cadre){
 trait?.remove();trait=null;
 if(!c){if(vueAvant){const v=vueAvant;vueAvant=null;auto=v.auto;if(auto)cadrer(null,true);else if(calme.matches)map.setView(v.centre,v.zoom,{animate:false});else{map.flyTo(v.centre,v.zoom,{duration:.6});vol=true}}return}// flyTo s'interrompt si un autre cadrage suit, pas setView
 if(cadre)vueAvant??={auto,centre:map.getCenter(),zoom:map.getZoom()};auto=false;
 const ll=p=>L.latLng(p[1],p[0]),a=ll(c.xy),b=ll(E.G[c.o[0][0]].xy),d=ll(E.ARR[E.A].xy),p=map.project(b,12),q=map.project(d,12),m=p.add(q).divideBy(2).add([(q.y-p.y)*.16,(p.x-q.x)*.16]);
 const arc=Array.from({length:33},(_,k)=>{const t=k/32,u=1-t;return map.unproject(p.multiplyBy(u*u).add(m.multiplyBy(2*u*t)).add(q.multiplyBy(t*t)),12)});
 const T=(pts,color,weight,className,dashArray)=>L.polyline(pts,{renderer:R.trajet,pane:'trajet',interactive:false,noClip:true,smoothFactor:0,color,weight,opacity:1,className,dashArray});
 const train=[T(arc,css('--sur-tuile'),9,'trace'),T(arc,css('--tuile'),5,'trace')];
 trait=L.layerGroup([T([a,b],P.surface,8,'route'),T([a,b],css('--sur-tuile'),4,'route','1 8'),...train,L.circleMarker(b,{renderer:R.trajet,pane:'trajet',interactive:false,radius:7,weight:3,color:css('--sur-tuile'),fillColor:css('--colza'),fillOpacity:1})]).addTo(map);
 train.forEach(l=>l.getElement()?.setAttribute('pathLength',1));
 if(!cadre)return;
 map.fitBounds(L.latLngBounds([a,b,d]),{paddingTopLeft:[60,70],paddingBottomRight:[60,50+cache()],maxZoom:11.5,animate:!calme.matches});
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

// Carte touchée en plein recadrage : elle se pose là où elle est. Sans cela, Leaflet garde les communes à leur ancienne place et les clics tombent à côté.
let vol=false;
function poser(){if(vol)map.setView(map.getCenter(),map.getZoom(),{reset:true})}
// Le bas de la carte peut dépasser de l'écran : on cadre sur la partie visible, tant que la personne n'a pas bougé la carte
function cache(){const r=$('map').getBoundingClientRect();return moyen.matches&&r.top>0?Math.min(r.height*.5,Math.max(0,r.bottom-innerHeight)):0}
export function cadrer(zone,anime){
 if(!ZO.length||!map.getSize().x)return;
 const B=zone||tourC.getBounds(),o={paddingTopLeft:[8,8],paddingBottomRight:[8,8+cache()]};
 if(anime&&!calme.matches){map.flyToBounds(B,{...o,duration:.9});vol=true}else map.fitBounds(B,{...o,animate:false});
}
// La carte a changé de place ou de taille (onglet, panneau replié, rotation)
export function taille(){if(!map)return;map.invalidateSize({animate:false});if(!E.C)return;if(auto)cadrer();else nommer()}
// Gare choisie, sur la carte ou dans le menu : elle passe en jaune et la carte montre ses 20 minutes de voiture. Sans gare, retour à l'ensemble.
let gareVue='';
// Gares et voies s'affinent sur la vue d'ensemble et grossissent quand on zoome
const ampleur=()=>Math.max(E.G.length>150?2.8:3.8,Math.min(6,3.8+(map.getZoom()-9)*1.1-(E.G.length>150?1:0)));
const choisie=i=>F.gare!==''&&+F.gare===i;
const rayon=i=>ampleur()+(choisie(i)?4:0);
function grossir(m,i){const g=choisie(i);m.setStyle({color:P.encre,fillColor:g?css('--colza'):P.surface,weight:g?4.5:Math.max(1.25,ampleur()*.45)}).setRadius(rayon(i))}
function ajuster(){if(!E.C)return;const e=ampleur();gm.forEach(grossir);voies.forEach((l,i)=>l.setStyle({weight:(i?.5:1.05)*Math.max(2.8,Math.min(5,e*.9))}))}
export function viser(){
 const g=String(F.gare);if(g===gareVue)return;
 [gareVue,g].forEach(i=>{const m=gm[i];if(i===''||!m)return;grossir(m,+i);if(i===g&&m._map)m.bringToFront()});
 gareVue=g;auto=g==='';cadrer(g===''?null:ZO[+g],true);
}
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
 const {C,G,ARR,A,V}=E,z=map.getZoom(),px=p=>map.project([p[1],p[0]],z),K=8,rail=new Set(),pris=carreaux(),grandes=carreaux(),arrets=carreaux(),e=ampleur()+2,loin=Math.max(0,Math.min(1,(11-z)/2)),mx=20+22*loin,my=13+15*loin,recul=z-map.getBoundsZoom(tourC.getBounds());plan=new Map();
 RAIL.forEach(l=>{const q=l.map(px);for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],n=Math.max(1,Math.ceil(a.distanceTo(b)/K));for(let k=0;k<=n;k++)rail.add(cle(Math.floor((a.x+(b.x-a.x)*k/n)/K),Math.floor((a.y+(b.y-a.y)*k/n)/K)))}});
 G.forEach(g=>{if(!g.ok)return;const d=px(g.xy);arrets.met([d.x-e,d.y-e,d.x+e,d.y+e])});
 const a=px(ARR[A].xy),pl=pin?.getElement()?.querySelector('.plaque'),w=(pl?.offsetWidth||120)/2+4,hp=(pl?.offsetHeight||32)+24;
 const fixe=[[a.x-13,a.y-13,a.x+13,a.y+13],[a.x-w,a.y-hp,a.x+w,a.y-8]];
 regle.font=getComputedStyle(map.getPane('noms')).getPropertyValue('--nom').trim();
 // « Toulouse » est inutile sous le repère « Toulouse Matabiau »
 const Q=C.filter(c=>c.o.length).sort((x,y)=>y.pop-x.pop).slice(0,Math.max(45,C.length/4)*3.2**Math.max(0,recul));if(!ARR.every(x=>x.nom.includes(V.nom)))Q.unshift({nom:V.nom,xy:V.xy});
 // Vue d'ensemble : une ville n'est nommée que si c'est la plus grande des environs
 const ray=65*loin;
 for(const c of Q){
  const p=px(c.xy);if(ray){const b=[p.x,p.y,p.x+1,p.y+1];if(grandes.touche(b,ray,ray))continue;grandes.met(b)}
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
function nommer(){if(!E.C||!E.ARR[E.A]||!map.getSize().x)return;vuZ=map.getZoom();placer();montrerNoms()}

export function theme(){
 P={c1:css('--t1'),c2:css('--t2'),c3:css('--t3'),c4:css('--t4'),zone:css('--surface'),encre:css('--encre'),bord:css('--trait-fort'),surface:css('--surface')};if(!E.C)return;
 tourC.setStyle({color:P.bord});hors.setStyle({fillColor:P.zone,color:P.encre});gm.forEach(grossir);peindre();
}
// Nouvelle ville : communes, gares et voies
export function dessiner(geo){
 const {C,G}=E;couches.forEach(l=>l.remove());gm.forEach(m=>m.remove());noms.forEach(t=>t.remove());noms=new Map();plan=new Map();couches=[];gareVue='';vueAvant=null;
 const add=l=>(couches.push(l.addTo(map)),l),poly=p=>p.map(q=>q.map(flip));
 ZO=geo.zone.map(([x0,y0,x1,y1])=>L.latLngBounds([y0,x0],[y1,x1]));VOIES=geo.rail;
 tourC=add(L.polygon([],{renderer:R.zone,pane:'zone',fill:false,weight:3.5,lineJoin:'round',interactive:false}));
 hors=add(L.polygon(geo.hors.map(poly),{renderer:R.com,pane:'com',weight:.6,opacity:.11,fillOpacity:1,interactive:false}));
 C.forEach((c,i)=>{c.l=L.polygon(poly(geo.com[i]),{renderer:R.com,pane:'com'}).on('click',e=>{if(!c.o.length)return;vise=e.originalEvent;surCommune(c);if(doigt.matches)setTimeout(()=>c.l.closeTooltip())}).bindTooltip(bulle(()=>bulleCommune(c),{sticky:true}))});
 add(L.featureGroup(C.map(c=>c.l)));
 // Voies ferrées : trait foncé bordé de clair, lisible sur toutes les couleurs de temps, en clair comme en sombre
 voies=['--chaux','--sur-tuile'].map(c=>add(L.polyline([],{renderer:R.rail,pane:'rail',color:css(c),opacity:1,smoothFactor:.5,interactive:false})));
 gm=G.map((x,i)=>L.circleMarker([x.xy[1],x.xy[0]],{renderer:R.gares,pane:'gares',fillOpacity:1}).bindTooltip(bulle(()=>bulleGare(i))).on('click',e=>{vise=e.originalEvent;surGare(i);setTimeout(()=>gm[i]?.closeTooltip())}).on('mouseover',e=>e.target.setRadius(rayon(i)+3)).on('mouseout',e=>e.target.setRadius(rayon(i))));
 tourC.setLatLngs(C.flatMap(c=>c.l.getLatLngs()));auto=true;cadrer();
}
// Nouvelle gare d'arrivée : tour de l'ensemble, voies et gares utiles
export function arriver(){
 // Toutes les bordures, sous les communes qui les recouvrent : il ne reste que le tour de l'ensemble
 RAIL=VOIES[E.A];voies.forEach(l=>l.setLatLngs(RAIL.map(flip)));
 tourC.setLatLngs([...hors.getLatLngs(),...E.C.filter(c=>c.o.length).flatMap(c=>c.l.getLatLngs())]);
 gm.forEach((m,i)=>E.G[i].ok?m.addTo(map):m.remove());theme();
}
export function apresArrivee(){reperer();ajuster();nommer();deployer()}
export const fermerBulles=()=>{if(E.C)[...E.C.map(c=>c.l),...gm].forEach(l=>l.closeTooltip())};
// Clic sur le fond, là où il n'y a ni commune ni gare à ouvrir. Court délai : un double-clic zoome, sans rien fermer.
let vise,fond,avantClic,zoome=false;
export function demarrer(f,g,surFond){
 surCommune=f;surGare=g;const bouge=!calme.matches;
 map=L.map('map',{zoomSnap:.25,minZoom:6,maxZoom:14,attributionControl:false,zoomControl:false,zoomAnimation:bouge,fadeAnimation:bouge,inertia:bouge}).setView([45.76,4.86],8);
 L.control.zoom({zoomInTitle:'Zoomer',zoomOutTitle:'Dézoomer'}).addTo(map);
 map.getPane('mapPane').setAttribute('aria-hidden','true');
 ['zone','com','rail','gares','trajet','noms','arrivee'].forEach((n,i)=>{const p=map.createPane(n);p.style.zIndex=300+i*50;if(n!=='com'&&n!=='gares')p.style.pointerEvents='none'});
 R={zone:L.canvas({pane:'zone'}),com:L.canvas({pane:'com'}),rail:L.svg({pane:'rail'}),gares:L.svg({pane:'gares'}),trajet:L.svg({pane:'trajet',padding:1})};
 ['wheel','pointerdown','keydown'].forEach(t=>$('map').addEventListener(t,e=>{if(e.key==='Tab'||e.key==='Escape')return;if(t==='pointerdown')poser();clearTimeout(fond);avantClic={auto,vueAvant};auto=false;vueAvant=null},{passive:true,capture:true}));// capture : avant que Leaflet ne note où la carte est attrapée
 map.on('zoomstart',()=>zoome=true).on('zoomend',()=>zoome=false).on('moveend',()=>vol=false);
 map.on('click',e=>{if(e.originalEvent===vise||zoome)return;const v=avantClic;clearTimeout(fond);fond=setTimeout(()=>{if(v)({auto,vueAvant}=v);surFond()},250)}).on('dblclick',()=>clearTimeout(fond));
 map.on('zoomend',()=>{ajuster();nommer()}).on('moveend',()=>{if(E.C&&map.getZoom()===vuZ)montrerNoms()});document.fonts.ready.then(nommer);
 let pause;addEventListener('scroll',()=>{clearTimeout(pause);pause=setTimeout(()=>{if(auto&&moyen.matches&&E.C)cadrer()},120)},{passive:true});
 new ResizeObserver(()=>taille()).observe($('map'));
 matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);theme();
}
