"""Temps de train calculés sur place à partir des fichiers d'horaires officiels (GTFS), sans interroger de service.
Trains régionaux, et métro ou tram là où un réseau urbain est indiqué dans FICHIERS (lib.py) ; ni car, ni bus, ni TGV, ni Intercités.
On part d'une gare, en train, ou en métro ou en tram s'il y en a un tout près. Trois correspondances au plus. Les correspondances à pied relient les arrêts proches, d'un fichier à l'autre.
Usage : python scripts/horaires.py tours lyon/perrache ; les fichiers sont à télécharger dans data/gtfs/ (voir README)."""
import sys,zipfile,io,csv,math,statistics as S
from bisect import bisect_right
from collections import defaultdict
from lib import *
JOUR='20270112';KMAX=4           # KMAX véhicules, donc 3 correspondances
CHANGE=5;METRO=3                 # minutes, en plus de la marche : d'un train à l'autre ; vers ou depuis un métro ou un tram. Le temps donné par le réseau passe avant
PIED=.5;VITESSE=75/1.3           # km à vol d'oiseau au plus ; mètres par minute, avec 30 % de détour
ARRIVEE=(7*60+20,9*60+30);DEBUT=5*60
PAS_REGIONAL=('TGV','OUIGO','ICE','Lyria','INTERCITES')
def mode(t,f):
    """Train, urbain (métro, tram, funiculaire) ou rien, selon route_type, codes étendus compris. La SNCF classe ses trams-trains en tram : ce sont des trains."""
    t=int(t)
    if f=='sncf': return 'train' if t<3 else None
    return 'train' if t==2 or 100<=t<200 else 'urbain' if t in(0,1,5,7,12) or 400<=t<700 or 900<=t<1000 or 1400<=t<1500 else None
def table(z,n):
    """Lignes d'un fichier, réduites aux colonnes demandées : lire(colonnes) -> tuples."""
    def lire_(*c):
        if n+'.txt' not in z.namelist(): return
        r=csv.reader(io.TextIOWrapper(z.open(n+'.txt'),encoding='utf-8-sig',newline=''));e=next(r);I=[e.index(x) if x in e else None for x in c]
        for l in r:
            if l: yield tuple('' if i is None else l[i] for i in I)
    return lire_
def mn(s): h,m,x=s.split(':');return int(h)*60+int(m)+int(x)/60
km=lambda a,b:math.hypot((a[0]-b[0])*111.2,(a[1]-b[1])*111.2*math.cos(math.radians(a[0])))
def charger(noms):
    """Réunit les fichiers : liaisons entre deux arrêts successifs (de la dernière à la première), lieux et marches possibles."""
    L=[];C=[];W=defaultdict(list)  # L : lieux [latitude, longitude, nom, mode] ; W : minutes de correspondance données par les réseaux, marge comprise
    for f in noms:
        z=zipfile.ZipFile(f'data/gtfs/{f}.zip');sem=D.datetime.strptime(JOUR,'%Y%m%d').strftime('%A').lower()
        jour={s for s,j,a,b in table(z,'calendar')('service_id',sem,'start_date','end_date') if j=='1' and a<=JOUR<=b}
        for s,d,e in table(z,'calendar_dates')('service_id','date','exception_type'):
            if d==JOUR: (jour.add if e=='1' else jour.discard)(s)
        route={r:mode(t,f) for r,t in table(z,'routes')('route_id','route_type')}
        trip={t:route[r] for t,r,s in table(z,'trips')('trip_id','route_id','service_id') if s in jour and route.get(r)}
        V=defaultdict(list)
        for t,s,a,d,q,p,o in table(z,'stop_times')('trip_id','stop_id','arrival_time','departure_time','stop_sequence','pickup_type','drop_off_type'):
            if t not in trip or not(a or d): continue
            if f=='sncf':
                m=s.split(':OCE')[-1].rsplit('-',1)[0]
                if m.startswith('Car') or any(x in m for x in PAS_REGIONAL): continue
            V[t].append((int(q),mn(a or d),mn(d or a),s,p!='1',o!='1'))
        arret={s:(float(la),float(lo),n,p) for s,la,lo,n,p in table(z,'stops')('stop_id','stop_lat','stop_lon','stop_name','parent_station') if la}
        # Un lieu = une gare, ou une station de métro ou de tram ; les deux restent séparées même sous le même toit
        G=defaultdict(set)
        for t,l in V.items():
            for x in l: G[arret[x[3]][3] or x[3],trip[t]].add(x[3])
        lieu={};deja=[(i,l) for i,l in enumerate(L) if l[3]=='train']
        for (p,m),A in G.items():
            y,x=[S.mean(arret[s][i] for s in A) for i in (0,1)];c=[y,x,arret.get(p,arret[next(iter(A))])[2],m]
            pr=min(((km(c,l),i) for i,l in deja if abs(l[0]-y)<.003),default=(9,0)) if m=='train' else (9,0)
            if pr[0]<.3: n=pr[1]  # même gare dans un fichier précédent
            else: n=len(L);L.append(c)
            for s in A: lieu[s,m]=n
        for a,b,t in table(z,'transfers')('from_stop_id','to_stop_id','min_transfer_time'):
            if t:
                for m in ('train','urbain'):
                    for o in ('train','urbain'):
                        i,j=lieu.get((a,m)),lieu.get((b,o))
                        if i is not None and j is not None and a!=b: W[i,j].append(int(t)/60)
        for t,l in V.items():
            l.sort();m=trip[t];k=(f,t);C+=[(a[2],b[1],a[0],k,lieu[a[3],m],lieu[b[3],m],a[4],b[5],m=='train') for a,b in zip(l,l[1:])]
    C.sort(key=lambda c:(-c[0],-c[2]));return C,L,marches(L,W)
