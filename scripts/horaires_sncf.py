"""Temps de train calculés sur place à partir du fichier d'horaires de la SNCF (GTFS), sans interroger de service.
Trains seulement : ni métro, ni tram, ni car, ni TGV, ni Intercités. Deux correspondances au plus, 5 minutes au moins pour changer.
Usage : python scripts/horaires_sncf.py tours lyon/vaise ; le fichier est à télécharger dans data/gtfs/sncf.zip (voir README)."""
import sys,zipfile,io,csv,math,statistics as S
from collections import defaultdict
from lib import *
JOUR='20270112';CHANGE=5;KMAX=3  # KMAX trains, donc 2 correspondances
ARRIVEE=(7*60+20,9*60+30);DEBUT=5*60
def table(z,n): return csv.DictReader(io.TextIOWrapper(z.open(n+'.txt'),encoding='utf-8-sig',newline=''))
mn=lambda s:int(s[:-6])*60+int(s[-5:-3])
def charger(f='data/gtfs/sncf.zip'):
    """Liaisons entre deux arrêts successifs, de la dernière à la première, et position des gares."""
    z=zipfile.ZipFile(f);jour={r['service_id'] for r in table(z,'calendar_dates') if r['date']==JOUR and r['exception_type']=='1'}
    train={r['route_id'] for r in table(z,'routes') if r['route_type'] in ('0','1','2')}
    trips={r['trip_id'] for r in table(z,'trips') if r['service_id'] in jour and r['route_id'] in train}
    zone={};pos={}
    for r in table(z,'stops'):
        if r['location_type']=='1': pos[r['stop_id']]=(float(r['stop_lat']),float(r['stop_lon']),r['stop_name'])
        else: zone[r['stop_id']]=r['parent_station']
    V=defaultdict(list);marques=defaultdict(int)
    for r in table(z,'stop_times'):
        if r['trip_id'] not in trips: continue
        m=r['stop_id'].split(':OCE')[-1].rsplit('-',1)[0];marques[m]+=1
        if any(x in m for x in ('TGV','OUIGO','ICE','Lyria','INTERCITES')) or m.startswith('Car'): continue
        V[r['trip_id']].append((int(r['stop_sequence']),mn(r['arrival_time']),mn(r['departure_time']),zone[r['stop_id']],r['pickup_type']!='1',r['drop_off_type']!='1'))
    C=[]
    for t,L in V.items():
        L.sort();C+=[(a[2],b[1],a[0],t,a[3],b[3],a[4],b[5]) for a,b in zip(L,L[1:])]
    C.sort(key=lambda c:(-c[0],-c[2]));return C,pos,dict(marques)
def profils(C,but):
    """Pour chaque gare : {départ: (arrivée, correspondances)}, en remontant les liaisons depuis la fin de la matinée."""
    Q=defaultdict(lambda:[[] for _ in range(KMAX)]);T={};R=defaultdict(dict)
    def suite(g,t,k):  # meilleure arrivée en repartant de la gare g à partir de t, avec k+1 trains au plus
        return next((a for d,a in reversed(Q[g][k]) if d>=t),9999)
    for dep,arr,_,t,g,h,monte,descend in C:
        if dep<DEBUT or dep>ARRIVEE[1]: continue
        e=T.setdefault(t,[9999]*KMAX)
        if descend and h in but:
            if arr<=ARRIVEE[1]: e[:]=[min(x,arr) for x in e]
        elif descend:
            for k in range(1,KMAX): e[k]=min(e[k],suite(h,arr+CHANGE,k-1))
        if not monte: continue
        for k in range(KMAX):
            a=e[k]
            if a<9999 and (not Q[g][k] or a<Q[g][k][-1][1]):
                Q[g][k].append((dep,a))
                if ARRIVEE[0]<=a and (dep not in R[g] or a<R[g][dep][0]): R[g][dep]=(a,k)
    return R
def gares(C,pos,dest):
    """{zone: [minutes, départs utiles, correspondances]} vers une gare d'arrivée."""
    _,_,la,lo=dest;kx=111.2*math.cos(math.radians(la))
    but={g for g,(y,x,_) in pos.items() if math.hypot((y-la)*111.2,(x-lo)*kx)<.4};o={}
    for g,D_ in profils(C,but).items():
        if g in but or len(D_)<2: continue
        q=sorted((a-d,k) for d,(a,k) in D_.items())[:3];o[g]=[round(S.median(m for m,_ in q)),len(D_),min(k for _,k in q)]
    return o
if __name__=='__main__':
    C,pos,mq=charger();print(len(C),'liaisons',mq)
    for x in sys.argv[1:]:
        v,_,a=x.partition('/')
        for d in VILLES[v][2]:
            if a in ('',d[0]):
                o=gares(C,pos,d);ecrire(f_sncf(v,d[0]),[[pos[g][2],pos[g][0],pos[g][1],*r] for g,r in o.items()]);print(f'{v}/{d[0]}',len(o),'gares')
