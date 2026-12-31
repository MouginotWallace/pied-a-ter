"""Zones à 5, 10, 15 et 20 min de voiture de chaque gare (IGN). Reprend là où il s'est arrêté.
Usage : python scripts/iso.py [--duree secondes] [villes...]"""
import sys,threading
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from lib import *
os.makedirs('data/iso',exist_ok=True)
lock=threading.Lock();last=[0.0];T0=time.time();DUREE=50
def pace():
    with lock:
        w=last[0]+.3-time.time()
        if w>0: time.sleep(w)
        last[0]=time.time()
def one(a):
    x,m=a;fn=f"data/iso/{x['codes_uic'].split(';')[0]}_{m}.json"
    if os.path.exists(fn): return 'cache'
    if time.time()-T0>DUREE: return 'reste'
    pace();p=x['position_geographique']
    try:
        r=get(f"https://data.geopf.fr/navigation/isochrone?resource=bdtopo-valhalla&point={p['lon']},{p['lat']}&costType=time&costValue={m}&timeUnit=minute&profile=car&direction=arrival&geometryFormat=geojson&crs=EPSG:4326",3)
        json.dump(r['geometry'],open(fn,'w'));return 'ok'
    except Exception as e: return f"err {x['nom']} {e}"
if __name__=='__main__':
    a=sys.argv[1:]
    if a[:1]==['--duree']: DUREE=int(a[1]);a=a[2:]
    for v in villes(a):
        G=lire(dossier(v)+'sel.json')['gares']
        with ThreadPoolExecutor(6) as ex: c=Counter(ex.map(one,[(x,m) for x in G for m in (20,15,10,5)]))
        print(v,dict(c),round(time.time()-T0),'s',flush=True)