def marches(L,W):
    """Pour chaque lieu : [(lieu où repartir, minutes à prévoir)], lui-même compris."""
    M=[[] for _ in L];K=defaultdict(list);T={k:S.median(w) for k,w in W.items()}
    for i,l in enumerate(L): K[int(l[0]*200),int(l[1]*100)].append(i)
    for i,l in enumerate(L):
        a,b=int(l[0]*200),int(l[1]*100)
        for j in {j for x in (-1,0,1) for y in (-1,0,1) for j in K[a+x,b+y]}:
            d=km(l,L[j])
            if d<=PIED: T.setdefault((i,j),d*1000/VITESSE+(CHANGE if l[3]==L[j][3]=='train' else METRO))
    for (i,j),w in T.items(): M[i].append((j,w))
    return M
def profils(C,L,M,but):
    """Pour chaque gare : {départ: (arrivée, correspondances)}, en remontant les liaisons depuis la fin de la matinée. but : {lieu: minutes de marche jusqu'à l'arrivée}."""
    Q=[[([],[]) for _ in range(KMAX)] for _ in M];T={};R=defaultdict(dict)  # Q : départs (en négatif, croissants) et arrivées, avec k+1 véhicules au plus
    for dep,arr,_,t,g,h,monte,descend,train in C:
        if dep<DEBUT or dep>ARRIVEE[1]: continue
        e=T.setdefault(t,[9999]*KMAX)
        if descend:
            if h in but and arr+but[h]<=ARRIVEE[1]: e[:]=[min(x,arr+but[h]) for x in e]
            if but.get(h)!=0:
                for j,w in M[h]:
                    q=Q[j];s=-(arr+w)
                    for k in range(1,KMAX):
                        d,a=q[k-1];i=bisect_right(d,s)
                        if i and a[i-1]<e[k]: e[k]=a[i-1]
        if not monte: continue
        for k in range(KMAX):
            a=e[k];q=Q[g][k]
            if a<9999 and (not q[1] or a<q[1][-1]):
                q[0].append(-dep);q[1].append(a)
                if train and ARRIVEE[0]<=a and (dep not in R[g] or a<R[g][dep][0]): R[g][dep]=(a,k)
    for g,l in enumerate(L):  # Métro ou tram au pied de la gare : on ne garde alors que les départs qu'aucun autre ne bat
        U=[(-s-w,a,k) for j,w in M[g] if l[3]=='train' and L[j][3]=='urbain' for k in range(KMAX) for s,a in zip(*Q[j][k]) if a>=ARRIVEE[0]]
        if U:
            m=9999;U+=[(d,a,k) for d,(a,k) in R[g].items()];R[g]={}
            for d,a,k in sorted(U,key=lambda u:(-u[0],u[1],u[2])):
                if a<m: m=a;R[g][d]=(a,k)
    return R
def gares(C,L,M,dest):
    """{lieu: [minutes, départs utiles, correspondances]} vers une gare d'arrivée. La marche est comptée depuis un métro, un tram ou une gare voisine."""
    p=dest[2:4];but={i:0 if l[3]=='train' and km(p,l)<.4 else km(p,l)*1000/VITESSE for i,l in enumerate(L) if km(p,l)<PIED};o={}
    for g,D_ in profils(C,L,M,but).items():
        if g in but or len(D_)<2: continue
        q=sorted((a-d,k) for d,(a,k) in D_.items())[:3];m=round(S.median(a for a,_ in q))
        o[g]=[m,len(D_),min(k for a,k in q if a<=m+.5)]  # les correspondances d'un trajet qui tient dans le temps affiché
    return o
if __name__=='__main__':
    lu={}
    for x in sys.argv[1:]:
        v,_,a=x.partition('/');f=tuple(fichiers(v));t0=time.time()
        if f not in lu: lu={f:charger(f)};print(' + '.join(f),':',len(lu[f][0]),'liaisons,',len(lu[f][1]),'lieux',round(time.time()-t0),'s',flush=True)
        C,L,M=lu[f]
        for d in VILLES[v][2]:
            if a==d[0] or not a and f'{v}/{d[0]}' not in EN_ATTENTE:
                o=gares(C,L,M,d);ecrire(f_horaires(v,d[0]),[[L[g][2],L[g][0],L[g][1],*r] for g,r in o.items()]);print(f'{v}/{d[0]}',len(o),'gares',round(time.time()-t0),'s',flush=True)
