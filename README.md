# Communes proches d'une gare TER autour de Lyon

Vous travaillez à Lyon Part-Dieu et vous cherchez où habiter ? Ce projet liste les **652 communes** dont la mairie est à 20 minutes de voiture ou moins d'une gare TER située à 60 minutes ou moins de Part-Dieu.

- **Carte :** [https://mouginotwallace.github.io/ter-lyon-communes/](https://mouginotwallace.github.io/ter-lyon-communes/), avec filtres par temps total, temps de voiture et gare.
- **Tableau :** [`docs/communes_ter_lyon.csv`](docs/communes_ter_lyon.csv), séparateur point-virgule.

## Comment les temps sont calculés

- **Voiture :** paliers de 5, 10, 15 et 20 minutes, de la mairie à la gare, sans bouchons (isochrones IGN). Sur 36 trajets recalculés avec un autre moteur, l'écart va jusqu'à 4 minutes.
- **Train :** médiane des trois trajets les plus rapides entre 6h et 9h30, le mardi 12 janvier 2027, métro compris si le TER n'arrive pas à Part-Dieu.
- **Gare conseillée :** celle qui minimise 1,5 × voiture + train.
- **Non compté :** stationnement, attente sur le quai, marche jusqu'au bureau, trajets du soir.
- **Exclues :** Lyon et Villeurbanne, où le métro suffit.

## Voir la carte en local

```
python -m http.server 8000 --directory docs
```

Puis ouvrir http://localhost:8000.

## Recalculer les données

Python 3.10 ou plus, sans dépendance. Lancer depuis la racine du dépôt, après avoir mis dans la variable d'environnement `CONTACT` l'adresse de votre dépôt (demandé par Transitous).

```
python scripts/fetch_gares.py
python scripts/communes.py
python scripts/trains.py
python scripts/select_gares.py
python scripts/iso.py
python scripts/croise.py
python scripts/prep.py
```

- `trains.py` fait environ 230 requêtes et prend une dizaine de minutes. Transitous demande de le prévenir au-delà d'environ 720 requêtes par jour et interdit l'usage commercial de son API.
- `iso.py` s'arrête après 50 secondes : le relancer jusqu'à ce qu'il n'affiche plus de « reste » ni d'erreur.
- La date est dans `lib.py`. Les heures y sont en UTC et converties en heure d'hiver (+1 h).
- `verif_route.py` et `verif_train.py` contrôlent un échantillon des résultats.

## Licences

Code sous licence MIT ([LICENSE](LICENSE)). Données sous ODbL, avec les crédits de [DONNEES.md](DONNEES.md).

Projet personnel, sans lien avec la SNCF, TCL ou l'IGN.
