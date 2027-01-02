// Budget possible avec un prêt. Rien n'est enregistré ni envoyé : les montants restent dans la page ouverte.
import {$,el,euros,fr} from './outils.js?v=20';
import {E,F} from './etat.js?v=20';
const EFFORT=.35,NOTAIRE=.08;
const lu=i=>{const v=parseFloat($(i).value.replace(/[\s\u00a0€%]/g,'').replace(',','.'));return Number.isFinite(v)&&v>=0?v:0};
// Part du capital remboursée chaque mois, intérêts compris
const facteur=(taux,ans)=>{const i=taux/1200,n=ans*12;return i?i/(1-(1+i)**-n):1/n};
export function mensualite(prix){const p=E.pret;return p?Math.max(0,prix*(1+NOTAIRE)-p.apport)*facteur(p.taux,p.ans):null}
export function demarrer(lancer){
 let prix=0;
 const calcul=()=>{
  const rev=lu('p-rev'),app=lu('p-app'),taux=Math.min(lu('p-taux'),20),ans=+$('p-dur').value,D=$('p-dit'),mois=rev*EFFORT-lu('p-cre');
  E.pret=rev?{apport:app,taux,ans}:null;$('p-ok').hidden=true;
  if(!rev){D.textContent='Indiquez vos revenus pour voir votre budget.';return}
  if(mois<=0){D.textContent='Vos crédits en cours atteignent déjà 35 % de vos revenus.';return}
  const pret=mois/facteur(taux,ans);prix=Math.floor((pret+app)/(1+NOTAIRE)/1000)*1000;
  D.replaceChildren(el('strong',`Budget\u00a0: environ ${euros(prix)}`),el('div',`Prêt de ${euros(Math.round(pret/1000)*1000)} sur ${ans} ans, ${euros(mois)} par mois, et ${euros(Math.round(prix*NOTAIRE/100)*100)} de frais de notaire.`));
  $('p-ok').hidden=prix<=0;
 };
 ['p-rev','p-cre','p-app','p-taux'].forEach(i=>{$(i).addEventListener('input',calcul);if(i!=='p-taux')$(i).addEventListener('change',()=>{const v=lu(i);$(i).value=v?fr(v):''})});$('p-dur').addEventListener('change',calcul);
 $('p-ok').addEventListener('click',()=>{F.bud=[F.bud[0]!=null&&F.bud[0]<prix?F.bud[0]:null,prix];lancer()});calcul();
}
