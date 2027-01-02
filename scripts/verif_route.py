"""Compare des temps de route avec un second moteur IGN. Usage : python scripts/verif_route.py [ville] [nombre], ou « acces » à la place de la ville pour les aéroports et le ski"""
import sys,random
from lib import *
def route(x,y,lo,la): return get(f"https://data.geopf.fr/navigation/itineraire?resource=bdtopo-osrm&start={x},{y}&end={lo},{la}&profile=car&optimization=fastest&timeUnit=minute&getSteps=false",2)['duration']
if sys.argv[1:2]==['acces']:
    from acces import AEROPORTS,PAS
    A=lire('data/acces.json')['communes'];S=lire('data/acces/stations.json');N=int((sys.argv[2:] or [40])[0]);random.seed(7);E=[]
    C={c['code']:c for v in VILLES for c in lire(dossier(v)+'result.json')};T=[(c,j,k,L) for c in C for j,k,L in ((0,'a',[(a[0],a[2],a[1]) for a in AEROPORTS]),(4,'s',[(s[0],s[3],s[2]) for s in S])) if A[c][j] is not None]
    for c,j,k,L in random.sample(T,N):
        m,i=A[c][j:j+2];P=PAS[k];bas=max([p for p in P if p<m],default=0);d=route(*C[c]['xy'],*L[i][1:]);e=max(d-m,bas-d,0);E.append(e);time.sleep(1)
        if e>1.5: print('ECART',C[c]['nom'],'->',L[i][0],'zone',m,'itinéraire',round(d,1),flush=True)
    print('dans le palier à 1,5 min près :',sum(e<=1.5 for e in E),'/',N,'| à 5 min près :',sum(e<=5 for e in E),'| écart le plus fort',round(max(E),1));sys.exit()
v=(sys.argv[1:] or ['lyon'])[0];G=lire(dossier(v)+'sel.json')['gares'];C=lire(dossier(v)+'result.json');random.seed(7)
bad=0;N=int((sys.argv[2:] or [36])[0])
for c in random.sample(C,N):
    k,m=c['opts'][0];g=G[k]['position_geographique'];x,y=c['xy']
    d=route(x,y,g['lon'],g['lat']);ok=m-5-1.5<=d<=m+1.5;bad+=not ok
    print('ok ' if ok else 'ECART',c['nom'],'->',G[k]['nom'],'zone',m,'itinéraire',round(d,1));time.sleep(.3)
print('écarts',bad,'/',N)
