"""Communes, contours et mairies des départements proches de chaque ville (geo.api.gouv.fr)."""
import sys
from concurrent.futures import ThreadPoolExecutor
from lib import *
DEP={'lyon':'69 01 38 42 71 07 26 73 39 43','paris':'75 77 78 91 92 93 94 95 60 27 28 45 02 51 10 89 76 80','marseille':'13 83 84 04 30','toulouse':'31 81 82 32 09 11 65 47 46 12','lille':'59 62 80 02','bordeaux':'33 40 47 24 17 16','nantes':'44 85 49 56 35 53 79','strasbourg':'67 68 57 88 54','nice':'06 83 04','rennes':'35 22 53 50 56 44 49','montpellier':'34 30 11 13 48 12 84','grenoble':'38 73 26 05 01 74 69',
 'brest':'29 22 56','clermont':'63 03 43 15 42 23 19','dijon':'21 71 39 70 89 52 25 58 10','metz':'57 54 55 67 88 08','nancy':'54 57 55 88 67 52 70','orleans':'45 41 28 18 37 91 89 77 58 36','rouen':'76 27 14 80 60 28 78 61 95','saintetienne':'42 43 69 63 07 38 26 01 71 03','toulon':'83 13 84 04 06','tours':'37 41 36 86 49 72 45 18 79'}
def f(d):
    p=f'data/dep_{d}.json'
    if not os.path.exists(p): ecrire(p,get(f'https://geo.api.gouv.fr/departements/{d}/communes?fields=nom,code,codesPostaux,population,mairie,contour,codeDepartement&format=json'))
    return len(lire(p))
def charge(v): return [c for d in DEP[v].split() for c in lire(f'data/dep_{d}.json') if c.get('mairie') and c.get('contour')]
if __name__=='__main__':
    D_=sorted({d for v in villes(sys.argv[1:]) for d in DEP[v].split()})
    with ThreadPoolExecutor(4) as ex: print(len(D_),'départements',sum(ex.map(f,D_)),'communes')
