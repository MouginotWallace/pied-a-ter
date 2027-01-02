"""Temps de voiture jusqu'au premier aéroport et à la première station de ski (IGN, zones d'accès toutes les 5 ou 10 minutes, sans bouchons).
Aéroports : 90 000 passagers ou plus en 2025 (DGAC, bulletin statistique), plus Genève ; « grand » à partir d'un million. Accès = position de l'aérogare.
Ski : data/ski/ski_areas.csv (OpenSkiMap), domaines ouverts en France, 10 km de pistes et 5 remontées ou plus ; accès = pied de la remontée la plus basse (IGN, BD TOPO).
Écrit data/acces.json : {"aeroports": [noms], "stations": [[nom, km de pistes]], "communes": {code: [minutes, rang, minutes grand, rang, minutes ski, rang]}}, null au-delà de 120 min.
Usage : python scripts/acces.py [--duree secondes] ; reprend là où il s'est arrêté."""
import sys,csv,math,threading
from bisect import bisect_left
from concurrent.futures import ThreadPoolExecutor,ProcessPoolExecutor
from lib import *
from nature import demander,communes
# nom, latitude, longitude de l'aérogare, grand
AEROPORTS=[('Paris-Charles de Gaulle',49.0040,2.5711,1),('Paris-Orly',48.7288,2.3597,1),('Beauvais',49.4605,2.1113,1),("Nice Côte d'Azur",43.6653,7.2150,1),('Marseille Provence',43.4415,5.2220,1),('Lyon-Saint Exupéry',45.7211,5.0800,1),('Bâle-Mulhouse',47.5990,7.5320,1),('Toulouse-Blagnac',43.6320,1.3740,1),('Nantes Atlantique',47.1570,-1.6010,1),('Bordeaux-Mérignac',44.8310,-0.7020,1),('Lille-Lesquin',50.5700,3.1060,1),('Montpellier Méditerranée',43.5820,3.9650,1),('Strasbourg-Entzheim',48.5440,7.6280,1),('Biarritz Pays basque',43.4720,-1.5320,1),('Genève',46.2310,6.1085,1),
('Brest Bretagne',48.4420,-4.4220,0),('Rennes',48.0720,-1.7320,0),('Tarbes-Lourdes',43.1860,-0.0030,0),('Perpignan',42.7410,2.8700,0),('Caen-Carpiquet',49.1830,-0.4580,0),('Carcassonne',43.2160,2.3090,0),('La Rochelle',46.1790,-1.1860,0),("Béziers Cap d'Agde",43.3220,3.3540,0),('Limoges',45.8610,1.1760,0),('Clermont-Ferrand',45.7870,3.1620,0),('Grenoble Alpes Isère',45.3600,5.3330,0),('Nîmes',43.7570,4.4160,0),('Pau',43.3820,-0.4130,0),('Bergerac',44.8230,0.5200,0),('Toulon-Hyères',43.0940,6.1500,0),('Tours',47.4260,0.7230,0),('Chambéry',45.6400,5.8830,0),('Metz-Nancy-Lorraine',48.9840,6.2460,0),('Brive',45.0400,1.4880,0),('Dole-Jura',47.0430,5.4350,0)]
PAS={'a':[*range(5,91,5),100,110,120],'s':[*range(10,121,10)]}
# Domaines reliés déjà présents station par station, ou dont l'accès est à l'étranger
RELIES='Les Trois Vallées|Les Portes du Soleil|Paradiski|Evasion Mont Blanc|Espace Haute Maurienne Vanoise|Espace Diamant|Espace Lumière|Galibier-Thabor|Le Grand Domaine|GrandValira|Canaro|Candanchu|Claviere|La Thuile ski|Torgon|Champéry|Val-d\'Illiez|Domaine Skiable Chamrousse|Orelle'.split('|')
def stations():
    f=lambda x:float(x or 0);C=[]
    with open('data/ski/ski_areas.csv',encoding='utf8') as h: L=[r for r in csv.DictReader(h) if 'France' in r['countries'] and r['has_downhill']=='yes' and r['status']=='operating' and f(r['downhill_distance_km'])>=10 and f(r['lift_count'])>=5 and not any(r['name'].startswith(n) for n in RELIES)]
    i=0
    while True:
        d=demander(TYPENAMES='BDTOPO_V3:transport_par_cable',COUNT=5000,STARTINDEX=i,SORTBY='cleabs')['features'];i+=len(d)
        C+=[min(p,key=lambda p:p[2]) for x in d if x['geometry'] and x['properties']['nature'] in('Téléski','Télésiège','Télécabine, téléphérique') and x['properties']['etat_de_l_objet']=='En service' for p in [[q for l in ([x['geometry']['coordinates']] if x['geometry']['type']=='LineString' else x['geometry']['coordinates']) for q in l if q[2]>0]] if p]  # -1000 : altitude inconnue
        if len(d)<5000: break
    o=[]
    for r in L:
        la,lo=f(r['lat']),f(r['lng']);k=111.2*math.cos(math.radians(la));R=3 if f(r['downhill_distance_km'])<60 else 5
        P=[p for p in C if math.hypot((p[0]-lo)*k,(p[1]-la)*111.2)<=R]
        if P: b=min(P,key=lambda p:p[2]);o.append([' '.join(r['name'].replace('Domaine Skiable ','').replace('Domaine skiable ','').split(',')[0].split(' / ')[0].split()),round(f(r['downhill_distance_km'])),round(b[1],5),round(b[0],5),round(b[2])])
        else: print('sans remontée IGN :',r['name'])
    return sorted(o,key=lambda s:-s[1])
