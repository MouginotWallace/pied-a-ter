"""Compare des temps de route avec un second moteur IGN. Usage : python scripts/verif_route.py [ville] [nombre]"""
import sys,random
from lib import *
v=(sys.argv[1:] or ['lyon'])[0];G=lire(dossier(v)+'sel.json')['gares'];C=lire(dossier(v)+'result.json');random.seed(7)
bad=0;N=int((sys.argv[2:] or [36])[0])
for c in random.sample(C,N):
    k,m=c['opts'][0];g=G[k]['position_geographique'];x,y=c['xy']
    r=get(f"https://data.geopf.fr/navigation/itineraire?resource=bdtopo-osrm&start={x},{y}&end={g['lon']},{g['lat']}&profile=car&optimization=fastest&timeUnit=minute&getSteps=false",2)
    d=r['duration'];ok=m-5-1.5<=d<=m+1.5;bad+=not ok
    print('ok ' if ok else 'ECART',c['nom'],'->',G[k]['nom'],'zone',m,'itinéraire',round(d,1));time.sleep(.3)
print('écarts',bad,'/',N)
