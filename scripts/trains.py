"""Méthode précise, une requête par gare (environ 230) : utilisée pour Lyon Part-Dieu seulement."""
from lib import *
def plan(dest,lat,lon,day='2027-01-12',start='05:00',window=12600,modes='REGIONAL_RAIL,REGIONAL_FAST_RAIL,SUBURBAN,LONG_DISTANCE,SUBWAY,TRAM,FUNICULAR'):
    q=urllib.parse.urlencode({'fromPlace':f'{lat},{lon}','toPlace':'%s,%s'%dest[2:4],'time':f'{day}T{start}:00Z','searchWindow':window,'transitModes':modes,'numItineraries':3,'maxPreTransitTime':600,'maxTravelTime':150,'directModes':''})
    return get('https://api.transitous.org/api/v5/plan?'+q)
import math,statistics as S
from concurrent.futures import ThreadPoolExecutor
RAIL={'REGIONAL_RAIL','REGIONAL_FAST_RAIL','SUBURBAN','LONG_DISTANCE'}
def dist(a,b,c,d): return math.hypot((a-c)*111.2,(b-d)*77.6)
def one(x):
    p=x['position_geographique']
    try: r=plan(VILLES['lyon'][2][0],p['lat'],p['lon'])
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
if __name__=='__main__':
    g=[x for x in lire('data/gares.json') if x['position_geographique'] and dist(x['position_geographique']['lat'],x['position_geographique']['lon'],45.7606,4.8599)<=110]
    with ThreadPoolExecutor(3) as ex: R=dict(ex.map(one,g))
    ecrire('data/trains.json',R);print(len(R),'gares, erreurs',[k for k,v in R.items() if 'err' in v])
