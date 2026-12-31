import sys,os,threading
from lib import *
from concurrent.futures import ThreadPoolExecutor
os.makedirs('data/iso',exist_ok=True)
lock=threading.Lock();last=[0.0];T0=time.time()
def pace():
    with lock:
        w=last[0]+.3-time.time()
        if w>0: time.sleep(w)
        last[0]=time.time()
def one(a):
    x,m=a;fn=f"data/iso/{x['codes_uic'].split(';')[0]}_{m}.json"
    if os.path.exists(fn): return 'cache'
    if time.time()-T0>BUDGET: return 'reste'
    pace();p=x['position_geographique']
    try:
        r=get(f"https://data.geopf.fr/navigation/isochrone?resource=bdtopo-valhalla&point={p['lon']},{p['lat']}&costType=time&costValue={m}&timeUnit=minute&profile=car&direction=arrival&geometryFormat=geojson&crs=EPSG:4326",2)
        json.dump(r['geometry'],open(fn,'w'));return 'ok'
    except Exception as e: return 'err '+x['nom']+' '+str(e)
def run(G,mins,budget=50):
    global BUDGET;BUDGET=budget
    from collections import Counter
    with ThreadPoolExecutor(6) as ex: c=Counter(ex.map(one,[(x,m) for m in mins for x in G]))
    print(dict(c),round(time.time()-T0),'s')
if __name__=='__main__':
    # S'arrête au bout de 50 s ; relancer jusqu'à ce qu'il ne reste rien (les zones déjà calculées sont gardées).
    run(json.load(open('data/sel.json',encoding='utf8')),[20,15,10,5])
