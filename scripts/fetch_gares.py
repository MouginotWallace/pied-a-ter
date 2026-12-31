from lib import *
g=[];off=0
while True:
    q=urllib.parse.urlencode({'limit':100,'offset':off,'where':"within_distance(position_geographique, geom'POINT(4.8599 45.7606)', 110km)"})
    r=get('https://ressources.data.sncf.com/api/explore/v2.1/catalog/datasets/gares-de-voyageurs/records?'+q)
    g+=r['results'];off+=100
    if off>=r['total_count']:break
json.dump(g,open('data/gares.json','w',encoding='utf8'),ensure_ascii=False)
print(len(g),g[0])
