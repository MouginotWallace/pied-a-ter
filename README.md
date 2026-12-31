# <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logo-fond-sombre.svg"><img src="docs/logo.svg" alt="Pied-à-TER" width="368"></picture>

**Trouver où habiter près d'une gare quand on travaille dans une grande ville.**

### [Ouvrir la carte](https://mouginotwallace.github.io/pied-a-ter/)

[![Carte des communes autour d'une métropole, colorées selon le temps de trajet](docs/apercu.jpg)](https://mouginotwallace.github.io/pied-a-ter/)

## Pourquoi ce projet

Au départ, il y a une recherche de maison : s'installer autour de Lyon tout en travaillant à Part-Dieu. Le TER convient très bien pour ce trajet, et le métro permet de rejoindre Part-Dieu depuis les autres gares de Lyon.

Les sites d'annonces demandent dans quelles villes chercher. Or c'est justement la question : quelles communes sont assez proches d'une gare pour que le trajet reste raisonnable ?

Pied-à-TER y répond en trois étapes :

1. prendre les gares situées à 60 minutes ou moins du centre ;
2. tracer autour de chacune la zone à 20 minutes de voiture ou moins ;
3. en tirer la liste des communes où chercher.

La question se pose partout de la même façon : la carte couvre maintenant 12 métropoles.

## Les villes

| Ville | Gare d'arrivée | Gares | Communes | Tableau |
|---|---|---:|---:|---|
| [Lyon](https://mouginotwallace.github.io/pied-a-ter/#lyon) | Part-Dieu | 91 | 652 | [CSV](docs/villes/lyon/communes.csv) |
| [Lyon](https://mouginotwallace.github.io/pied-a-ter/#lyon-perrache) | Perrache | 93 | 615 | [CSV](docs/villes/lyon/communes-perrache.csv) |
| [Lyon](https://mouginotwallace.github.io/pied-a-ter/#lyon-jean-mace) | Jean Macé | 86 | 598 | [CSV](docs/villes/lyon/communes-jean-mace.csv) |
| [Paris](https://mouginotwallace.github.io/pied-a-ter/#paris) | Châtelet - Les Halles | 366 | 1400 | [CSV](docs/villes/paris/communes.csv) |
| [Marseille](https://mouginotwallace.github.io/pied-a-ter/#marseille) | Marseille Saint-Charles | 31 | 88 | [CSV](docs/villes/marseille/communes.csv) |
| [Toulouse](https://mouginotwallace.github.io/pied-a-ter/#toulouse) | Toulouse Matabiau | 53 | 660 | [CSV](docs/villes/toulouse/communes.csv) |
| [Lille](https://mouginotwallace.github.io/pied-a-ter/#lille) | Lille Flandres | 86 | 753 | [CSV](docs/villes/lille/communes.csv) |
| [Bordeaux](https://mouginotwallace.github.io/pied-a-ter/#bordeaux) | Bordeaux Saint-Jean | 65 | 561 | [CSV](docs/villes/bordeaux/communes.csv) |
| [Nantes](https://mouginotwallace.github.io/pied-a-ter/#nantes) | Nantes | 53 | 234 | [CSV](docs/villes/nantes/communes.csv) |
| [Strasbourg](https://mouginotwallace.github.io/pied-a-ter/#strasbourg) | Strasbourg | 95 | 645 | [CSV](docs/villes/strasbourg/communes.csv) |
| [Nice](https://mouginotwallace.github.io/pied-a-ter/#nice) | Nice-Ville | 31 | 41 | [CSV](docs/villes/nice/communes.csv) |
| [Rennes](https://mouginotwallace.github.io/pied-a-ter/#rennes) | Rennes | 50 | 384 | [CSV](docs/villes/rennes/communes.csv) |
| [Montpellier](https://mouginotwallace.github.io/pied-a-ter/#montpellier) | Montpellier Saint-Roch | 22 | 181 | [CSV](docs/villes/montpellier/communes.csv) |
| [Grenoble](https://mouginotwallace.github.io/pied-a-ter/#grenoble) | Grenoble | 34 | 371 | [CSV](docs/villes/grenoble/communes.csv) |

Les autres gares d'arrivée prévues sont dans `scripts/lib.py` : La Défense, Paris Montparnasse ou Lyon Vaise, par exemple. Elles apparaissent sur la carte dès que leurs horaires sont calculés.

Les tableaux utilisent le point-virgule comme séparateur. Une commune entre deux métropoles peut figurer dans les deux listes. À Paris, les gares de Transilien et de RER sont comptées, y compris celles de la RATP.

## Comment s'en servir

1. Choisissez en haut votre métropole et votre gare d'arrivée.
2. Fixez votre temps total maximum, par exemple 50 minutes.
3. Limitez si besoin le temps de voiture, ou gardez seulement les trains directs.
4. Touchez une commune pour voir ses gares, le temps de train et le nombre de départs le matin.
5. Copiez la liste des communes et utilisez-la sur votre site d'annonces.

## Accessibilité

La page a été conçue en suivant le [RGAA 4.1](https://accessibilite.numerique.gouv.fr/) : utilisation complète au clavier, liens d'évitement, contrastes, listes et formulaires balisés, messages pour les lecteurs d'écran, affichage sans défilement horizontal à 320 pixels de large, texte agrandi à 200 %.

Elle n'a pas été auditée : aucun taux de conformité n'est annoncé. La carte n'est pas lisible par un lecteur d'écran ; la liste et les fiches des communes donnent les mêmes temps et les mêmes gares.

## Couleurs et polices

Le temps se lit du vert au rouge : vert jusqu'à 30 min, jaune jusqu'à 45, orange jusqu'à 60, rouge au-delà. Les couleurs portent sur le total voiture et train. Leurs teintes ont été choisies pour rester distinctes en cas de daltonisme, et le nombre de minutes est toujours écrit dans la liste et les fiches.

Les polices [Outfit](https://github.com/Outfitio/Outfit-Fonts) et [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk) sont servies par le site, sans appel à Google. Leur licence, l'OFL, est dans [`docs/polices`](docs/polices).

## Ce que les temps comptent, ou pas

| | Méthode |
|---|---|
| **Voiture** | De la mairie à la gare, par paliers de 5 minutes, sans bouchons |
| **Train** | Médiane des trois trajets les plus rapides le matin du mardi 12 janvier 2027, métro et tram compris si besoin |
| **Gare conseillée** | Celle qui minimise 1,5 × voiture + train, car la route est moins prévisible |
| **Non compté** | Stationnement, attente sur le quai, marche jusqu'au travail, trajets du soir |
| **Non listé** | La ville-centre (et Villeurbanne à Lyon), où les transports urbains suffisent |
| **Frontières** | Seulement les gares et les communes françaises |

**Précision du train.** Vers Part-Dieu, chaque gare a été calculée une par une. Pour les autres arrivées, le temps est estimé à partir de 25 heures d'arrivée entre 7h30 et 9h30, puis corrigé de 5 minutes, moins pour les trajets très courts. Cette correction a été mesurée sur les 91 gares de Lyon, où l'estimation tombe à 3 minutes près pour 88 d'entre elles. Un contrôle complet sur 49 gares, vers Perrache, Jean Macé et les 11 autres villes, en donne 48 à 5 minutes près ; l'écart le plus fort est de 7 minutes.

**Précision de la voiture.** Sur 108 trajets recalculés avec un autre moteur dans 7 villes, 91 respectent leur palier à 1,5 minute près. Les autres le dépassent de 2 à 4 minutes environ, surtout près de Marseille et de Nice, avec un cas à 9 minutes dans l'arrière-pays niçois.

Les horaires ne se mettent pas à jour seuls : vérifiez-les avant de décider.

## Une erreur, une idée, une autre ville ?

Ouvrez une [issue](https://github.com/MouginotWallace/pied-a-ter/issues) en indiquant la ville et la commune ou la gare concernée.

<details>
<summary><b>Pour les développeurs : lancer la carte et recalculer les données</b></summary>

### Voir la carte en local

```
python -m http.server 8000 --directory docs
```

Puis ouvrir http://localhost:8000. Chaque ville a son adresse, par exemple http://localhost:8000/#lille, et chaque gare d'arrivée aussi : http://localhost:8000/#lyon-perrache.

La page tient en trois fichiers : `docs/index.html`, `docs/style.css` et `docs/app.js`. Après avoir changé une couleur, lancez `python scripts/verif_contrastes.py`.

### Recalculer une ville

Il faut Python 3.10 ou plus, sans autre dépendance. Lancez les scripts depuis la racine du dépôt, après avoir mis l'adresse de votre dépôt dans la variable d'environnement `CONTACT` (demandé par Transitous).

```
python scripts/fetch_gares.py
python scripts/communes.py lille
python scripts/arrivees.py lille
python scripts/select_gares.py lille
python scripts/iso.py lille
python scripts/croise.py lille
python scripts/prep.py lille
```

- `arrivees.py` et `iso.py` s'arrêtent au bout d'une minute environ : relancez-les jusqu'à avoir 25 horaires sur 25, puis plus aucun « reste » ni erreur.
- Transitous demande de le prévenir au-delà d'environ 720 requêtes par jour et interdit l'usage commercial de son API. Chaque gare d'arrivée en demande 25.
- Pour n'ajouter qu'une gare d'arrivée : `python scripts/arrivees.py lyon/vaise`, puis les scripts suivants avec `lyon`.
- Pour Lyon Part-Dieu, `trains.py` remplace `arrivees.py` : environ 230 requêtes et une dizaine de minutes.
- `verif_train.py` et `verif_route.py` contrôlent un échantillon des résultats.

### Ajouter une ville ou une gare d'arrivée

Ajoutez une ligne dans `VILLES` (`scripts/lib.py`) et ses départements dans `DEP` (`scripts/communes.py`), puis lancez les commandes ci-dessus.

</details>

## Licences et sources

Le code est sous licence MIT ([LICENSE](LICENSE)). Les données sont sous ODbL, avec les crédits détaillés dans [DONNEES.md](DONNEES.md) : SNCF Open Data, Transitous, IGN, geo.api.gouv.fr et OpenStreetMap.

Projet personnel, sans lien avec la SNCF, les réseaux de transport ou l'IGN.
