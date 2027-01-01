"""Écrit docs/villes/<ville>/geo.json : les tracés de la carte.
com : contour des communes, dans l'ordre de data.json ; les communes voisines gardent exactement la même frontière.
hors : communes de la métropole, non listées.
zone : rectangle atteint en 20 min de voiture autour de chaque gare [ouest, sud, est, nord].
rail : pour chaque gare d'arrivée, les voies qui relient les gares utiles, sans les lignes où aucun train listé ne s'arrête."""
import sys,math,heapq
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from lib import *
from communes import charge
KY=111.2
def dp(P,t,KX):
    """Douglas-Peucker, t en km."""
    if len(P)<3: return list(P)
    keep={0,len(P)-1};st=[(0,len(P)-1)]
    while st:
        a,b=st.pop();ax,ay=P[a][0]*KX,P[a][1]*KY;dx,dy=P[b][0]*KX-ax,P[b][1]*KY-ay;L=math.hypot(dx,dy);best=0;bi=None
        for i in range(a+1,b):
            px,py=P[i][0]*KX-ax,P[i][1]*KY-ay
            d=abs(px*dy-py*dx)/L if L>1e-9 else math.hypot(px,py)
            if d>best: best,bi=d,i
        if best>t: keep.add(bi);st+=[(a,bi),(bi,b)]
    return [P[i] for i in sorted(keep)]
