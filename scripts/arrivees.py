"""Usage : python scripts/arrivees.py lyon/perrache lyon/jean-mace, ou seulement la ville pour toutes ses gares d'arrivée.
Pour chaque gare d'arrivée : dernier départ possible depuis chaque arrêt pour arriver à T, T de 7h30 à 9h30 par pas de 5 min (25 requêtes)."""
import sys
from lib import *
JOUR='2027-01-12';RAIL={'REGIONAL_RAIL','REGIONAL_FAST_RAIL','SUBURBAN','LONG_DISTANCE'}
MODES='REGIONAL_RAIL,REGIONAL_FAST_RAIL,SUBURBAN,SUBWAY,TRAM,FUNICULAR'
def arrivee(v,dest):
    a,_,la,lo=dest;fn=f_arr(v,a);R=json.load(open(fn,encoding='utf8')) if os.path.exists(fn) else {}
    t0=time.time();n=0
    for i in range(HORAIRES):
        t=D.datetime.fromisoformat(JOUR+'T06:30:00+00:00')+D.timedelta(minutes=5*i);k=t.strftime('%H:%M')
        if k in R: continue
        if time.time()-t0>70: break
        q=urllib.parse.urlencode({'one':f'{la},{lo}','time':t.strftime('%Y-%m-%dT%H:%M:%SZ'),'maxTravelTime':90,'arriveBy':'true','transitModes':MODES})
        r=get('https://api.transitous.org/api/v1/one-to-all?'+q,2);n+=1
        R[k]=[[a['place']['name'],round(a['place']['lat'],5),round(a['place']['lon'],5),a['duration'],a['k']] for a in r['all'] if RAIL&set(a['place'].get('modes') or [])]
        json.dump(R,open(fn,'w',encoding='utf8'),ensure_ascii=False)
    print(f'{v}/{a}','requêtes',n,'| horaires',len(R),'/ 25 | arrêts',max(map(len,R.values())),'|',round(time.time()-t0),'s')
if __name__=='__main__':
    for x in sys.argv[1:]:
        v,_,a=x.partition('/')
        for d in VILLES[v][2]:
            if a in ('',d[0]) and (v,d[0])!=('lyon','part-dieu'): arrivee(v,d)
