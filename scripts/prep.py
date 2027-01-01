"""Écrit docs/villes/<ville>/ : data.json, geo.json (contours simplifiés) et communes.csv ; puis docs/villes/index.json."""
import sys,math,csv
from concurrent.futures import ThreadPoolExecutor
from lib import *
from communes import charge
from equipements import TYPES
KY=111.2
PRIX=lire('data/prix.json') if os.path.exists('data/prix.json') else {}  # prix.py : [prix maison, ventes, prix appartement, ventes]
EQUIP=lire('data/equipements.json') if os.path.exists('data/equipements.json') else {}  # equipements.py : un nombre, ou [commune la plus proche, km]
def prix(c): p=PRIX.get(c['code']);return {'p':p} if p and (p[0] or p[2]) else {}
def dp(P,t,KX):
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
def simp(g,t,KX,minpts=4):
    o=[]
    for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
        r=[[[round(a,4),round(b,4)] for a,b in dp(q,t,KX)] for q in p];r=[q for q in r if len(q)>=minpts]
        if r: o.append(r)
    return o
def rails(G,KX,box):
    x0,y0,x1,y1=box;B='https://ressources.data.sncf.com/api/explore/v2.1/catalog/datasets/formes-des-lignes-du-rfn/records?'
    W=f"intersects(geo_shape, geom'POLYGON(({x0} {y0},{x1} {y0},{x1} {y1},{x0} {y1},{x0} {y0}))') and libelle='Exploitée'"
    pg=lambda o:get(B+urllib.parse.urlencode({'limit':100,'offset':o,'where':W}))
    r=pg(0);R=r['results']
    with ThreadPoolExecutor(3) as ex:
        for q in ex.map(pg,range(100,r['total_count'],100)): R+=q['results']
    S=[(g['position_geographique']['lon'],g['position_geographique']['lat']) for g in G];out=[];vus=set()
    for l in R:
        s=(l.get('geo_shape') or {}).get('geometry')
        if not s: continue
        for P in ([s['coordinates']] if s['type']=='LineString' else s['coordinates']):
            P=[p[:2] for p in P if x0<p[0]<x1 and y0<p[1]<y1]
            if len(P)<4: continue
            P=dp(P,.03,KX);near=set()
            for i in range(len(P)-1):
                mx,Mx=sorted((P[i][0],P[i+1][0]));my,My=sorted((P[i][1],P[i+1][1]))
                for k,(x,y) in enumerate(S):
                    if not(mx-.006<x<Mx+.006 and my-.004<y<My+.004): continue
                    ax,ay=(P[i][0]-x)*KX,(P[i][1]-y)*KY;dx,dy=(P[i+1][0]-P[i][0])*KX,(P[i+1][1]-P[i][1])*KY;L=dx*dx+dy*dy
                    t=max(0,min(1,-(ax*dx+ay*dy)/L)) if L else 0
                    if math.hypot(ax+t*dx,ay+t*dy)<.35: near.add(k)
            if near and len(P)>3: vus|=near;out.append([[round(a,4),round(b,4)] for a,b in P])
    return out,[g['nom'] for i,g in enumerate(G) if i not in vus]
def corr(c): return 'direct' if c==0 else f"{c} correspondance"+('s' if c>1 else '')
def choix(c,gs,i):
    """Gares utilisables vers l'arrivée i, la conseillée en premier (1,5 x voiture + train)."""
    return sorted([(k,m) for k,m in c['o'] if gs[k]['a'][i]],key=lambda o:(o[1]*1.5+gs[o[0]]['a'][i][0],o[1],o[0]))