def contours(Z,t,KX):
    """Simplifie des communes voisines ensemble : chaque frontière commune n'est simplifiée qu'une fois."""
    A=[[[[tuple(p[:2]) for p in q] for q in p] for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates'])] for g in Z]
    V=defaultdict(set)
    for g in A:
        for p in g:
            for q in p:
                for a,b in zip(q,q[1:]): V[a].add(b);V[b].add(a)
    noeud={p for p,v in V.items() if len(v)!=2};memo={}
    def arc(P):
        k=(P[0],P[-1],len(P),P[1]);r=(P[-1],P[0],len(P),P[-2])
        if r in memo: return memo[r][::-1]
        if k not in memo: memo[k]=dp(P,t,KX)
        return memo[k]
    def anneau(q):
        q=q[:-1];i=next((i for i,p in enumerate(q) if p in noeud),None)
        if i is None: # Île ou enclave : toujours coupée aux deux mêmes points
            i=q.index(min(q));q=q[i:]+q[:i];j=q.index(max(q));ar=[q[:j+1],q[j:]+q[:1]]
        else:
            q=q[i:]+q[:i+1];C=[k for k,p in enumerate(q) if p in noeud];ar=[q[a:b+1] for a,b in zip(C,C[1:])]
        o=[]
        for a in ar: o+=arc(a)[:-1]
        o=[[round(x,4),round(y,4)] for x,y in o];o=[p for k,p in enumerate(o) if p!=o[k-1]]
        return o if len(o)>2 else None
    R=[]
    for g in A:
        r=[]
        for p in g:
            p=[anneau(q) for q in p]
            if p[0]: r.append([q for q in p if q])
        R.append(r)
    return R
SNCF_OD='https://ressources.data.sncf.com/api/explore/v2.1/catalog/datasets/'
def lgv():
    """Numéros des lignes à grande vitesse."""
    f='data/lgv.json'
    if not os.path.exists(f): ecrire(f,sorted({x['code_ligne'] for o in (0,100) for x in get(SNCF_OD+'lignes-lgv-et-par-ecartement/records?'+urllib.parse.urlencode({'limit':100,'offset':o,'select':'code_ligne','where':"catlig='Ligne à grande vitesse'"}))['results']}))
    return set(lire(f))
def voies(box,v):
    """Lignes en service dans le rectangle, gardées dans data/ pour ne pas les redemander."""
    f=f'data/voies_{v}.json'
    if os.path.exists(f) and lire(f)['box']==list(box): return lire(f)['L']
    x0,y0,x1,y1=box;B=SNCF_OD+'formes-des-lignes-du-rfn/records?'
    W=f"intersects(geo_shape, geom'POLYGON(({x0} {y0},{x1} {y0},{x1} {y1},{x0} {y1},{x0} {y0}))') and libelle='Exploitée'"
    pg=lambda o:get(B+urllib.parse.urlencode({'limit':100,'offset':o,'where':W}))
    r=pg(0);R=r['results']
    with ThreadPoolExecutor(3) as ex:
        for q in ex.map(pg,range(100,r['total_count'],100)): R+=q['results']
    L=[]
    for l in R:
        s=(l.get('geo_shape') or {}).get('geometry')
        if s: L+=[[l['code_ligne'],[p[:2] for p in P]] for P in ([s['coordinates']] if s['type']=='LineString' else s['coordinates'])]
    ecrire(f,{'box':list(box),'L':L});return L
def reseau(KX,box,v):
    """Points et liaisons des voies du rectangle. Une ligne à grande vitesse compte triple : elle ne sert que s'il n'y a pas d'autre chemin."""
    x0,y0,x1,y1=box;Q=lambda p:(p[0]*KX,p[1]*KY);N=[];L=[];TGV=lgv()
    for code,P in voies(box,v):
        morceau=[]
        for p in P+[None]: # Coupe au bord du rectangle
            if p and x0<p[0]<x1 and y0<p[1]<y1: morceau.append(Q(p));continue
            if len(morceau)>1:
                m=[morceau[0]]
                for a,b in zip(morceau,morceau[1:]): # Un point tous les 100 m au moins, pour accrocher les embranchements
                    n=max(1,int(math.dist(a,b)/.1));m+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(1,n+1)]
                L.append((3 if code in TGV else 1,m))
            morceau=[]
    E=defaultdict(dict);bouts=[]
    def lien(a,b,w):
        if a!=b and w<E[a].get(b,9e9): E[a][b]=E[b][a]=w
    LI=[]
    for q,(f,m) in enumerate(L):
        d=len(N);N+=m;LI+=[q]*len(m);bouts+=[d,len(N)-1]
        for k in range(d,len(N)-1): lien(k,k+1,f*math.dist(N[k],N[k+1]))
    cel=defaultdict(list)
    for i,p in enumerate(N): cel[int(p[0]*2),int(p[1]*2)].append(i)
    def pres(p,r):
        a,b=int(p[0]*2),int(p[1]*2);return sorted((math.dist(p,N[i]),i) for x in range(a-1,a+2) for y in range(b-1,b+2) for i in cel[x,y] if math.dist(p,N[i])<r)
    for i in bouts: # Bout de ligne : accroché aux lignes voisines
        for d,j in pres(N[i],.15): lien(i,j,d+.001)
    return N,E,LI,pres
def rails(S,KX,R):
    """S : gares [lon, lat]. Rend les voies utiles, les rangs des gares sans voie et le nombre d'ensembles de gares reliées."""
    N,E0,LI,pres=R;N=list(N);E=defaultdict(dict,{k:dict(x) for k,x in E0.items()});gare={};sans=[]
    for k,s in enumerate(S):
        p=(s[0]*KX,s[1]*KY);V=[];vues=set()
        for d,j in pres(p,.45): # Le point le plus proche de chaque ligne
            if LI[j] not in vues: vues.add(LI[j]);V.append((d,j))
        if not V: sans.append(k);continue
        g=len(N);N.append(p);gare[g]=k
        for d,j in V: E[g][j]=E[j][g]=d+.05
    # Gares voisines : plus court chemin par les voies, sans traverser une autre gare
    paires={}
    for g in gare:
        D={g:0};av={};T=[(0,g)]
        while T:
            d,a=heapq.heappop(T)
            if d>D[a]: continue
            if a in gare and a!=g:
                if g<a:
                    c=[a]
                    while c[-1]!=g: c.append(av[c[-1]])
                    paires[g,a]=(d,c)
                continue
            for b,w in E[a].items():
                if d+w<D.get(b,9e9): D[b]=d+w;av[b]=a;heapq.heappush(T,(d+w,b))
    # Une liaison n'est gardée que si les gares déjà reliées n'offrent pas un trajet presque aussi court : les lignes à grande vitesse disparaissent
    K=defaultdict(dict);garde=set()
    for (a,b),(d,c) in sorted(paires.items(),key=lambda x:x[1][0]):
        D={a:0};T=[(0,a)];lim=d*1.8+1
        while T:
            e,n=heapq.heappop(T)
            if n==b: break
            if e>D[n]: continue
            for m,w in K[n].items():
                if e+w<=lim and e+w<D.get(m,9e9): D[m]=e+w;heapq.heappush(T,(e+w,m))
        if b in D: continue
        K[a][b]=K[b][a]=d;garde|={(min(x,y),max(x,y)) for x,y in zip(c,c[1:])}
    W=defaultdict(set)
    for a,b in garde: W[a].add(b);W[b].add(a)
    out=[];vu=set()
    def suit(a,b):
        P=[a,b];vu.add(frozenset((a,b)))
        while len(W[P[-1]])==2 and P[-1]!=a:
            n=next(x for x in W[P[-1]] if x!=P[-2])
            if frozenset((P[-1],n)) in vu: break
            vu.add(frozenset((P[-1],n)));P.append(n)
        return P
    for a in sorted(W,key=lambda a:(len(W[a])==2,a)):
        for b in sorted(W[a]):
            if frozenset((a,b)) in vu: continue
            P=dp([[N[i][0]/KX,N[i][1]/KY] for i in suit(a,b)],.03,KX);P=[[round(x,4),round(y,4)] for x,y in P]
            if len(P)>2 or P[0]!=P[1]: out.append(P)
    # Ensembles de gares reliées
    vus=set();ens=0
    for g in gare:
        if g in vus: continue
        ens+=1;T=[g]
        while T:
            a=T.pop()
            if a not in vus: vus.add(a);T+=K[a]
    return out,sans,ens
def traces(v):
    KX=KY*math.cos(math.radians(VILLES[v][2][0][2]));G=lire(dossier(v)+'sel.json')['gares'];C=lire(dossier(v)+'result.json')
    hors=VILLES[v][1];CT={c['code']:c for c in charge(v)}
    for d in {h[:2] for h in hors}: CT={c['code']:c for c in lire(f'data/dep_{d}.json')}|CT
    R=contours([CT[k]['contour'] for k in [c['code'] for c in C]+hors],.07 if len(C)>900 else .05,KX)
    zone=[]
    for g in G:
        i=lire(f"data/iso/{g['uic'].split(';')[0]}_20.json");p=[p for q in ([i['coordinates']] if i['type']=='Polygon' else i['coordinates']) for p in q[0]]
        zone.append([round(f(q[k] for q in p),3) for f,k in ((min,0),(min,1),(max,0),(max,1))])
    box=(min(z[0] for z in zone)-.05,min(z[1] for z in zone)-.03,max(z[2] for z in zone)+.05,max(z[3] for z in zone)+.03)
    P=[(g['position_geographique']['lon'],g['position_geographique']['lat']) for g in G];RS=reseau(KX,box,v);ra=[]
    for i,(a,_) in enumerate(lire(dossier(v)+'sel.json')['arrivees']):
        ok=[k for k,g in enumerate(G) if g['a'][i]];x,s,ens=rails([P[k] for k in ok]+[(z[3],z[2]) for z in VILLES[v][2] if z[0]==a],KX,RS);ra.append(x)
        print(f"{v:12} {a:14} {len(x):4} voies en {ens} ensembles, gares sans voie : {', '.join(G[ok[k]]['nom'] if k<len(ok) else 'arrivée' for k in s) or 'aucune'}",flush=True)
    d=f'docs/villes/{v}/';os.makedirs(d,exist_ok=True);json.dump({'com':R[:len(C)],'hors':R[len(C):],'zone':zone,'rail':ra},open(d+'geo.json','w'),separators=(',',':'))
    print(f"{v:12} geo {os.path.getsize(d+'geo.json')//1024} Ko",flush=True)
if __name__=='__main__':
    for v in villes(sys.argv[1:]): traces(v)