def demande(u):
    for i in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=60))
        except urllib.error.HTTPError as e:
            if e.code!=429 or i==5: raise
            time.sleep(float(e.headers.get('Retry-After') or 60))
lock=threading.Lock();last=[0.0];T0=time.time();DUREE=3000
def iso(a):
    k,i,la,lo,m=a;f=f'data/acces/{k}{i}_{m}.json'
    if os.path.exists(f): return 'cache'
    if time.time()-T0>DUREE: return 'reste'
    with lock:
        w=last[0]+1.05-time.time()  # l'IGN annonce une demande par seconde (en-tête x-ratelimit-limit-second)
        if w>0: time.sleep(w)
        last[0]=time.time()
    try: g=demande(f'https://data.geopf.fr/navigation/isochrone?resource=bdtopo-valhalla&point={lo},{la}&costType=time&costValue={m}&timeUnit=minute&profile=car&direction=arrival&geometryFormat=geojson&crs=EPSG:4326')['geometry']
    except Exception as e: return f'err {k}{i} {m} {e}'
    P=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'];json.dump([[[round(x,4),round(y,4)] for x,y,*_ in r] for p in P for r in p],open(f,'w'));return 'ok'
def dedans(A,C):
    """Communes (triées par latitude) à l'intérieur d'anneaux : on compte les bords croisés vers l'est, pair ou impair."""
    Y=[c[1] for c in C];n=[False]*len(C)
    for r in A:
        for (x0,y0),(x1,y1) in zip(r,r[1:]):
            if y0==y1: continue
            a,b=(y0,y1) if y0<y1 else (y1,y0)
            for j in range(bisect_left(Y,a),bisect_left(Y,b)):
                if x0+(Y[j]-y0)*(x1-x0)/(y1-y0)>C[j][0]: n[j]^=True
    return n
def minutes(a):
    """Pour un lieu : {code: minutes} de la plus petite zone qui contient la mairie."""
    k,i,C=a;o={}
    for m in PAS[k]:
        f=f'data/acces/{k}{i}_{m}.json'
        if os.path.exists(f):
            for c,d in zip(C,dedans(lire(f),C)):
                if d: o.setdefault(c[2],m)
    return o
if __name__=='__main__':
    os.makedirs('data/acces',exist_ok=True)
    if sys.argv[1:2]==['--duree']: DUREE=int(sys.argv[2])
    p='data/acces/stations.json'
    if not os.path.exists(p): ecrire(p,stations())
    S=lire(p);print(len(AEROPORTS),'aéroports,',len(S),'stations',flush=True)
    # Inutile de demander une zone qui ne peut atteindre aucune commune, même à 100 km/h en ligne droite
    X=list(communes().values());pres=lambda la,lo:min(math.hypot((x-lo)*111.2*math.cos(math.radians(la)),(y-la)*111.2) for x,y in X)
    T=[(k,i,la,lo,m) for k,L in (('a',[a[1:3] for a in AEROPORTS]),('s',[s[2:4] for s in S])) for i,(la,lo) in enumerate(L) for d in [pres(la,lo)] for m in PAS[k] if m/60*100>=d]
    print(len(T),'zones utiles',flush=True)
    with ThreadPoolExecutor(4) as ex: R=list(ex.map(iso,T))
    from collections import Counter
    print(Counter(r.split()[0] for r in R),[r for r in R if r.startswith('err')][:5],round(time.time()-T0),'s',flush=True)
    if any(r=='reste' for r in R): sys.exit('Relancez pour continuer.')
    C=sorted(((x,y,c) for c,(x,y) in communes().items()),key=lambda c:c[1]);o={c[2]:[None]*6 for c in C}
    with ProcessPoolExecutor() as ex:
        for (k,i),M in zip([('a',i) for i in range(len(AEROPORTS))]+[('s',i) for i in range(len(S))],ex.map(minutes,[('a',i,C) for i in range(len(AEROPORTS))]+[('s',i,C) for i in range(len(S))])):
            for c,m in M.items():
                for j in ((0,2) if k=='a' and AEROPORTS[i][3] else (0,) if k=='a' else (4,)):
                    if o[c][j] is None or m<o[c][j]: o[c][j:j+2]=[m,i]
    ecrire('data/acces.json',{'aeroports':[a[0] for a in AEROPORTS],'stations':[s[:2] for s in S],'communes':o})
    for j,n in ((0,'aéroport'),(2,'grand aéroport'),(4,'ski')): print(n,sum(v[j] is not None for v in o.values()),'communes sur',len(o))
