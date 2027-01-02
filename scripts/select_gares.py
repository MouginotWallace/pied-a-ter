"""Pour chaque gare d'arrivée, garde les gares à 60 min ou moins avec au moins deux départs utiles, puis réunit les listes."""
import sys,math
from lib import *
def exclue(insee,v):
    if v=='lyon': return insee.startswith('6938')
    if v=='paris': return insee.startswith('75')
    if v=='marseille': return insee.startswith('132') or insee=='13055'
    return insee in VILLES[v][1]
def gare(x,typ,n,corr):
    return {'nom':x['nom'].replace('Sâone','Saône'),'uic':x['codes_uic'],'codes_uic':x['codes_uic'],'insee':x['codeinsee'],'position_geographique':x['position_geographique'],'typ':typ,'n':n,'corr':corr}
RATP=[]  # gardées d'une gare d'arrivée à l'autre, pour que chaque gare n'ait qu'un identifiant
def ratp(G,R):
    """Gares RER de la RATP, absentes de la liste SNCF : reprises du fichier d'Île-de-France Mobilités, hors Paris."""
    from croise import prep,inside
    paris=prep(next(c for c in lire('data/dep_75.json') if c['code']=='75056')['contour'])
    pos=[(g['position_geographique']['lat'],g['position_geographique']['lon']) for g in G]
    for n,y,x,*_ in R:
        if inside(paris,x,y) or any(proche(y,x,a,b,.5) for a,b in pos+[q[1:] for q in RATP]): continue
        RATP.append((n,round(y,5),round(x,5)))
    return [{'nom':n,'codes_uic':'ratp%d_%d'%(round(y*1000),round(x*1000)),'codeinsee':'ratp','position_geographique':{'lat':y,'lon':x}} for n,y,x in RATP]
def proche(y,x,a,b,d): return abs(a-y)<.006 and math.hypot((a-y)*111.2,(b-x)*111.2*math.cos(math.radians(y)))<d
def fichier(G,v,dest):
    R=lire(f_horaires(v,dest[0]));out=[]
    if v=='paris': G=G+ratp(G,R)
    for x in G:
        p=x['position_geographique'];m=[r for r in R if proche(p['lat'],p['lon'],r[1],r[2],.35)]
        if m: out.append(gare(x,*min(m,key=lambda r:r[3])[3:]))
    return out
if __name__=='__main__':
    T=[x for x in lire('data/gares.json') if x['position_geographique'] and x['codeinsee'] and x['codes_uic']]
    for v in villes(sys.argv[1:]):
        G=[x for x in T if not exclue(x['codeinsee'],v)];L=calculees(v);tout={}
        for i,d in enumerate(L):
            n=0
            for g in fichier(G,v,d):
                if g['typ']>60: continue
                e=tout.setdefault(g['uic'],{k:g[k] for k in ('nom','uic','codes_uic','insee','position_geographique')}|{'a':[None]*len(L)});e['a'][i]=[g['typ'],g['n'],g['corr']];n+=1
            print(f"{v+'/'+d[0]:24}{n:4} gares")
        out=sorted(tout.values(),key=lambda g:(min(a[0] for a in g['a'] if a),g['nom']))
        ecrire(dossier(v)+'sel.json',{'arrivees':[d[:2] for d in L],'gares':out});print(f"{v:24}{len(out):4} gares en tout")
