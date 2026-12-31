"""Communes dont la mairie est dans la zone d'au moins une gare."""
import sys
from multiprocessing import Pool
from lib import *
from communes import charge
def ring(r,x,y):
    ins=False;j=len(r)-1
    for i in range(len(r)):
        xi,yi=r[i][:2];xj,yj=r[j][:2]
        if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi: ins=not ins
        j=i
    return ins
def prep(g): return [(p,(min(a[0] for a in p[0]),min(a[1] for a in p[0]),max(a[0] for a in p[0]),max(a[1] for a in p[0]))) for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']) if p]
def inside(P,x,y): return any(b[0]<=x<=b[2] and b[1]<=y<=b[3] and ring(p[0],x,y) and not any(ring(h,x,y) for h in p[1:]) for p,b in P)
def ville(v):
    G=lire(dossier(v)+'sel.json')['gares'];out=[]
    I=[{m:prep(lire(f"data/iso/{g['uic'].split(';')[0]}_{m}.json")) for m in (5,10,15,20)} for g in G]
    for c in charge(v):
        if c['code'] in VILLES[v][1]: continue
        x,y=c['mairie']['coordinates'];L=[]
        for k,g in enumerate(G):
            for m in (5,10,15,20):
                if inside(I[k][m],x,y): L.append((m,k));break
        if L: L.sort();out.append({'nom':c['nom'],'code':c['code'],'cp':(c['codesPostaux'] or [''])[0],'pop':c.get('population') or 0,'dep':c['codeDepartement'],'xy':[x,y],'opts':[(k,m) for m,k in L]})
    ecrire(dossier(v)+'result.json',out)
    return f"{v:12}{len(G):4} gares {len(out):5} communes"
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap(ville,villes(sys.argv[1:])): print(r,flush=True)
