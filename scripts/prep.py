from lib import *
import math,csv
from concurrent.futures import ThreadPoolExecutor
G=json.load(open('data/sel.json',encoding='utf8'));C=json.load(open('data/result.json',encoding='utf8'));CT={c['code']:c for c in json.load(open('data/communes.json',encoding='utf8'))}
KX,KY=77.6,111.2
for c in C: c['opts'].sort(key=lambda o:(o[1]*1.5+G[o[0]]['typ'],o[1]))
def dp(P,t):
    if len(P)<3: return P
    keep={0,len(P)-1};st=[(0,len(P)-1)]
    while st:
        a,b=st.pop();ax,ay=P[a][0]*KX,P[a][1]*KY;dx,dy=P[b][0]*KX-ax,P[b][1]*KY-ay;L=math.hypot(dx,dy);best=0;bi=None
        for i in range(a+1,b):
            px,py=P[i][0]*KX-ax,P[i][1]*KY-ay
            d=abs(px*dy-py*dx)/L if L>1e-9 else math.hypot(px,py)
            if d>best: best,bi=d,i
        if best>t: keep.add(bi);st+=[(a,bi),(bi,b)]
    return [P[i] for i in sorted(keep)]
def simp(g,t,minpts=4):
    ps=[g['coordinates']] if g['type']=='Polygon' else g['coordinates'];o=[]
    for p in ps:
        r=[[[round(a,4),round(b,4)] for a,b in dp(q,t)] for q in p]
        r=[q for q in r if len(q)>=minpts]
        if r: o.append(r)
    return o
geo={'com':[simp(CT[c['code']]['contour'],.07) for c in C],'iso':[simp(json.load(open(f"data/iso/{g['uic'].split(';')[0]}_20.json")),.2,8) for g in G]}
B='https://ressources.data.sncf.com/api/explore/v2.1/catalog/datasets/formes-des-lignes-du-rfn/records?'
W="intersects(geo_shape, geom'POLYGON((4.0 45.1,5.85 45.1,5.85 46.4,4.0 46.4,4.0 45.1))')"
def pg(o): return get(B+urllib.parse.urlencode({'limit':100,'offset':o,'where':W}))
r=pg(0);R=r['results']
with ThreadPoolExecutor(3) as ex:
    for q in ex.map(pg,range(100,r['total_count'],100)): R+=q['results']
rails=[];ALL={}
S=[(g['position_geographique']['lon'],g['position_geographique']['lat']) for g in G]
for l in R:
    s=(l.get('geo_shape') or {}).get('geometry')
    if not s or l['libelle']!='Exploitée': continue
    for P in ([s['coordinates']] if s['type']=='LineString' else s['coordinates']):
        P=[p[:2] for p in P if 3.95<p[0]<5.9 and 45.05<p[1]<46.45]
        if len(P)<2: continue
        P=dp(P,.03)
        near=set()
        for i in range(len(P)-1):
            for k,(x,y) in enumerate(S):
                ax,ay=(P[i][0]-x)*KX,(P[i][1]-y)*KY;bx,by=(P[i+1][0]-x)*KX,(P[i+1][1]-y)*KY;dx,dy=bx-ax,by-ay;L=dx*dx+dy*dy
                t=max(0,min(1,-(ax*dx+ay*dy)/L)) if L else 0
                if math.hypot(ax+t*dx,ay+t*dy)<.35: near.add(k)
        ALL.setdefault('n',set()).update(near)
        if len(near)>=1 and len(P)>3: rails.append([[round(a,4),round(b,4)] for a,b in P])
geo['rail']=rails;print('gares sans voie tracée',[g['nom'] for i,g in enumerate(G) if i not in ALL['n']])
json.dump(geo,open('docs/geo.json','w'),separators=(',',':'))
gs=[{'nom':g['nom'].replace('Sâone','Saône'),'xy':[round(g['position_geographique']['lon'],4),round(g['position_geographique']['lat'],4)],'t':g['typ'],'n':g['n'],'corr':g['corr']} for g in G]
cs=[{'nom':c['nom'],'cp':c['cp'][0],'dep':c['dep'],'pop':c['pop'],'xy':c['xy'],'o':c['opts']} for c in C]
with open('docs/data.json','w',encoding='utf8') as f:
    f.write('[\n'+',\n'.join([json.dumps({'gares':gs},ensure_ascii=False,separators=(',',':'))]+[json.dumps(c,ensure_ascii=False,separators=(',',':')) for c in cs])+'\n]')
def corr(g): return 'direct' if g['corr']==0 else f"{g['corr']} correspondance"+('s' if g['corr']>1 else '')
with open('docs/communes_ter_lyon.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f,delimiter=';');w.writerow(['Commune','Code postal','Département','Habitants','Meilleure gare','Voiture (min max)','Gare vers Part-Dieu (min)','Voiture + train (min max)','Trajet','Départs 6h-9h30','Autres gares à 20 min ou moins'])
    for c in sorted(cs,key=lambda c:(c['o'][0][1]+gs[c['o'][0][0]]['t'],c['nom'])):
        k,m=c['o'][0];g=gs[k];w.writerow([c['nom'],c['cp'],c['dep'],c['pop'],g['nom'],m,g['t'],m+g['t'],corr(g),g['n'],', '.join(f"{gs[a]['nom']} ({b} min)" for a,b in c['o'][1:])])
import os
print(len(rails),'tronçons',{f:os.path.getsize('docs/'+f)//1024 for f in os.listdir('docs')},'Ko')
T=[c['o'][0][1]+gs[c['o'][0][0]]['t'] for c in cs]
print({s:sum(t<=s for t in T) for s in (30,40,45,50,60,70,80,90)},'population',sum(c['pop'] or 0 for c in cs))
print([(c['nom'],[(gs[a]['nom'],b,gs[a]['t']) for a,b in c['o'][:2]]) for c in cs if c['nom'] in('Tassin-la-Demi-Lune','Craponne','Anse','Belley','Trévoux','Écully')])
