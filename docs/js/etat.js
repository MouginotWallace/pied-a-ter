// État de la page et lecture des données. F : réglages de la personne ; E : ville affichée, gares, communes, résultats.
import {fr} from './outils.js?v=19';
export const DEFAUTS={t:60,car:20,gare:'',dir:false,dep:0,bien:'m',pi:0,bud:[null,null],m2:[null,null],surf:[null,null],ter:[null,null],pop:[],dpt:'',eq:[],loin:0,foret:'',bois:0,lac:'',sen:0,mer:'',aero:'',grand:false,ski:''};
export const F=structuredClone(DEFAUTS);
export const E={IDX:[],V:null,ARR:[],A:0,G:[],C:null,rows:[],par:new Map(),sel:null,dernier:null,q:'',tri:'t',mode:'t',pret:null,noms:[],lieux:[],aeroports:[],stations:[]};

// Le curseur va de 20 à 80 min ; 80 veut dire « sans limite » (20 min de voiture et 60 de train au plus)
export const total=()=>F.t>=80?999:F.t;
// Les trois couronnes de la charte, puis « plus loin »
export const classe=t=>t<=30?1:t<=45?2:t<=60?3:4;
export const how=g=>g.corr===0?'direct':g.corr+' correspondance'+(g.corr>1?'s':'');
const precis=()=>E.V.id==='lyon'&&E.A===0;
// Trains seulement : horaires calculés avec le fichier de la SNCF, sans métro ni tram
export const debut=()=>E.ARR[E.A].trains?'7 h 20':'7 h 30';
export const plageMatin=()=>precis()?'entre 6 h et 9 h 30':`pour arriver entre ${debut()} et 9 h 30`;
export const estPrecis=precis;
export const departs=g=>`${g.n} ${g.n>1?'départs':'départ'} ${plageMatin()}`;
export const best=c=>c.o.find(([i,d])=>d<=F.car&&(F.gare===''||i===+F.gare)&&(!F.dir||E.G[i].corr===0));

// Biens. p : prix médian au m² [maison, ventes, appartement, ventes]. v : ventes par nombre de pièces, [ventes, 1er quart, médiane, 3e quart (k€), surface, terrain]
export const BIEN={m:{nom:'maison',pl:'maisons',p:0,pieces:['Toutes','3 et moins','4','5','6 et plus'],long:['','de 3 pièces ou moins','de 4 pièces','de 5 pièces','de 6 pièces ou plus']},
 a:{nom:'appartement',pl:'appartements',p:2,pieces:['Tous','1','2','3','4 et plus'],long:['','d\'une pièce','de 2 pièces','de 3 pièces','de 4 pièces ou plus']}};
export const nomBien=(n=1,b=F.bien,i=F.pi)=>`${n>1?BIEN[b].pl:BIEN[b].nom}${i?' '+BIEN[b].long[i]:''}`;
export const prixM2=(c,b=F.bien)=>c.p?.[BIEN[b].p]||null;
export const vente=(c,b=F.bien,i=F.pi)=>c.v?.[b]?.[i]||null;
export const sansVentes=c=>/^(57|67|68)$/.test(c.dep);// Alsace et Moselle : ventes non publiées
export const avecPrix=()=>E.C.filter(c=>c.p||c.v).length>E.C.length/10;

// Équipements, dans l'ordre de c.e : un nombre, ou [rang dans E.noms de la commune la plus proche, km]
export const EQ=[['école','Écoles'],['collège','Collèges'],['supermarché','Supermarchés'],['épicerie','Épiceries et supérettes'],['boulangerie','Boulangeries'],['médecin','Médecins généralistes'],['pharmacie','Pharmacies'],['crèche','Crèches']];
export const ecart=e=>typeof e==='number'?0:e[1];

// Nature (c.n) et accès (c.x) ; null quand c'est inconnu ou trop loin
const lieu=(k,i)=>k==null?null:{km:k,nom:E.lieux[i]};
export const foret=c=>c.n?lieu(c.n[0],c.n[1]):null;
export const bois=c=>c.n?.[2]??null;
export const lac=c=>c.n?lieu(c.n[3],c.n[4]):null;
export const sentiers=c=>c.n?.[5]??null;
export const mer=c=>c.n?.[6]??null;
export const aeroport=(c,g=F.grand)=>{const i=g?2:0;return c.x?.[i]!=null?{min:c.x[i],nom:E.aeroports[c.x[i+1]]}:null};
export const ski=c=>c.x?.[4]!=null?{min:c.x[4],nom:E.stations[c.x[5]][0],pistes:E.stations[c.x[5]][1]}:null;
export const habitants=c=>`${fr(c.pop||0)} habitants`;