def ville(v):
    KX=KY*math.cos(math.radians(VILLES[v][2][0][2]));S=lire(dossier(v)+'sel.json');G=S['gares'];C=lire(dossier(v)+'result.json');CT={c['code']:c for c in charge(v)}
    I=[lire(f"data/iso/{g['uic'].split(';')[0]}_20.json") for g in G];iso=[simp(g,.3 if len(G)>150 else .2,KX,8) for g in I]
    X=[p for i in iso for q in i for p in q[0]];box=(min(p[0] for p in X)-.05,min(p[1] for p in X)-.03,max(p[0] for p in X)+.05,max(p[1] for p in X)+.03)
    ra,sans=rails(G,KX,box);d=f'docs/villes/{v}/';os.makedirs(d,exist_ok=True)
    com=[simp(CT[c['code']]['contour'],.1 if len(C)>900 else .07,KX) for c in C]
    json.dump({'com':com,'iso':iso,'rail':ra},open(d+'geo.json','w'),separators=(',',':'))
    # a : pour chaque gare d'arrivée, [minutes, départs utiles, correspondances] ou null
    gs=[{'nom':g['nom'],'xy':[round(g['position_geographique']['lon'],4),round(g['position_geographique']['lat'],4)],'a':g['a']} for g in G]
    cs=[{'nom':c['nom'],'cp':c['cp'],'dep':c['dep'],'pop':c['pop'],'xy':c['xy'],'o':c['opts']}|prix(c) for c in C]
    # e : équipements, dans l'ordre de TYPES ; la commune la plus proche est un rang dans « noms »
    noms=sorted({e[0] for c in C for e in EQUIP.get(c['code'],[]) if isinstance(e,list)});rang={n:i for i,n in enumerate(noms)}
    for c,s in zip(C,cs):
        if c['code'] in EQUIP: s['e']=[[rang[e[0]],e[1]] if isinstance(e,list) else e for e in EQUIP[c['code']]]
    XY={a:[lo,la] for a,_,la,lo in VILLES[v][2]}
    with open(d+'data.json','w',encoding='utf8',newline='\n') as f: f.write('[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in [{'arrivees':[{'id':a,'nom':n,'xy':XY[a]}|({'trains':1} if par_fichier(v,a) else {}) for a,n in S['arrivees']],'gares':gs,'noms':noms}]+cs)+'\n]')
    nb=[]
    for i,(a,dest) in enumerate(S['arrivees']):
        L=sorted(((choix(c,gs,i),c) for c in cs if choix(c,gs,i)),key=lambda t:(t[0][0][1]+gs[t[0][0][0]]['a'][i][0],t[1]['nom']));nb.append(f'{a} {len(L)}')
        with open(d+f"communes{'-'+a if i else ''}.csv",'w',encoding='utf-8-sig',newline='') as f:
            w=csv.writer(f,delimiter=';');w.writerow(['Commune','Code postal','Département','Habitants','Gare conseillée','Voiture (min max)',f'Gare vers {dest} (min)','Voiture + train (min max)','Trajet','Départs utiles le matin','Autres gares à 20 min ou moins','Prix médian maison (€/m²)','Ventes de maisons','Prix médian appartement (€/m²)','Ventes d\'appartements']+[t for t,_ in TYPES])
            for o,c in L:
                k,m=o[0];t,n,r=gs[k]['a'][i];w.writerow([c['nom'],c['cp'],c['dep'],c['pop'],gs[k]['nom'],m,t,m+t,corr(r),n,', '.join(f"{gs[q]['nom']} ({b} min)" for q,b in o[1:]),*['' if x is None else x for x in c.get('p',[None]*4)],*[0 if isinstance(e,list) else e for e in c.get('e',['']*len(TYPES))]])
    print(f"{v:12}{len(gs):4} gares {len(cs):5} communes | {', '.join(nb)} | geo {os.path.getsize(d+'geo.json')//1024} Ko",flush=True)
EXCL={'lyon':'Lyon et Villeurbanne'}
def index():
    L=[]
    for v,(nom,_,A) in VILLES.items():
        p=f'docs/villes/{v}/data.json'
        if os.path.exists(p): d=lire(p);L.append({'id':v,'nom':nom,'xy':[A[0][3],A[0][2]],'exclues':EXCL.get(v,nom),'arrivees':[a['nom'] for a in d[0]['arrivees']],'gares':len(d[0]['gares']),'communes':len(d)-1})
    json.dump(L,open('docs/villes/index.json','w',encoding='utf8',newline='\n'),ensure_ascii=False,indent=0)
if __name__=='__main__':
    for v in villes(sys.argv[1:]): ville(v)
    index()
