{
const $=i=>document.getElementById(i);
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const css=v=>{const e=el('i');e.style.color=`var(${v})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};
const flip=r=>r.map(([a,b])=>[b,a]);
const plat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’-]/g,' ');
// « de Lyon », « d'Angers », « du Mans »
const de=n=>/^[aeiouyàâéèêëîïôœ]/i.test(n)?"d'"+n:/^Le /.test(n)?'du '+n.slice(3):/^Les /.test(n)?'des '+n.slice(4):'de '+n;
const fr=n=>n.toLocaleString('fr-FR');
const calme=matchMedia('(prefers-reduced-motion:reduce)');
const large=matchMedia('(min-width:821px)');
const PAGE=30;
// Leaflet rend chaque gare atteignable au clavier, sans nom : 91 arrêts inutiles à Lyon. La liste et le menu « Gare de départ » les remplacent.
L.Layer.include({_addFocusListeners(){}});

// IDX : villes ; V : ville affichée ; ARR, A : gares d'arrivée et celle choisie ; G : gares ; C : communes
let IDX=[],V,ARR=[],A=0,G,C,map,R,P={},rows=[],par=new Map(),shown=PAGE,sel=null,retour=null,tour=0,auto=true;
let couches=[],ZO=[],ZF=[],zo,zf,ra,gm=[];

const total=()=>+document.querySelector('[name=tot]:checked').value;
const classe=t=>t<=40?1:t<=50?2:t<=60?3:4;
const how=g=>g.corr===0?'direct':g.corr+' correspondance'+(g.corr>1?'s':'');
const precis=()=>V.id==='lyon'&&A===0;
const dep=g=>precis()?g.n+' départs entre 6h et 9h30':g.n+' départs pour arriver entre 7h30 et 9h30';
const best=c=>{const g=$('gare').value,m=+$('car').value;return c.o.find(([i,d])=>d<=m&&(g===''||i===+g)&&(!$('corr').checked||G[i].corr===0))};
const pastille=t=>el('span',t+' min','t t'+classe(t));

// Message lu par les lecteurs d'écran, sans déplacer le focus
let attente;
const dire=(t,ms=500)=>{clearTimeout(attente);attente=setTimeout(()=>{$('dit').textContent='';setTimeout(()=>$('dit').textContent=t,60)},ms)};
function montrer(e){const y=e.getBoundingClientRect().top;if(y<0||y>innerHeight*.55)e.scrollIntoView({block:'start',behavior:calme.matches?'auto':'smooth'})}

function titre(){
 const n=rows.length,T=total(),g=$('gare').value;
 return `${n?fr(n):'Aucune'} commune${n>1?'s':''} ${T<999?`à ${T} min ou moins ${de(ARR[A].nom)}`:g!==''?'autour de cette gare':`autour ${de(V.nom)}`}`;
}

function liste(){
 $('res').textContent=titre();
 $('cap').textContent=`Communes, gare conseillée et temps de trajet jusqu'à ${ARR[A].nom}, en minutes`;
 const g=$('gare').value,I=$('info');I.hidden=g==='';
 if(g!==''){const x=G[+g],b=el('button','Voir toutes les gares');b.type='button';b.onclick=()=>{$('gare').value='';run();$('res').focus()};I.replaceChildren(el('strong','Gare '+de(x.nom)),el('div',`${x.t} min jusqu'à ${ARR[A].nom}, ${how(x)}, ${dep(x)}.`),b)}
 $('tb').replaceChildren(...rows.slice(0,shown).map(r=>{
  const tr=el('tr'),th=el('th'),b=el('button',r.c.nom),min=n=>{const td=el('td',n);td.append(el('span',' min','u'));return td};
  th.scope='row';b.type='button';b.onclick=()=>pick(r.c,b);th.append(b,el('small',r.c.cp));
  const ga=el('td',G[r.i].nom);ga.append(el('small',how(G[r.i])));
  const to=el('td'),p=el('span',r.t,'t t'+classe(r.t));p.append(el('span',' min','u'));to.append(p);
  tr.append(th,ga,min(r.d),min(G[r.i].t),to);return tr}));
 const reste=rows.length-shown;$('more').hidden=reste<=0;$('more').textContent=`Afficher ${Math.min(PAGE,reste)} communes de plus`;
 $('tableau').hidden=!rows.length;$('copy').parentElement.hidden=!rows.length;$('vide').hidden=!!rows.length;
 $('pourquoi').textContent=$('q').value.trim()?`Aucune commune ne correspond à « ${$('q').value.trim()} » avec ces réglages. Elle est peut-être à plus de 20 min d'une gare.`:'Aucune commune ne correspond à ces réglages. Augmentez le temps total ou le temps de voiture.';
}

function peindre(){
 C.forEach(c=>{const r=par.get(c),s=c===sel;c.l.setStyle({fillColor:r?P['abcd'[classe(r.t)-1]]:P.zone,fillOpacity:r?.88:0,color:s?P.hot:P.bg,weight:s?4:.7,opacity:r||s?1:0})});
 if(sel)sel.l.bringToFront();
}

// Fiche d'une commune : remplace la liste, « Retour à la liste » remet le focus et la position
function fiche(){
 const c=sel,F=$('fiche'),b=el('button','← Retour à la liste');b.type='button';b.onclick=()=>fermer(true);
 const h=el('h2',c.nom),ol=el('ol');h.tabIndex=-1;h.id='tfiche';
 const max=Math.max(...c.o.map(([i,d])=>d+G[i].t));
 const item=([i,d],k)=>{
  const g=G[i],li=el('li'),l=el('div',null,'ligne'),n=el('div'),ba=el('div',null,'barre'),v=el('i',null,'auto'),t=el('i',null,'rail');
  if(!k)n.append(el('span','Conseillée','badge'));
  n.append(el('h3','Gare '+de(g.nom)));l.append(n,pastille(d+g.t));
  ba.setAttribute('aria-hidden','true');v.style.width=d/max*100+'%';t.style.width=g.t/max*100+'%';ba.append(v,t);
  const f=el('button','Communes autour de cette gare');f.type='button';f.setAttribute('aria-label','Communes autour de cette gare : '+g.nom);
  f.onclick=()=>{fermer(false);$('gare').value=i;run();$('res').focus();montrer($('resultats'))};
  li.append(l,ba,el('div',`${d} min de voiture au plus, puis ${g.t} min de train (${how(g)})`),el('small',dep(g)),f);return li};
 const N=5;ol.append(...c.o.slice(0,N).map(item));
 F.replaceChildren(b,h,el('p',`${c.cp} · ${fr(c.pop||0)} habitants`,'intro'),el('p',`${c.o.length} gare${c.o.length>1?'s':''} à 20 min de voiture ou moins, pour aller à ${ARR[A].nom}.`),ol);
 if(c.o.length>N){const s=el('button',`Afficher les ${c.o.length-N} autres gares`);s.type='button';s.onclick=()=>{const L=c.o.slice(N).map((o,k)=>item(o,k+N));ol.append(...L);s.remove();const t=L[0].querySelector('h3');t.tabIndex=-1;t.focus()};F.append(s)}
}
function pick(c,source){
 if($('fiche').hidden)retour={nom:c,y:scrollY,source:!!source};
 sel=c;fiche();$('liste').hidden=true;$('fiche').hidden=false;$('resultats').setAttribute('aria-labelledby','tfiche');
 peindre();$('tfiche').focus({preventScroll:true});montrer($('resultats'));
 // Centre la commune dans la partie visible de la carte
 auto=false;
 if(source){const z=Math.max(map.getZoom(),10.5),b=$('map').getBoundingClientRect(),bas=large.matches&&b.top>0?Math.max(0,b.bottom-innerHeight):0;map.setView(map.unproject(map.project([c.xy[1],c.xy[0]],z).add([0,bas/2]),z),z,{animate:!calme.matches})}
}
function fermer(rendre){
 if($('fiche').hidden)return;const c=sel;sel=null;$('fiche').hidden=true;$('fiche').replaceChildren();$('liste').hidden=false;$('resultats').setAttribute('aria-labelledby','res');peindre();
 if(!rendre)return;
 const k=rows.findIndex(r=>r.c===c),b=k>=0&&$('tb').rows[k]?.querySelector('button');
 if(retour?.source&&b){scrollTo({top:retour.y,behavior:'instant'});b.focus({preventScroll:true})}else{$('res').focus({preventScroll:true});montrer($('resultats'))}
}

function run(){
 if(!C)return;
 const q=plat($('q').value.trim()),T=total(),s=$('tri').value;rows=[];
 C.forEach(c=>{const o=best(c);if(!o)return;const t=o[1]+G[o[0]].t;if(t<=T&&(!q||c.key.includes(q)))rows.push({c,i:o[0],d:o[1],t})});
 const nom=(x,y)=>x.c.nom.localeCompare(y.c.nom,'fr');
 rows.sort((x,y)=>(s==='nom'?0:s==='pop'?y.c.pop-x.c.pop:s==='d'?x.d-y.d||x.t-y.t:x.t-y.t)||nom(x,y));
 par=new Map(rows.map(r=>[r.c,r]));shown=PAGE;
 const n=[q,$('car').value!=='20',$('gare').value!=='',$('corr').checked].filter(Boolean).length;
 $('actifs').textContent=n?` (${n} actif${n>1?'s':''})`:'';$('raz').hidden=!n&&T===999;
 fermer(false);liste();peindre();dire(titre());
}
function effacer(){$('q').value='';$('car').value='20';$('gare').value='';$('corr').checked=false;document.querySelector('[name=tot][value="999"]').checked=true;run();$('res').focus({preventScroll:true});montrer($('resultats'))}

function theme(){
 P=Object.fromEntries(['a','b','c','d','zone','bg','hot','ink','mute'].map(k=>[k,css('--'+k)]));if(!C)return;
 zo.setStyle({color:P.mute});zf.setStyle({fillColor:P.zone});ra.setStyle({color:P.ink});gm.forEach(m=>m.setStyle({color:P.bg,fillColor:P.hot}));peindre();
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
 [zo,zf].forEach(z=>z.clearLayers());ZO.forEach((l,i)=>{if(G[i].ok){zo.addLayer(l);zf.addLayer(ZF[i])}});
 gm.forEach((m,i)=>G[i].ok?m.addTo(map):m.remove());
 $('h').textContent=`Où habiter quand on travaille à ${V.nom} ?`;
 document.title=`${V.nom}, arrivée ${d} : où habiter près d'une gare | Pied-à-TER`;
 $('csv').href=`villes/${V.id}/communes${A?'-'+ARR[A].id:''}.csv`;$('csv').textContent=`Télécharger les communes de ${V.nom}, arrivée ${d} (CSV)`;
 $('mtrain').textContent=(precis()?'Durée habituelle des trajets les plus rapides entre 6h et 9h30, le mardi 12 janvier 2027.':'Durée habituelle des trajets les plus rapides pour arriver entre 7h30 et 9h30, le mardi 12 janvier 2027. C\'est une estimation : comptez quelques minutes d\'écart.')+` Le métro ou le tram est compté quand le train n'arrive pas à ${d}.`;
 theme();run();
 if(garde?.o.length){sel=garde;fiche();$('liste').hidden=true;$('fiche').hidden=false;$('resultats').setAttribute('aria-labelledby','tfiche');peindre()}
}

function cadrer(){
 if(!ZO.length)return;
 // Le bas de la carte peut dépasser de l'écran : on cadre sur la partie visible, tant que la personne n'a pas bougé la carte
 const r=$('map').getBoundingClientRect(),bas=large.matches?Math.min(r.height*.5,Math.max(0,r.bottom-innerHeight)):0;
 map.fitBounds(L.featureGroup(ZO).getBounds(),{paddingTopLeft:[8,8],paddingBottomRight:[8,8+bas],animate:false});
}

async function ville(id,arr){
 const v=IDX.find(x=>x.id===id)||IDX[0];
 if(V===v&&C){tour++;$('ville').value=v.id;arrivee(arr);return}
 const n=++tour;$('ville').value=v.id;
 $('resultats').setAttribute('aria-busy','true');if(C)fermer(false);$('res').textContent=`Chargement de ${v.nom}…`;dire(`Chargement de ${v.nom}`,0);
 const [d,geo]=await Promise.all(['data','geo'].map(f=>lire(`villes/${v.id}/${f}.json`)));
 if(n!==tour)return;
 V=v;couches.forEach(l=>l.remove());gm.forEach(m=>m.remove());couches=[];sel=null;rows=[];par=new Map();$('q').value='';$('gare').value='';
 ARR=d[0].arrivees;G=d[0].gares;C=d.slice(1);C.forEach(c=>{c.key=plat(c.nom+' '+c.cp);c.toutes=c.o});
 $('arr').replaceChildren(...ARR.map(a=>{const o=el('option',a.nom);o.value=a.id;return o}));
 $('mexcl').textContent=`Non listé : ${v.exclues}, où les transports urbains suffisent.`;
 const add=l=>(couches.push(l.addTo(map)),l),iso=geo.iso.map(p=>p.map(q=>q.map(flip)));
 ZO=iso.map(p=>L.polygon(p,{renderer:R.zone,pane:'zone',fill:false,weight:3,interactive:false}));
 ZF=iso.map(p=>L.polygon(p,{renderer:R.zone,pane:'zone',stroke:false,fillOpacity:1,interactive:false}));
 const B=L.featureGroup(ZO).getBounds();auto=true;cadrer();
 zo=add(L.featureGroup());zf=add(L.featureGroup());
 C.forEach((c,i)=>{c.l=L.polygon(geo.com[i].map(q=>q.map(flip)),{renderer:R.com,pane:'com'}).on('click',()=>{if(c.o.length)pick(c)}).bindTooltip(()=>{const r=par.get(c),e=el('div');e.append(el('strong',c.nom),el('div',r?`${r.t} min : ${r.d} de voiture + ${G[r.i].t} depuis ${G[r.i].nom}`:'Hors réglages'));return e},{sticky:true})});
 add(L.featureGroup(C.map(c=>c.l)));
 ra=add(L.polyline(geo.rail.map(flip),{renderer:R.rail,pane:'rail',weight:1.6,opacity:.75,interactive:false}));
 const dense=G.length>150;
 gm=G.map((x,i)=>L.circleMarker([x.xy[1],x.xy[0]],{renderer:R.gares,pane:'gares',radius:dense?4:6,weight:dense?1:1.5,fillOpacity:1}).bindTooltip(()=>{const e=el('div');e.append(el('strong','Gare '+de(x.nom)),el('div',`${x.t} min jusqu'à ${ARR[A].nom}, ${how(x)}`));return e}).on('click',()=>{$('gare').value=$('gare').value===String(i)?'':i;run()}));
 // Quelques noms de villes, les plus peuplées, assez loin les unes des autres
 const pts=[{nom:v.nom,xy:v.xy}],w=(B.getEast()-B.getWest())*.17,h=(B.getNorth()-B.getSouth())*.09;
 for(const c of C.slice().sort((a,b)=>b.pop-a.pop)){if(pts.length>10)break;if(pts.every(p=>Math.abs(p.xy[0]-c.xy[0])>w||Math.abs(p.xy[1]-c.xy[1])>h))pts.push(c)}
 pts.forEach(p=>add(L.tooltip({permanent:true,direction:'top',className:'v',offset:[0,-4],interactive:false}).setLatLng([p.xy[1],p.xy[0]]).setContent(el('span',p.nom))));
 $('resultats').removeAttribute('aria-busy');arrivee(arr);
}
const rate=e=>{const t="Les données n'ont pas pu se charger. Vérifiez votre connexion, puis rechargez la page.";$('resultats').removeAttribute('aria-busy');$('res').textContent=t;dire(t,0);console.error(e)};
// Adresse : #lyon ou #lyon-perrache
const route=()=>{const [,v,a]=location.hash.match(/^#([a-z]+)-?(.*)$/)||[];return ville(v,a).catch(rate)};

async function start(){
 IDX=await lire('villes/index.json');
 $('ville').append(...IDX.map(v=>{const o=el('option',v.nom);o.value=v.id;return o}));
 $('ville').addEventListener('change',()=>{location.hash=$('ville').value});
 $('arr').addEventListener('change',()=>{location.hash=V.id+($('arr').selectedIndex?'-'+$('arr').value:'')});
 const bouge=!calme.matches;
 map=L.map('map',{zoomSnap:.25,minZoom:6,maxZoom:14,attributionControl:false,zoomControl:false,zoomAnimation:bouge,fadeAnimation:bouge,inertia:bouge}).setView([45.76,4.86],8);
 L.control.zoom({zoomInTitle:'Zoomer',zoomOutTitle:'Dézoomer'}).addTo(map);
 map.getPane('mapPane').setAttribute('aria-hidden','true');
 ['zone','com','rail','gares'].forEach((n,i)=>map.createPane(n).style.zIndex=300+i*50);map.getPane('rail').style.pointerEvents='none';map.getPane('zone').style.pointerEvents='none';
 R={zone:L.canvas({pane:'zone'}),com:L.canvas({pane:'com'}),rail:L.svg({pane:'rail'}),gares:L.svg({pane:'gares'})};
 ['wheel','pointerdown','keydown'].forEach(t=>$('map').addEventListener(t,e=>{if(e.key!=='Tab')auto=false},{passive:true}));
 let pause;addEventListener('scroll',()=>{clearTimeout(pause);pause=setTimeout(()=>{if(auto&&large.matches)cadrer()},120)},{passive:true});
 ['tot','car','gare','corr','tri'].forEach(i=>$(i).addEventListener('change',run));$('q').addEventListener('input',run);
 addEventListener('hashchange',route);await route();
}

// Liens internes : on déplace le focus sans toucher à l'adresse, qui garde la ville choisie
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const c=$(a.hash.slice(1));if(!c)return;e.preventDefault();c.focus({preventScroll:true});c.scrollIntoView({behavior:calme.matches?'auto':'smooth'})}));
const deplier=()=>{$('plus').open=large.matches;$('plus').firstElementChild.hidden=large.matches};deplier();large.addEventListener('change',deplier);
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('fiche').contains(document.activeElement))fermer(true);else if(C)[...C.map(c=>c.l),...gm].forEach(l=>l.closeTooltip())});
$('f').addEventListener('submit',e=>{e.preventDefault();$('res').focus({preventScroll:true});montrer($('resultats'))});
$('raz').addEventListener('click',effacer);$('raz2').addEventListener('click',effacer);
$('more').addEventListener('click',()=>{const k=shown;shown+=PAGE;liste();$('tb').rows[k]?.querySelector('button').focus()});
$('copy').addEventListener('click',async()=>{const b=$('copy');let t;try{await navigator.clipboard.writeText(rows.map(r=>r.c.nom+' ('+r.c.cp+')').join('\n'));t=rows.length>1?fr(rows.length)+' communes copiées':'1 commune copiée'}catch(e){t='Copie refusée par le navigateur'}b.textContent=t;dire(t,0);setTimeout(()=>b.textContent='Copier la liste',4000)});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
start().catch(rate);
}
