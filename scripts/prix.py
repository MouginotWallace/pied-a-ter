"""Prix médian au m² des maisons et des appartements vendus dans chaque commune (Statistiques DVF, data.gouv.fr).
Écrit data/prix.json : {code INSEE: [prix maison, ventes, prix appartement, ventes]}. Le prix est laissé vide sous VENTES_MIN ventes,
ou au-dessus de PRIX_MAX €/m² : c'est alors une erreur de la source (220 000 €/m² à Bry, dans le Nord).
L'Alsace, la Moselle et Mayotte ne publient pas ces ventes."""
from concurrent.futures import ThreadPoolExecutor
from lib import *
API='https://tabular-api.data.gouv.fr/api/resources/851d342f-9c96-41c1-924a-11a7a7aae8a6/data/?';VENTES_MIN=5;PRIX_MAX=30000;TAILLE=200
COL=['med_prix_m2_whole_maison','nb_ventes_whole_maison','med_prix_m2_whole_appartement','nb_ventes_whole_appartement']
def page(i): return get(API+urllib.parse.urlencode({'echelle_geo__exact':'commune','columns':','.join(['code_geo']+COL),'page_size':TAILLE,'page':i}))
def garde(p,n): return [round(p),n] if p and n and n>=VENTES_MIN and p<=PRIX_MAX else [None,n or 0]
if __name__=='__main__':
    r=page(1);L=r['data'];total=r['meta']['total']
    with ThreadPoolExecutor(4) as ex:
        for q in ex.map(page,range(2,-(-total//TAILLE)+1)): L+=q['data']
    o={x['code_geo']:garde(x[COL[0]],x[COL[1]])+garde(x[COL[2]],x[COL[3]]) for x in L}
    assert len(o)==total,(len(o),total)
    ecrire('data/prix.json',o);print(total,'communes | maisons',sum(v[0] is not None for v in o.values()),'| appartements',sum(v[2] is not None for v in o.values()))
