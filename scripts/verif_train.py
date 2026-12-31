from lib import *
import random,statistics as S
from concurrent.futures import ThreadPoolExecutor
G=json.load(open('data/sel.json',encoding='utf8'));random.seed(3);T0=time.time()
def f(g):
    if time.time()-T0>50: return None
    p=g['position_geographique']
    try:r=plan(p['lat'],p['lon'],day='2027-01-21',start='05:00',window=12600)
    except Exception as e:return g['nom'],g['typ'],g['n'],'err',str(e)
    T=[]
    for i in r['itineraries']:
        L=[l for l in i['legs'] if l['mode']!='WALK']
        if L and 'RAIL' in L[0]['mode'] and '05:00'<=L[0]['startTime'][11:16]<='08:30': T.append(round((P(i['endTime'])-P(L[0]['startTime'])).total_seconds()/60))
    return g['nom'],g['typ'],g['n'],round(S.median(sorted(T)[:3])) if T else None,len(T)
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(f,random.sample(G,20)):
        if r: print(r[0],'| 12/01:',r[1],'min',r[2],'trains | 21/01:',r[3],'min',r[4])
