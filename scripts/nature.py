"""Nature autour de chaque commune, à vol d'oiseau depuis la mairie (IGN, BD TOPO et Corine Land Cover ; sentiers complétés par OpenStreetMap, relevé quotidien magOSM).
Écrit data/nature.json : {code INSEE: [km forêt publique, nom, % boisé de la commune, km lac, nom, km de sentiers à 5 km ou moins, km mer]}.
Les distances visent le bord de la forêt ou de l'eau, à 200 m près ; 0 veut dire moins de 1 km. null au-delà de LOIN km.
python scripts/nature.py foret lac sentier osm mer bois : relève ces couches (data/nature/<couche>.json). Sans argument : relève ce qui manque, puis calcule."""
import sys,math,collections,gzip,re
from concurrent.futures import ThreadPoolExecutor,ProcessPoolExecutor
from lib import *
U='https://data.geopf.fr/wfs/ows?';KY=111.2;LOIN=40;RAYON=5
COUCHES={
 'foret':('BDTOPO_V3:foret_publique',None,'geometrie,nature,toponyme',25),      # surface minimale en hectares
 'lac':('BDTOPO_V3:plan_d_eau',"toponyme IS NOT NULL AND nature IN ('Lac','Retenue','Retenue-barrage','Plan d''eau de gravière','Réservoir-bassin')",'geometrie,nature,toponyme',10),
 'sentier':('BDTOPO_V3:itineraire_autre',"nature='Itinéraire de randonnée pédestre'",'geometrie,toponyme',0),
 'mer':('LANDCOVER.CLC18_FR:clc18_fr',"code_18='523'",None,0),
}
def demander(U=U,**k):
    p={'SERVICE':'WFS','VERSION':'2.0.0','REQUEST':'GetFeature','OUTPUTFORMAT':'application/json','SRSNAME':'EPSG:4326'}|{a:b for a,b in k.items() if b is not None}
    for i in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(U+urllib.parse.urlencode(p),headers={'User-Agent':UA,'Accept-Encoding':'gzip'}),timeout=120) as r:
                d=r.read();return json.loads(gzip.decompress(d) if r.headers.get('Content-Encoding')=='gzip' else d)
        except Exception as e: err=e;time.sleep(3*(i+1))
    raise err
def hectares(a):
    """Aire signée d'un anneau, en hectares."""
    k=KY*math.cos(math.radians(a[0][1]))*KY*100/2;return k*sum(x0*y1-x1*y0 for (x0,y0),(x1,y1) in zip(a,a[1:]+a[:1]))
def simple(a):
    """Anneau ou ligne au dixième de millième de degré (10 m), sans points répétés ni presque alignés."""
    o=[]
    for x,y,*_ in a:
        p=(round(x,4),round(y,4))
        if not o or abs(p[0]-o[-1][0])+abs(p[1]-o[-1][1])>=.0004: o.append(p)
    return o
def page(a):
    n,(t,f,c,mini),i,N=a;d=demander(TYPENAMES=t,CQL_FILTER=f,PROPERTYNAME=c,COUNT=N,STARTINDEX=i,SORTBY='id' if n=='mer' else 'cleabs');o=[]
    for x in d['features']:
        g=x['geometry'];nom=x['properties'].get('toponyme')
        if not g: continue
        if g['type'] in('LineString','MultiLineString'): L=[simple(l) for l in ([g['coordinates']] if g['type']=='LineString' else g['coordinates'])];o.append([nom,0,[l for l in L if len(l)>1]]);continue
        P=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'];ha=sum(abs(hectares(p[0]))-sum(abs(hectares(h)) for h in p[1:]) for p in P)
        if ha>=mini: o.append([nom,round(ha),[r for r in (simple(h) for p in P for h in p) if len(r)>3]])
    return len(d['features']),o
def relever(n):
    N=100 if n=='mer' else 300;T=COUCHES[n];total=int(demander(TYPENAMES=T[0],CQL_FILTER=T[1],COUNT=1)['numberMatched']);o=[];vus=0
    with ThreadPoolExecutor(5) as ex:
        for k,(m,L) in enumerate(ex.map(page,[(n,T,i,N) for i in range(0,total,N)])): vus+=m;o+=L
    assert vus==total,(n,vus,total)
    ecrire(f'data/nature/{n}.json',o);print(f'{n:8} {total} objets, {len(o)} gardés, {os.path.getsize(f"data/nature/{n}.json")//2**20} Mo',flush=True)
def bois():
    o={};i=0
    while True:
        d=demander(TYPENAMES='ObsForets.Ressources.TxBoisement:taux_boisement_communal',PROPERTYNAME='insee_commune,taux_boisement',COUNT=5000,STARTINDEX=i,SORTBY='insee_commune')['features']
        for x in d: o[x['properties']['insee_commune']]=x['properties']['taux_boisement']
        i+=len(d)
        if len(d)<5000: break
    ecrire('data/nature/bois.json',o);print('bois    ',len(o),'communes',flush=True)
def osm():
    """Itinéraires de randonnée d'OpenStreetMap : l'IGN est incomplet dans certains départements (Puy-de-Dôme, Ariège, Eure-et-Loir...)."""
    o=[];i=0;k=dict(U='https://magosm.magellium.com/geoserver/wfs?',TYPENAMES='magosm:hiking_foot_routes_line',SORTBY='osm_id',COUNT=500)
    while True:
        d=demander(STARTINDEX=i,**k);i+=len(d['features'])
        for x in d['features']:
            g=x['geometry']
            if g: o.append([x['properties'].get('name'),0,[l for l in (simple(l) for l in ([g['coordinates']] if g['type']=='LineString' else g['coordinates'])) if len(l)>1]])
        if i>=int(d['numberMatched']) or not d['features']: break
    assert i==int(d['numberMatched']),(i,d['numberMatched'])
    ecrire('data/nature/osm.json',o);print('osm     ',i,'itinéraires',flush=True)
