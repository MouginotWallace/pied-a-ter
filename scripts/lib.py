import json,os,sys,urllib.request,urllib.parse,urllib.error,time,datetime as D
os.makedirs('data',exist_ok=True)
UA='pied-a-ter/1.1'
def get(u,n=5):
    for i in range(n):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=60))
        except urllib.error.HTTPError as e:
            if e.code==429: sys.exit('Le service refuse les demandes (429, trop de requêtes). Ne relancez pas : attendez 24 heures.')
            err=e;time.sleep(2*(i+1))
        except Exception as e: err=e; time.sleep(2*(i+1))
    raise err
# Une ville : nom, communes exclues (les transports urbains y suffisent), gares d'arrivée (id, nom, latitude, longitude).
# La première gare d'arrivée est celle proposée par défaut.
VILLES={
 'lyon':('Lyon',['69123','69266'],[('part-dieu','Part-Dieu',45.7606,4.8599),('perrache','Perrache',45.7485,4.8257),('jean-mace','Jean Macé',45.7450,4.8414),('vaise','Vaise',45.7799,4.8040)]),
 'paris':('Paris',['75056'],[('chatelet','Châtelet - Les Halles',48.8617,2.3470),('la-defense','La Défense',48.8931,2.2376),('gare-de-lyon','Paris Gare de Lyon',48.8449,2.3735),('gare-du-nord','Paris Gare du Nord',48.8802,2.3552),('montparnasse','Paris Montparnasse',48.8412,2.3205),('saint-lazare','Paris Saint-Lazare',48.8762,2.3253)]),
 'marseille':('Marseille',['13055'],[('saint-charles','Marseille Saint-Charles',43.3027,5.3806),('blancarde','Marseille Blancarde',43.2961,5.4066)]),
 'toulouse':('Toulouse',['31555'],[('matabiau','Toulouse Matabiau',43.6113,1.4536),('arenes','Saint-Cyprien Arènes',43.5934,1.4180)]),
 'lille':('Lille',['59350'],[('flandres','Lille Flandres',50.6364,3.0709)]),
 'bordeaux':('Bordeaux',['33063'],[('saint-jean','Bordeaux Saint-Jean',44.8256,-0.5560),('pessac','Pessac',44.8046,-0.6319)]),
 'nantes':('Nantes',['44109'],[('nantes','Nantes',47.2170,-1.5420)]),
 'strasbourg':('Strasbourg',['67482'],[('strasbourg','Strasbourg',48.5850,7.7345)]),
 'nice':('Nice',['06088'],[('nice-ville','Nice-Ville',43.7046,7.2620),('riquier','Nice Riquier',43.7056,7.2902),('saint-augustin','Nice Saint-Augustin',43.6707,7.2162)]),
 'rennes':('Rennes',['35238'],[('rennes','Rennes',48.1035,-1.6724),('pontchaillou','Pontchaillou',48.1192,-1.6911)]),
 'montpellier':('Montpellier',['34172'],[('saint-roch','Montpellier Saint-Roch',43.6046,3.8805)]),
 'grenoble':('Grenoble',['38185'],[('grenoble','Grenoble',45.1915,5.7146),('gieres','Grenoble Universités - Gières',45.1849,5.7847),('echirolles','Échirolles',45.1530,5.7189)]),
 'brest':('Brest',['29019'],[('brest','Brest',48.3881,-4.4789)]),
 'clermont':('Clermont-Ferrand',['63113'],[('clermont','Clermont-Ferrand',45.7789,3.1005)]),
 'dijon':('Dijon',['21231'],[('dijon','Dijon',47.3234,5.0272)]),
 'metz':('Metz',['57463'],[('metz','Metz',49.1095,6.1766)]),
 'nancy':('Nancy',['54395'],[('nancy','Nancy',48.6899,6.1746)]),
 'orleans':('Orléans',['45234'],[('orleans','Orléans',47.908,1.9047)]),
 'rouen':('Rouen',['76540'],[('rive-droite','Rouen Rive Droite',49.4488,1.0941)]),
 'saintetienne':('Saint-Étienne',['42218'],[('chateaucreux','Saint-Étienne Châteaucreux',45.4434,4.3997)]),
 'toulon':('Toulon',['83137'],[('toulon','Toulon',43.1284,5.9293)]),
 'tours':('Tours',['37261'],[('tours','Tours',47.3898,0.6937)]),
}
# Fichiers d'horaires (data/gtfs/<nom>.zip) de chaque ville : « sncf » seul, sauf ici. Le métro et le tram ne changent les temps qu'à Lyon et à Paris.
FICHIERS={'lyon':['sncf','tcl'],'paris':['sncf','idfm'],'marseille':['sncf','transdev'],'nice':['sncf','transdev'],'toulon':['sncf','transdev']}
URBAINS={'tcl','idfm'}
def fichiers(v): return FICHIERS.get(v,['sncf'])
def trains_seuls(v): return not URBAINS&set(fichiers(v))
# Gares d'arrivée prévues, pas encore publiées
EN_ATTENTE=set('paris/la-defense paris/gare-de-lyon paris/gare-du-nord paris/montparnasse paris/saint-lazare lyon/vaise marseille/blancarde toulouse/arenes rennes/pontchaillou'.split())
def f_horaires(v,a): return f'data/horaires_{v}_{a}.json'
def calculees(v):
    """Gares d'arrivée publiées dont les horaires sont calculés."""
    return [a for a in VILLES[v][2] if f'{v}/{a[0]}' not in EN_ATTENTE and os.path.exists(f_horaires(v,a[0]))]
def dossier(v):
    os.makedirs(f'data/{v}',exist_ok=True);return f'data/{v}/'
def lire(p): return json.load(open(p,encoding='utf8'))
def ecrire(p,o): json.dump(o,open(p,'w',encoding='utf8'),ensure_ascii=False)
def villes(argv): return argv or list(VILLES)
