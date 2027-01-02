"""Écrit docs/villes/<ville>/ : data.json, geo.json (par traces.py) et communes.csv ; puis docs/villes/index.json."""
import sys,csv
from lib import *
from traces import traces
from equipements import TYPES
PRIX=lire('data/prix.json') if os.path.exists('data/prix.json') else {}  # prix.py : [prix maison, ventes, prix appartement, ventes]
EQUIP=lire('data/equipements.json') if os.path.exists('data/equipements.json') else {}  # equipements.py : un nombre, ou [commune la plus proche, km]
# Critères ajoutés en version 2 : ventes.py (prix réels par nombre de pièces), nature.py, acces.py
VENTES,NATURE,ACCES=[lire(f'data/{n}.json') if os.path.exists(f'data/{n}.json') else {} for n in('ventes','nature','acces')]
def prix(c): p=PRIX.get(c['code']);return {'p':p} if p and (p[0] or p[2]) else {}
def plus(c):
    m,a=[(c.get('v',{}).get(t) or [0])[0] or [None]*6 for t in 'ma'];n=c.get('n',[None]*7);x=c.get('x',[None]*6)
    return [m[2],m[4],m[5],a[2],n[0],n[2],n[3],n[5],n[6],x[0],x[4]]
def corr(c): return 'direct' if c==0 else f"{c} correspondance"+('s' if c>1 else '')
def choix(c,gs,i):
    """Gares utilisables vers l'arrivée i, la conseillée en premier (1,5 x voiture + train)."""
    return sorted([(k,m) for k,m in c['o'] if gs[k]['a'][i]],key=lambda o:(o[1]*1.5+gs[o[0]]['a'][i][0],o[1],o[0]))
def ville(v):
    S=lire(dossier(v)+'sel.json');G=S['gares'];C=lire(dossier(v)+'result.json');d=f'docs/villes/{v}/';traces(v)
    # a : pour chaque gare d'arrivée, [minutes, départs utiles, correspondances] ou null
    gs=[{'nom':g['nom'],'xy':[round(g['position_geographique']['lon'],4),round(g['position_geographique']['lat'],4)],'a':g['a']} for g in G]
    cs=[{'nom':c['nom'],'id':c['code'],'cp':c['cp'],'dep':c['dep'],'pop':c['pop'],'xy':c['xy'],'o':c['opts']}|prix(c) for c in C]
    # e : équipements, dans l'ordre de TYPES ; la commune la plus proche est un rang dans « noms »
    noms=sorted({e[0] for c in C for e in EQUIP.get(c['code'],[]) if isinstance(e,list)});rang={n:i for i,n in enumerate(noms)}
    for c,s in zip(C,cs):
        if c['code'] in EQUIP: s['e']=[[rang[e[0]],e[1]] if isinstance(e,list) else e for e in EQUIP[c['code']]]
    # v : ventes, voir ventes.py ; n : [km forêt, rang, % boisé, km lac, rang, km de sentiers, km mer] ; x : [min aéroport, rang, min grand aéroport, rang, min ski, rang]. Les rangs renvoient à « lieux », « aeroports » et « stations ».
    lieux=sorted({NATURE[c['code']][i] for c in C if c['code'] in NATURE for i in (1,4) if NATURE[c['code']][i]});rl={n:i for i,n in enumerate(lieux)};AC=ACCES.get('communes',{})
    aer=sorted({AC[c['code']][i] for c in C if c['code'] in AC for i in (1,3)}-{None});ski=sorted({AC[c['code']][5] for c in C if c['code'] in AC}-{None});ra={k:i for i,k in enumerate(aer)};rs={k:i for i,k in enumerate(ski)}
    for c,s in zip(C,cs):
        k=c['code']
        if k in VENTES: s['v']=VENTES[k]
        if k in NATURE: n=NATURE[k];s['n']=[n[0],rl.get(n[1]),n[2],n[3],rl.get(n[4]),n[5],n[6]]
        if k in AC: x=AC[k];s['x']=[x[0],ra.get(x[1]),x[2],ra.get(x[3]),x[4],rs.get(x[5])]
    XY={a:[lo,la] for a,_,la,lo in VILLES[v][2]}
    with open(d+'data.json','w',encoding='utf8',newline='\n') as f: f.write('[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in [{'arrivees':[{'id':a,'nom':n,'xy':XY[a]}|({'trains':1} if par_fichier(v,a) else {}) for a,n in S['arrivees']],'gares':gs,'noms':noms,'lieux':lieux,'aeroports':[ACCES['aeroports'][i] for i in aer],'stations':[ACCES['stations'][i] for i in ski]}]+cs)+'\n]')
    nb=[]
    for i,(a,dest) in enumerate(S['arrivees']):
        L=sorted(((choix(c,gs,i),c) for c in cs if choix(c,gs,i)),key=lambda t:(t[0][0][1]+gs[t[0][0][0]]['a'][i][0],t[1]['nom']));nb.append(f'{a} {len(L)}')
        with open(d+f"communes{'-'+a if i else ''}.csv",'w',encoding='utf-8-sig',newline='') as f:
            w=csv.writer(f,delimiter=';');w.writerow(['Commune','Code postal','Département','Habitants','Gare conseillée','Voiture (min max)',f'Gare vers {dest} (min)','Voiture + train (min max)','Trajet','Départs utiles le matin','Autres gares à 20 min ou moins','Prix médian maison (€/m²)','Ventes de maisons','Prix médian appartement (€/m²)','Ventes d\'appartements']+[t for t,_ in TYPES]+['Prix médian d\'une maison (k€)','Surface médiane d\'une maison (m²)','Terrain médian (m²)','Prix médian d\'un appartement (k€)','Forêt publique (km)','Part boisée (%)','Lac ou étang (km)','Sentiers balisés à 5 km ou moins (km)','Mer (km)','Aéroport (min max)','Station de ski (min max)'])
            for o,c in L:
                k,m=o[0];t,n,r=gs[k]['a'][i];w.writerow([c['nom'],c['cp'],c['dep'],c['pop'],gs[k]['nom'],m,t,m+t,corr(r),n,', '.join(f"{gs[q]['nom']} ({b} min)" for q,b in o[1:]),*['' if x is None else x for x in c.get('p',[None]*4)],*[0 if isinstance(e,list) else e for e in c.get('e',['']*len(TYPES))],*['' if z is None else z for z in plus(c)]])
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
