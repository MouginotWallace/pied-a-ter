from lib import *
import os
def ring(r,x,y):
    ins=False;j=len(r)-1
    for i in range(len(r)):
        xi,yi=r[i][:2];xj,yj=r[j][:2]
        if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi: ins=not ins
        j=i
    return ins
def polys(g): return [g['coordinates']] if g['type']=='Polygon' else g['coordinates']
def inside(P,x,y): return any(b[0]<=x<=b[2] and b[1]<=y<=b[3] and ring(p[0],x,y) and not any(ring(h,x,y) for h in p[1:]) for p,b in P)
def prep(g): return [(p,(min(a[0] for a in p[0]),min(a[1] for a in p[0]),max(a[0] for a in p[0]),max(a[1] for a in p[0]))) for p in polys(g)]
G=json.load(open('data/sel.json',encoding='utf8'));C=json.load(open('data/communes.json',encoding='utf8'))
for g in G: g['iso']={m:prep(json.load(open(f"data/iso/{g['uic'].split(';')[0]}_{m}.json"))) for m in (5,10,15,20)}
out=[]
for c in C:
    if c['code'] in('69123','69266'): continue
    x,y=c['mairie']['coordinates'];L=[]
    for k,g in enumerate(G):
        for m in (5,10,15,20):
            if inside(g['iso'][m],x,y): L.append((m+g['typ'],m,k));break
    if L:
        L.sort();out.append({'nom':c['nom'],'code':c['code'],'cp':c['codesPostaux'],'pop':c.get('population'),'dep':c['codeDepartement'],'xy':[x,y],'opts':[(k,m) for t,m,k in L]})
json.dump(out,open('data/result.json','w',encoding='utf8'),ensure_ascii=False)
from collections import Counter
print(len(out),'communes',Counter(c['dep'] for c in out))
T=[c['opts'][0][1]+G[c['opts'][0][0]]['typ'] for c in out]
print('route+train <=',{s:sum(t<=s for t in T) for s in (30,40,45,50,60,70,80)})
import random;random.seed(2)
for c in random.sample(out,8): print(c['nom'],c['dep'],[(G[k]['nom'],m,G[k]['typ']) for k,m in c['opts'][:3]])
