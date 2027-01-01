"""Équipements de chaque commune au 1er janvier 2025 (Insee, Base permanente des équipements).
Lit data/insee/bpe.zip (https://api.insee.fr/melodi/file/DS_BPE/DS_BPE_2025_CSV_FR) et écrit data/equipements.json :
{code INSEE: une valeur par type de TYPES}, soit un nombre, soit [commune la plus proche qui en a, km à vol d'oiseau]."""
import glob,zipfile,io,math,collections
from lib import *
TYPES=[('Écoles','C107 C108 C109'),('Collèges','C201'),('Supermarchés','B104 B105'),('Épiceries et supérettes','B201 B202'),('Boulangeries','B207'),('Médecins généralistes','D265'),('Pharmacies','D307'),('Crèches','D502 D509')]
KY=111.2
def compter():
    T={t:i for i,(_,L) in enumerate(TYPES) for t in L.split()};n=collections.defaultdict(lambda:[0]*len(TYPES))
    with zipfile.ZipFile('data/insee/bpe.zip') as z,z.open(next(x for x in z.namelist() if x.endswith('_data.csv'))) as f:
        H=[h.strip('"') for h in f.readline().decode().strip().split(';')];g,o,t,m,a,v=[H.index(k) for k in('GEO','GEO_OBJECT','FACILITY_TYPE','BPE_MEASURE','TIME_PERIOD','OBS_VALUE')]
        for l in f:
            if b'"COM"' not in l: continue
            l=l.decode().strip().replace('"','').split(';')
            if l[o]=='COM' and l[m]=='FACILITIES' and l[t] in T: assert l[a]=='2025';n[l[g]][T[l[t]]]+=int(float(l[v]))
    return n
def proche(c,grille,KX):
    x,y=c;i,j=int(x*10),int(y*10);best=(9e9,None)
    for r in range(15):
        for a in range(i-r,i+r+1):
            for b in ((j-r,j+r) if abs(a-i)<r else range(j-r,j+r+1)):
                for X,Y,nom in grille.get((a,b),()): best=min(best,(math.hypot((X-x)*KX,(Y-y)*KY),nom))
        if best[1] and best[0]<r*.1*KX: break
    return [best[1],max(1,round(best[0]))]
if __name__=='__main__':
    n=compter();C={c['code']:c for p in glob.glob('data/dep_*.json') for c in lire(p) if c.get('mairie')};G=[collections.defaultdict(list) for _ in TYPES]
    for k,c in C.items():
        x,y=c['mairie']['coordinates']
        for i,q in enumerate(n[k] if k in n else ()):
            if q: G[i][int(x*10),int(y*10)].append((x,y,c['nom']))
    o={}
    for k in {c['code'] for v in VILLES if os.path.exists(f'data/{v}/result.json') for c in lire(f'data/{v}/result.json')}:
        x,y=C[k]['mairie']['coordinates'];KX=KY*math.cos(math.radians(y));o[k]=[q or proche((x,y),G[i],KX) for i,q in enumerate(n.get(k,[0]*len(TYPES)))]
    ecrire('data/equipements.json',o);print(len(n),'communes équipées en France |',len(o),'communes de la carte')
    for i,(t,_) in enumerate(TYPES):
        L=[e[i][1] for e in o.values() if isinstance(e[i],list)];print(f'{t:26}{100-100*len(L)//len(o):4} % en ont | sinon à {sorted(L)[len(L)//2]} km en général, {max(L)} km au plus')
