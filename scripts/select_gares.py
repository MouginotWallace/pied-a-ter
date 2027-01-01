"""Pour chaque gare d'arrivée, garde les gares à 60 min ou moins avec au moins deux départs utiles, puis réunit les listes."""
import sys,math,statistics as S
from lib import *
CORRECTION=5  # la méthode par arrivées surestime de 5 min en moyenne (mesuré sur 91 gares de Lyon)
def corrige(d): return max(round(d)-CORRECTION,round(d*.6))  # moins de correction sous 12 min, sinon les trajets courts tombent à 1 ou 2 min
def exclue(insee,v):
    if v=='lyon': return insee.startswith('6938')
    if v=='paris': return insee.startswith('75')
    if v=='marseille': return insee.startswith('132') or insee=='13055'
    return insee in VILLES[v][1]
def gare(x,typ,n,corr):
    return {'nom':x['nom'].replace('Sâone','Saône'),'uic':x['codes_uic'],'codes_uic':x['codes_uic'],'insee':x['codeinsee'],'position_geographique':x['position_geographique'],'typ':typ,'n':n,'corr':corr}
RATP=[]  # gardées d'une gare d'arrivée à l'autre, pour que chaque gare n'ait qu'un identifiant
def ratp(G,A,la):
    """Gares RER de la RATP, absentes de la liste SNCF : reprises des arrêts des horaires, hors Paris."""
    from collections import Counter
    from croise import prep,inside
    paris=prep(next(c for c in lire('data/dep_75.json') if c['code']=='75056')['contour']);kx=111.2*math.cos(math.radians(la));S={};cl=RATP
    pos=[(g['position_geographique']['lat'],g['position_geographique']['lon']) for g in G]
    for L in A.values():
        for n,y,x,d,k in L: S.setdefault((y,x),Counter())[n]+=1
    for (y,x),c in sorted(S.items(),key=lambda t:-sum(t[1].values())):
        proche=lambda a,b:abs(a-y)<.006 and math.hypot((a-y)*111.2,(b-x)*kx)<.5
        if inside(paris,x,y) or any(proche(a,b) for a,b in pos) or 'TGV' in c.most_common(1)[0][0]: continue
        for q in cl:
            if proche(q[0],q[1]): q[2].update(c);break
        else: cl.append([y,x,Counter(c)])
    return [{'nom':q[2].most_common(1)[0][0].replace(' - Mont',' Mont'),'codes_uic':'ratp%d_%d'%(round(q[0]*1000),round(q[1]*1000)),'codeinsee':'ratp','position_geographique':{'lat':q[0],'lon':q[1]}} for q in cl]
def lyon(G):
    R=lire('data/trains.json');out=[]
    for x in G:
        T=(R.get(x['nom']) or {}).get('trips')
        if not T or R[x['nom']]['uic']!=x['codes_uic'] or len(T)<2: continue
        q=sorted(T,key=lambda t:t['min'])[:3];out.append(gare(x,round(S.median(t['min'] for t in q)),len(T),min(t['corr'] for t in q)))
    return out
def fichier(G,v,dest):
    R=lire(f_sncf(v,dest[0]));out=[]
    for x in G:
        p=x['position_geographique'];m=[r for r in R if abs(r[1]-p['lat'])<.004 and math.hypot((r[1]-p['lat'])*111.2,(r[2]-p['lon'])*111.2*math.cos(math.radians(p['lat'])))<.35]
        if m: out.append(gare(x,*min(m,key=lambda r:r[3])[3:]))
    return out
def autres(G,v,dest):
    A=lire(f_arr(v,dest[0]));_,_,la,lo=dest;kx=111.2*math.cos(math.radians(la));out=[]
    if v=='paris': G=G+ratp(G,A,la)
    for x in G:
        p=x['position_geographique'];best={}
        if math.hypot((p['lat']-la)*111.2,(p['lon']-lo)*kx)>130: continue
        if math.hypot((p['lat']-la)*111.2,(p['lon']-lo)*kx)<.5: continue  # la gare d'arrivée elle-même
        for t,L in A.items():
            m=[(a[3],a[4]) for a in L if abs(a[1]-p['lat'])<.004 and math.hypot((a[1]-p['lat'])*111.2,(a[2]-p['lon'])*kx)<.35]
            if m:
                d,k=min(m);h,mi=map(int,t.split(':'));dep=h*60+mi-d;best[dep]=min(best.get(dep,(999,9)),(d,k))
        if len(best)>=2:
            q=sorted(best.values())[:3];out.append(gare(x,corrige(S.median(d for d,_ in q)),len(best),max(0,min(k for _,k in q)-1)))
    return out
if __name__=='__main__':
    T=[x for x in lire('data/gares.json') if x['position_geographique'] and x['codeinsee'] and x['codes_uic']]
    for v in villes(sys.argv[1:]):
        G=[x for x in T if not exclue(x['codeinsee'],v)];L=calculees(v);tout={}
        for i,d in enumerate(L):
            n=0
            for g in (lyon(G) if (v,d[0])==('lyon','part-dieu') else fichier(G,v,d) if par_fichier(v,d[0]) else autres(G,v,d)):
                if g['typ']>60: continue
                e=tout.setdefault(g['uic'],{k:g[k] for k in ('nom','uic','codes_uic','insee','position_geographique')}|{'a':[None]*len(L)});e['a'][i]=[g['typ'],g['n'],g['corr']];n+=1
            print(f"{v+'/'+d[0]:24}{n:4} gares")
        out=sorted(tout.values(),key=lambda g:(min(a[0] for a in g['a'] if a),g['nom']))
        ecrire(dossier(v)+'sel.json',{'arrivees':[d[:2] for d in L],'gares':out});print(f"{v:24}{len(out):4} gares en tout")
