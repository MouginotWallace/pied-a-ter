"""Communes, contours et mairies des départements proches de chaque ville (geo.api.gouv.fr)."""
import sys
from concurrent.futures import ThreadPoolExecutor
from lib import *
DEP={'lyon':'69 01 38 42 71 07 26 73 39 43','paris':'75 77 78 91 92 93 94 95 60 27 28 45 02 51 10 89 76 80','marseille':'13 83 84 04 30','toulouse':'31 81 82 32 09 11 65 47 46 12','lille':'59 62 80 02','bordeaux':'33 40 47 24 17 16','nantes':'44 85 49 56 35 53 79','strasbourg':'67 68 57 88 54','nice':'06 83 04','rennes':'35 22 53 50 56 44 49','montpellier':'34 30 11 13 48 12 84','grenoble':'38 73 26 05 01 74 69'}
def f(d):
    p=f'data/dep_{d}.json'
    if not os.path.exists(p): ecrire(p,get(f'https://geo.api.gouv.fr/departements/{d}/communes?fields=nom,code,codesPostaux,population,mairie,contour,codeDepartement&format=json'))
    return len(lire(p))
def charge(v): return [c for d in DEP[v].split() for c in lire(f'data/dep_{d}.json') if c.get('mairie') and c.get('contour')]
if __name__=='__main__':
    D_=sorted({d for v in villes(sys.argv[1:]) for d in DEP[v].split()})
    with ThreadPoolExecutor(4) as ex: print(len(D_),'départements',sum(ex.map(f,D_)),'communes')
