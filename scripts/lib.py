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
# id : nom affiché, destination, latitude, longitude, communes exclues (le réseau urbain y suffit)
VILLES={
 'lyon':('Lyon','Part-Dieu',45.7606,4.8599,['69123','69266']),
 'paris':('Paris','Châtelet - Les Halles',48.8617,2.3470,['75056']),
 'marseille':('Marseille','Marseille Saint-Charles',43.3027,5.3806,['13055']),
 'toulouse':('Toulouse','Toulouse Matabiau',43.6113,1.4536,['31555']),
 'lille':('Lille','Lille Flandres',50.6364,3.0709,['59350']),
 'bordeaux':('Bordeaux','Bordeaux Saint-Jean',44.8256,-0.5560,['33063']),
 'nantes':('Nantes','Nantes',47.2170,-1.5420,['44109']),
 'strasbourg':('Strasbourg','Strasbourg',48.5850,7.7345,['67482']),
 'nice':('Nice','Nice-Ville',43.7046,7.2620,['06088']),
 'rennes':('Rennes','Rennes',48.1035,-1.6724,['35238']),
 'montpellier':('Montpellier','Montpellier Saint-Roch',43.6046,3.8805,['34172']),
 'grenoble':('Grenoble','Grenoble',45.1915,5.7146,['38185']),
}
def dossier(v):
    os.makedirs(f'data/{v}',exist_ok=True);return f'data/{v}/'
def lire(p): return json.load(open(p,encoding='utf8'))
def ecrire(p,o): json.dump(o,open(p,'w',encoding='utf8'),ensure_ascii=False)
def villes(argv): return argv or list(VILLES)
