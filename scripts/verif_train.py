"""Compare quelques gares par ville avec un calcul d'itinéraire complet (4 requêtes par ville)."""
import sys,random,statistics as S
from lib import *
from trains import plan,RAIL
random.seed(5);T0=time.time();E=[]
for v in villes(sys.argv[1:]):
    G=[g for g in lire(dossier(v)+'sel.json') if g['n']>=3]
    for g in [G[int(len(G)*f)] for f in (.15,.4,.65,.9)]:
        if time.time()-T0>75: print('arrêt après 75 s');break
        p=g['position_geographique'];T=[]
        try: r=plan(v,p['lat'],p['lon'],start='05:15',window=10800)
        except Exception as e: print(v,g['nom'],e);continue
        for i in r['itineraries']:
            L=[l for l in i['legs'] if l['mode']!='WALK']
            if L and L[0]['mode'] in RAIL and '06:20'<=i['endTime'][11:16]<='08:35': T.append((round((P(i['endTime'])-P(L[0]['startTime'])).total_seconds()/60),len(L)-1))
        if T:
            q=sorted(T)[:3];m=round(S.median(a for a,_ in q));E.append(g['typ']-m);print(f"{v:12}{g['nom'][:32]:33} estimé {g['typ']:3} (corr {g['corr']}) | complet {m:3} (corr {min(k for _,k in q)}) | écart {g['typ']-m:+d}",flush=True)
        else: print(v,g['nom'],'estimé',g['typ'],'| aucun trajet complet trouvé')
if E: print('écart moyen',round(S.mean(E),1),'| max',max(E,key=abs),'|',sum(abs(e)<=5 for e in E),'/',len(E),'à 5 min près')
