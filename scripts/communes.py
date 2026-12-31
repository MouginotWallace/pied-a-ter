from lib import *
from concurrent.futures import ThreadPoolExecutor
def f(d): return get(f'https://geo.api.gouv.fr/departements/{d}/communes?fields=nom,code,codesPostaux,population,surface,mairie,centre,contour,codeDepartement&format=json')
with ThreadPoolExecutor(4) as ex: L=[c for r in ex.map(f,['69','01','38','42','71','07','26','73','39','43']) for c in r]
json.dump(L,open('data/communes.json','w',encoding='utf8'),ensure_ascii=False)
print(len(L),'communes; sans mairie',sum('mairie' not in c for c in L),'; sans contour',sum('contour' not in c for c in L)); print({k:(v if k!='contour' else '...') for k,v in L[0].items()})
