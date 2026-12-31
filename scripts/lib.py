import json,os,urllib.request,urllib.parse,time,datetime as D
os.makedirs('data',exist_ok=True)
# Transitous demande un contact dans le User-Agent : définir CONTACT (URL du dépôt ou du site).
UA={'User-Agent':'ter-lyon-communes/1.0 ('+os.environ.get('CONTACT','contact non renseigne')+')'}
def get(u,n=5):
    for i in range(n):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=120))
        except Exception as e: err=e; time.sleep(2*(i+1))
    raise err
P=lambda s:D.datetime.fromisoformat(s.replace('Z','+00:00'))
def plan(lat,lon,day='2027-01-12',start='05:30',window=12600,modes='REGIONAL_RAIL,REGIONAL_FAST_RAIL,SUBURBAN,LONG_DISTANCE,SUBWAY,TRAM,FUNICULAR'):
    q=urllib.parse.urlencode({'fromPlace':f'{lat},{lon}','toPlace':'45.7606,4.8599','time':f'{day}T{start}:00Z','searchWindow':window,'transitModes':modes,'numItineraries':3,'maxPreTransitTime':600,'maxTravelTime':150,'directModes':''})
    return get('https://api.transitous.org/api/v5/plan?'+q)
