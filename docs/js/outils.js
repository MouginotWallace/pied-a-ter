// Petits outils partagés : DOM, formats, écran, messages lus par les lecteurs d'écran
export const $=i=>document.getElementById(i);
export const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
export const css=v=>{const e=el('i');e.style.color=`var(${v})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};
export const flip=r=>r.map(([a,b])=>[b,a]);
export const plat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’-]/g,' ');
// « de Lyon », « d'Angers », « du Mans »
export const de=n=>/^[aeiouyàâéèêëîïôœ]/i.test(n)?"d'"+n:/^Le /.test(n)?'du '+n.slice(3):/^Les /.test(n)?'des '+n.slice(4):'de '+n;
export const fr=n=>n.toLocaleString('fr-FR').replace(/\u202f/g,'\u00a0');
export const maj=s=>s[0].toUpperCase()+s.slice(1);
export const euros=n=>fr(Math.round(n))+'\u00a0€';
export const parM2=n=>fr(Math.round(n))+'\u00a0€/m²';
export const distance=k=>k===0?'moins de 1\u00a0km':`${fr(k)}\u00a0km`;
export const duree=m=>m<60?`${m}\u00a0min`:`${Math.floor(m/60)}\u00a0h${m%60?'\u00a0'+String(m%60).padStart(2,'0'):''}`;
export const lieux=n=>`${fr(n)} ${n>1?'villes et villages':'ville ou village'}`;
export const ico=n=>{const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),u=document.createElementNS(N,'use');s.setAttribute('class','ico');s.setAttribute('aria-hidden','true');u.setAttribute('href','#i-'+n);s.append(u);return s};
export const bouton=(t,c,f,i)=>{const b=el('button',null,'btn '+c);b.type='button';if(i)b.append(ico(i));b.append(t);b.onclick=f;return b};
export const lire=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});

export const calme=matchMedia('(prefers-reduced-motion:reduce)');
export const doigt=matchMedia('(hover:none)');// Écran tactile : la fiche s'ouvre, la bulle ferait double emploi
// Trois mises en page. En em : elles suivent aussi la taille du texte choisie.
export const moyen=matchMedia('(min-width:47.5em)');// liste et carte côte à côte
export const grand=matchMedia('(min-width:75em)');// filtres toujours visibles

// Message lu par les lecteurs d'écran, sans déplacer le focus
let attente;
export const dire=(t,ms=500)=>{clearTimeout(attente);attente=setTimeout(()=>{$('dit').textContent='';setTimeout(()=>$('dit').textContent=t,60)},ms)};
// La barre collante cache le haut de l'écran : scroll-padding-top en donne la hauteur
export function montrer(e){const y=e.getBoundingClientRect().top,haut=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;if(y<haut||y>innerHeight*(moyen.matches?.55:.2))e.scrollIntoView({block:'start',behavior:calme.matches?'auto':'smooth'})}
export async function copier(t,b,ok){
 const avant=b.dataset.texte??=b.lastChild.textContent;let m=ok;try{await navigator.clipboard.writeText(t)}catch(e){m='Copie refusée par le navigateur'}
 b.lastChild.textContent=m;dire(m,0);setTimeout(()=>b.lastChild.textContent=avant,4000);
}
export function telecharger(nom,lignes){
 const c=v=>{v=v==null?'':String(v);return /[;"\n]/.test(v)?`"${v.replace(/"/g,'""')}"`:v},a=el('a');
 a.href=URL.createObjectURL(new Blob(['\ufeff'+lignes.map(l=>l.map(c).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
