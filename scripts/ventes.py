"""Ventes réelles de maisons et d'appartements dans chaque commune, par nombre de pièces (Demandes de valeurs foncières géolocalisées, data.gouv.fr).
Lit data/dvf/<année>.csv.gz (https://files.data.gouv.fr/geo-dvf/latest/csv/<année>/full.csv.gz) et écrit data/ventes.json :
{code INSEE: {"m": [classe...], "a": [classe...]}}, une classe = [ventes, 1er quart, médiane, 3e quart en k€, surface médiane, terrain médian] ou 0 sous VENTES_MIN ventes.
Ne sont gardées que les ventes d'un seul logement : une maison avec son terrain, ou un appartement avec ses dépendances."""
import csv,gzip,glob,statistics
from concurrent.futures import ProcessPoolExecutor
from lib import *
VENTES_MIN=5
# Première classe : toutes les ventes. Maisons : 3 pièces et moins, 4, 5, 6 et plus. Appartements : 1, 2, 3, 4 et plus.
CLASSES={'m':lambda p:min(max(p,3),6)-2,'a':lambda p:min(max(p,1),4)}
def codes(): return {c['code'] for v in VILLES if os.path.exists(f'data/{v}/result.json') for c in lire(f'data/{v}/result.json')}
def vente(L):
    """Une vente = les lignes d'une même mutation. Rend (commune, type, pièces, prix, surface, terrain) ou None."""
    if any(l[1]!='Vente' for l in L): return
    T=[l for l in L if l[4] in ('1','2','4')];biens={(l[5],l[6],l[7],l[4]) for l in T}
    if len(biens)!=1 or not L[0][2]: return
    surf,pieces,_,t=next(iter(biens));prix=float(L[0][2]);surf=float(surf or 0);pieces=int(float(pieces or 0))
    # Plusieurs logements identiques dans un même immeuble : même surface, mais des lots différents
    if t=='4' or pieces<1 or not 9<=surf<=500 or not 300<=prix/surf<=30000: return
    if t=='2' and len({l[10] for l in T})>1: return
    terrain=sum(float(s) for _,_,s in {(l[7],l[9],l[8]) for l in L if l[8]}) if t=='1' else 0
    return T[0][3],'m' if t=='1' else 'a',pieces,prix,surf,terrain
def annee(a):
    f,K=a;o=[];COL=['id_mutation','nature_mutation','valeur_fonciere','code_commune','code_type_local','surface_reelle_bati','nombre_pieces_principales','id_parcelle','surface_terrain','nature_culture','lot1_numero']
    with gzip.open(f,'rt',encoding='utf8',newline='') as h:
        r=csv.reader(h);H=next(r);I=[H.index(c) for c in COL];cur=None;L=[]
        def fin():
            if L and L[0][3] in K:
                v=vente(L)
                if v: o.append(v)
        for x in r:
            l=[x[i] for i in I]
            if l[0]!=cur: fin();cur=l[0];L=[]
            L.append(l)
        fin()
    return o
def classe(V,t):
    if len(V)<VENTES_MIN: return 0
    q1,q2,q3=statistics.quantiles([v[3] for v in V],n=4,method='inclusive');k=lambda x:round(x/1000)
    return [len(V),k(q1),k(q2),k(q3),round(statistics.median(v[4] for v in V))]+([round(statistics.median(v[5] for v in V))] if t=='m' else [])
if __name__=='__main__':
    K=codes();P={}
    with ProcessPoolExecutor(5) as ex:
        for f,o in zip(sorted(glob.glob('data/dvf/*.csv.gz')),ex.map(annee,[(f,K) for f in sorted(glob.glob('data/dvf/*.csv.gz'))])):
            print(f,len(o),'ventes gardées',flush=True)
            for v in o: P.setdefault(v[0],{}).setdefault(v[1],[]).append(v)
    R={};M2={}
    for c,T in P.items():
        R[c]={t:[classe(V,t)]+[classe([v for v in V if CLASSES[t](v[2])==i],t) for i in range(1,5)] for t,V in T.items() if len(V)>=VENTES_MIN}
        M2[c]={t:round(statistics.median(v[3]/v[4] for v in V)) for t,V in T.items() if len(V)>=VENTES_MIN}
    ecrire('data/ventes.json',{c:r for c,r in R.items() if r});print(len(K),'communes |',sum('m' in r for r in R.values()),'avec prix des maisons |',sum('a' in r for r in R.values()),'des appartements')
    # Contrôle : le prix au m² recalculé doit retrouver celui de prix.py
    S=lire('data/prix.json')
    for t,i,n in (('m',0,'maisons'),('a',2,'appartements')):
        E=sorted(abs(m[t]/S[c][i]-1) for c,m in M2.items() if t in m and c in S and S[c][i] and S[c][i+1]>=20)
        print(f'Écart avec le prix au m² de prix.py, {n} : {E[len(E)//2]:.1%} en général, {E[len(E)*9//10]:.1%} pour 9 communes sur 10 ({len(E)} communes)')