def communes(): return {c['code']:c['xy'] for v in VILLES if os.path.exists(f'data/{v}/result.json') for c in lire(f'data/{v}/result.json')}
def nom(s):
    if not s: return None
    s=s[0].upper()+s[1:];s=' '.join(s.split(' - Site ')[0].replace('C.D.L.','Conservatoire du littoral,').replace('de la-','de la ').replace('-la-',' la ').split());return s.replace('Domaniale','domaniale').replace('Communale','communale').replace('Sectionale','sectionale').replace('R.T.M. ','de ').replace('Forêt du Conservatoire','Terrains du Conservatoire')
# Bords des forêts, des lacs et de la mer, ramenés à une grille de 0,002 degré (200 m environ) rangée par carreaux de 0,1 degré
PAS=500;CAR=50
def semer(L):
    G=collections.defaultdict(dict)
    for i,(_,_,R) in enumerate(L):
        for r in R:
            for (x0,y0),(x1,y1) in zip(r,r[1:]+r[:1]):
                n=int(max(abs(x1-x0),abs(y1-y0))*PAS)+1
                for k in range(n):
                    X,Y=round((x0+(x1-x0)*k/n)*PAS),round((y0+(y1-y0)*k/n)*PAS);G[X//CAR,Y//CAR].setdefault((X,Y),i)
    return G
def proche(G,x,y):
    KX=KY*math.cos(math.radians(y));X,Y=x*PAS,y*PAS;cx,cy=int(X//CAR),int(Y//CAR);b=9e9;j=None
    for r in range(8):
        for a in range(cx-r,cx+r+1):
            for c in (range(cy-r,cy+r+1) if abs(a-cx)==r else (cy-r,cy+r)):
                for (u,v),i in G.get((a,c),{}).items():
                    d=((u-X)*KX)**2+((v-Y)*KY)**2
                    if d<b: b,j=d,i
        if j is not None and math.sqrt(b)/PAS<r*KX*CAR/PAS: break
    d=math.sqrt(b)/PAS;return (int(d) if d<1 else round(d),j) if d<=LOIN else (None,None)
# Plans d'eau industriels ou souterrains : on ne s'y promène pas
INDUSTRIE=re.compile('nappe|décantation|épuration|pompage|boues',re.I)
def bord(n):
    L=[x for x in lire(f'data/nature/{n}.json') if not(n=='lac' and INDUSTRIE.search(x[0]))];G=semer(L);o={}
    for c,(x,y) in communes().items(): d,i=proche(G,x,y);o[c]=[d,nom(L[i][0]) if d is not None else None]
    return o
def sentiers(_):
    """Kilomètres de sentiers balisés à RAYON km ou moins : on compte les carreaux de 100 m traversés, pour ne compter qu'une fois un chemin partagé par deux itinéraires."""
    S=set();A,B=.0013,.0009
    for _,_,R in lire('data/nature/sentier.json')+lire('data/nature/osm.json'):
        for r in R:
            for (x0,y0),(x1,y1) in zip(r,r[1:]):
                n=int(max(abs(x1-x0)/A,abs(y1-y0)/B)*2)+1
                for k in range(n): S.add((int((x0+(x1-x0)*k/n)//A),int((y0+(y1-y0)*k/n)//B)))
    G=collections.defaultdict(list)
    for u,v in S: G[u//20,v//20].append((u,v))
    o={}
    for c,(x,y) in communes().items():
        KX=KY*math.cos(math.radians(y));u0,v0=x/A,y/B;du=int(RAYON/KX/A/20)+1;dv=int(RAYON/KY/B/20)+1
        n=sum(((u-u0)*A*KX)**2+((v-v0)*B*KY)**2<=RAYON**2 for a in range(int(u0//20)-du,int(u0//20)+du+1) for b in range(int(v0//20)-dv,int(v0//20)+dv+1) for u,v in G.get((a,b),()))
        o[c]=round(n/12.7)  # une ligne traverse 4/pi carreaux de 100 m tous les 100 m
    return o
if __name__=='__main__':
    os.makedirs('data/nature',exist_ok=True)
    FAIRE={'bois':bois,'osm':osm}
    for n in sys.argv[1:]: FAIRE.get(n,lambda:relever(n))()
    if not sys.argv[1:]:
        for n in [*COUCHES,'osm','bois']:
            if not os.path.exists(f'data/nature/{n}.json'): FAIRE.get(n,lambda:relever(n))()
        with ProcessPoolExecutor(4) as ex: F,K,M,S=[x.result() for x in [ex.submit(bord,n) for n in('foret','lac','mer')]+[ex.submit(sentiers,0)]]
        W=lire('data/nature/bois.json');o={c:[*F[c],W.get(c),*K[c],S[c],M[c][0]] for c in F};ecrire('data/nature.json',o)
        med=lambda L:sorted(L)[len(L)//2]
        for i,t in ((0,'forêt publique (km)'),(2,'part boisée (%)'),(3,'lac (km)'),(5,'sentiers (km)'),(6,'mer (km)')):
            L=[v[i] for v in o.values() if v[i] is not None];print(f'{t:20} connu pour {len(L)} communes, en général {med(L)}, de {min(L)} à {max(L)}')
