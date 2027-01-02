"""Compare les temps de train à ceux d'une version précédente de docs/villes, gare par gare.
Usage : python scripts/comparer.py <dossier de l'ancienne version> [villes...] ; écrit data/comparaison.csv."""
import sys,csv,math,statistics as S
from lib import *
def km(a,b): return math.hypot((a[1]-b[1])*111.2,(a[0]-b[0])*111.2*math.cos(math.radians(a[1])))
if __name__=='__main__':
    T=[];tout=[]
    for v in villes(sys.argv[2:]):
        A=lire(f'{sys.argv[1]}/{v}/data.json')[0];N=lire(dossier(v)+'sel.json')
        for j,(a,n) in enumerate(N['arrivees']):
            i=next((i for i,x in enumerate(A['arrivees']) if x['id']==a),None)
            if i is None: continue
            V=[(g['nom'],g['xy'],g['a'][i]) for g in A['gares'] if g['a'][i]];W=[(g['nom'],[g['position_geographique']['lon'],g['position_geographique']['lat']],g['a'][j]) for g in N['gares'] if g['a'][j]];E=[];pris=set()
            for nom,xy,x in V:
                m=min(((km(xy,w[1]),k) for k,w in enumerate(W)),default=(9,0))
                if m[0]<.3: y=W[m[1]][2];pris.add(m[1]);E.append((y[0]-x[0],nom,x,y));T.append([v,a,nom,*x,*y,y[0]-x[0]])
                else: T.append([v,a,nom,*x,'','','','disparue'])
            T+=[[v,a,w[0],'','','',*w[2],'nouvelle'] for k,w in enumerate(W) if k not in pris]
            d=[e[0] for e in E];tout+=d
            print(f"\n{v}/{a} : {len(V)} gares avant, {len(W)} après | {len(d)} communes, moyenne {S.mean(d):+.1f}, à 3 min près {sum(abs(x)<=3 for x in d)}, à 5 min près {sum(abs(x)<=5 for x in d)}")
            for e in sorted(E,key=lambda e:-abs(e[0])):
                if abs(e[0])>5: print(f"   {e[0]:+d} {e[1]} : {e[2]} -> {e[3]}")
            for t in ('disparue','nouvelle'): print('  ',t+'s :',', '.join(f"{r[2]} {r[3] or r[6]}" for r in T if r[:2]==[v,a] and r[-1]==t) or 'aucune')
    with open('data/comparaison.csv','w',encoding='utf-8-sig',newline='') as f: w=csv.writer(f,delimiter=';');w.writerow('Ville;Arrivée;Gare;Avant (min);Départs avant;Correspondances avant;Après (min);Départs après;Correspondances après;Écart'.split(';'));w.writerows(T)
    print(f"\nEn tout : {len(tout)} gares communes, moyenne {S.mean(tout):+.2f}, à 3 min près {sum(abs(x)<=3 for x in tout)}, à 5 min près {sum(abs(x)<=5 for x in tout)}, plus gros écart {max(tout,key=abs):+d}")
