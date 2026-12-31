import json,os,urllib.request,urllib.parse,time,datetime as D
os.makedirs('data',exist_ok=True)
# Transitous demande un contact dans le User-Agent : définir CONTACT (URL du dépôt ou du site).
# Il n'est envoyé qu'à Transitous.
UA='pied-a-ter/1.1'
def get(u,n=5):
    ua=UA+(' ('+os.environ.get('CONTACT','contact non renseigne')+')' if 'transitous.org' in u else '')
    for i in range(n):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':ua}),timeout=60))
        except Exception as e: err=e; time.sleep(2*(i+1))
    raise err
P=lambda s:D.datetime.fromisoformat(s.replace('Z','+00:00'))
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
}
HORAIRES=25  # heures d'arrivée demandées par gare d'arrivée
def f_arr(v,a): return f'data/arrivees_{v}_{a}.json'
def calculees(v):
    """Gares d'arrivée dont les horaires sont complets."""
    return [a for a in VILLES[v][2] if (v,a[0])==('lyon','part-dieu') and os.path.exists('data/trains.json') or os.path.exists(f_arr(v,a[0])) and len(lire(f_arr(v,a[0])))==HORAIRES]
def dossier(v):
    os.makedirs(f'data/{v}',exist_ok=True);return f'data/{v}/'
def lire(p): return json.load(open(p,encoding='utf8'))
def ecrire(p,o): json.dump(o,open(p,'w',encoding='utf8'),ensure_ascii=False)
def villes(argv): return argv or list(VILLES)
