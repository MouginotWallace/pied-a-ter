# Pied-à-TER

**Trouver où habiter autour de Lyon quand on travaille à Part-Dieu et qu'on est prêt à prendre le TER.**

### [Ouvrir la carte](https://mouginotwallace.github.io/pied-a-ter/)

[![Carte des communes autour de Lyon, colorées selon le temps de trajet jusqu'à Part-Dieu](docs/apercu.jpg)](https://mouginotwallace.github.io/pied-a-ter/)

## Pourquoi ce projet

Au départ, il y a une recherche de maison : s'installer autour de Lyon tout en travaillant à Part-Dieu. Le TER convient très bien pour ce trajet, et le métro permet de rejoindre Part-Dieu depuis les autres gares de Lyon.

Les sites d'annonces demandent dans quelles villes chercher. Or c'est justement la question : quelles communes sont assez proches d'une gare pour que le trajet reste raisonnable ?

Pied-à-TER y répond en trois étapes :

1. prendre les gares TER situées à 60 minutes ou moins de Part-Dieu ;
2. tracer autour de chacune la zone à 20 minutes de voiture ou moins ;
3. en tirer la liste des communes où chercher.

Résultat : **91 gares et 652 communes**. La carte est partagée pour toutes les personnes qui font la même recherche.

## Comment s'en servir

1. Choisissez votre temps total maximum, par exemple 50 minutes.
2. Limitez si besoin le temps de voiture, ou gardez seulement les trains directs.
3. Touchez une commune pour voir toutes ses gares, le temps de train et le nombre de départs le matin.
4. Copiez la liste des communes et utilisez-la sur votre site d'annonces.

La liste complète existe aussi en [tableau CSV](docs/communes_ter_lyon.csv) (séparateur point-virgule).

## Ce que les temps comptent, ou pas

| | Méthode |
|---|---|
| **Voiture** | De la mairie à la gare, par paliers de 5 minutes, sans bouchons |
| **Train** | Médiane des trois trajets les plus rapides entre 6h et 9h30, le mardi 12 janvier 2027, métro compris si besoin |
| **Gare conseillée** | Celle qui minimise 1,5 × voiture + train, car la route est moins prévisible |
| **Non compté** | Stationnement, attente sur le quai, marche jusqu'au bureau, trajets du soir |
| **Communes exclues** | Lyon et Villeurbanne, où le métro suffit |

Sur 36 trajets en voiture recalculés avec un autre moteur, l'écart va jusqu'à 4 minutes. Les horaires ne se mettent pas à jour seuls : vérifiez-les avant de décider.

## Une erreur, une idée ?

Ouvrez une [issue](https://github.com/MouginotWallace/pied-a-ter/issues) en indiquant la commune ou la gare concernée.

<details>
<summary><b>Pour les développeurs : lancer la carte et recalculer les données</b></summary>

### Voir la carte en local

```
python -m http.server 8000 --directory docs
```

Puis ouvrir http://localhost:8000.

### Recalculer les données

Il faut Python 3.10 ou plus, sans autre dépendance. Lancez les scripts depuis la racine du dépôt, après avoir mis l'adresse de votre dépôt dans la variable d'environnement `CONTACT` (demandé par Transitous).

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
- `iso.py` s'arrête après 50 secondes : relancez-le jusqu'à ce qu'il n'affiche plus de « reste » ni d'erreur.
- La destination est dans `lib.py`, la date et les horaires dans `lib.py` et `trains.py`. Les heures sont en UTC et converties en heure d'hiver (+1 h).
- `verif_route.py` et `verif_train.py` contrôlent un échantillon des résultats.

</details>

## Licences et sources

Le code est sous licence MIT ([LICENSE](LICENSE)). Les données sont sous ODbL, avec les crédits détaillés dans [DONNEES.md](DONNEES.md) : SNCF Open Data, Transitous, IGN, geo.api.gouv.fr et OpenStreetMap.

Projet personnel, sans lien avec la SNCF, TCL ou l'IGN.
