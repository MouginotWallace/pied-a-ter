from lib import *
import statistics as S
R=json.load(open('data/trains.json',encoding='utf8'));out=[]
for k,v in R.items():
    T=v.get('trips') or []
    if not T or v['insee'].startswith('6938'): continue
    q=sorted(T,key=lambda t:t['min'])[:3];typ=round(S.median(t['min'] for t in q))
    if typ<=60 and len(T)>=2:
        out.append({'nom':k,'uic':v['uic'],'codes_uic':v['uic'],'insee':v['insee'],'position_geographique':{'lat':v['lat'],'lon':v['lon']},'typ':typ,'best':q[0]['min'],'n':len(T),'corr':min(t['corr'] for t in q),'trips':sorted((t['dep'],t['min'],t['corr']) for t in T),'via':q[0]['legs'][0][2]})
out.sort(key=lambda g:g['typ']);json.dump(out,open('data/sel.json','w',encoding='utf8'),ensure_ascii=False)
if __name__=='__main__':
    print(len(out))
    for g in out:
        if g['n']<=3 or g['typ']-g['best']>8 or g['typ']>54: print(g['nom'],g['typ'],g['trips'],g['via'])
    for n in ["Tain-l'Hermitage - Tournon",'Valence','Valence TGV Rhône-Alpes Sud']: print('hors ?',n,[(t['dep'],t['min'],t['legs']) for t in R[n]['trips']][:4])
