"""Toutes les gares de voyageurs de France (SNCF Open Data)."""
from lib import *
g=get('https://ressources.data.sncf.com/api/explore/v2.1/catalog/datasets/gares-de-voyageurs/exports/json')
ecrire('data/gares.json',g);print(len(g),'gares')
