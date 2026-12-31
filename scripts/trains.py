from lib import *
import math,statistics as S
from concurrent.futures import ThreadPoolExecutor
g=json.load(open('data/gares.json',encoding='utf8'))
RAIL={'REGIONAL_RAIL','REGIONAL_FAST_RAIL','SUBURBAN','LONG_DISTANCE'}
def dist(a,b,c,d): return math.hypot((a-c)*111.2,(b-d)*77.6)
def one(x):
    p=x['position_geographique']
    try: r=plan(p['lat'],p['lon'],start='05:00',window=12600)
    except Exception as e: return x['nom'],{'err':str(e)}
    T=[]
    for i in r['itineraries']:
        L=[l for l in i['legs'] if l['mode']!='WALK']
        if not L or L[0]['mode'] not in RAIL: continue
        f=L[0]['from']
        if dist(f['lat'],f['lon'],p['lat'],p['lon'])>.6: continue
        dep=P(L[0]['startTime']);arr=P(i['endTime'])
        if not '05:00'<=L[0]['startTime'][11:16]<='08:30':continue
        T.append({'dep':(dep+D.timedelta(hours=1)).strftime('%H:%M'),'min':round((arr-dep).total_seconds()/60),'corr':len(L)-1,'legs':[(l['mode'],l.get('routeShortName'),l['to']['name']) for l in L]})
    return x['nom'],{'lat':p['lat'],'lon':p['lon'],'uic':x['codes_uic'],'insee':x['codeinsee'],'trips':T}
with ThreadPoolExecutor(3) as ex: R=dict(ex.map(one,g))
json.dump(R,open('data/trains.json','w',encoding='utf8'),ensure_ascii=False)
print('erreurs',[k for k,v in R.items() if 'err' in v])
for k,v in sorted(R.items(),key=lambda t:min([a['min'] for a in t[1].get('trips',[])] or [999])):
    T=v.get('trips',[])
    if T: print(f"{k:34}{v['insee']} n={len(T):2} best={min(t['min'] for t in T)} med={S.median(t['min'] for t in T)} corr={min(t['corr'] for t in T)} via={sorted({t['legs'][0][2] for t in T})[:4]}")
print('SANS TRAIN:',[k for k,v in R.items() if not v.get('trips')])
