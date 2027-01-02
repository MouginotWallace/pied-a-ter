# <picture><source media="(prefers-color-scheme: dark)" srcset="docs/logo-fond-sombre.svg"><img src="docs/logo.svg" alt="Pied-à-TER" width="368"></picture>

**Trouver où habiter près d'une gare quand on travaille dans une grande ville.**

### [Ouvrir la carte](https://soomzt.github.io/pied-a-ter/)

[![Carte des communes autour d'une métropole, colorées selon le temps de trajet](docs/apercu.jpg)](https://soomzt.github.io/pied-a-ter/)

## Pourquoi ce projet

Au départ, il y a une recherche de maison : s'installer autour de Lyon tout en travaillant à Part-Dieu. Le TER convient très bien pour ce trajet, et le métro permet de rejoindre Part-Dieu depuis les autres gares de Lyon.

Les sites d'annonces demandent dans quelles villes chercher. Or c'est justement la question : quelles communes sont assez proches d'une gare pour que le trajet reste raisonnable ?

Pied-à-TER y répond en trois étapes :

1. prendre les gares situées à 60 minutes ou moins du centre ;
2. tracer autour de chacune la zone à 20 minutes de voiture ou moins ;
3. en tirer la liste des communes où chercher.

La question se pose partout de la même façon : la carte couvre maintenant les 22 métropoles françaises.

Le trajet ne dit pas tout. Chaque commune a donc aussi ses prix, ses écoles et ses commerces, sa distance à la forêt, aux lacs et aux sentiers, et son temps de route jusqu'à l'aéroport et aux pistes de ski.

## Les villes

| Ville | Gare d'arrivée | Gares | Communes | Tableau |
|---|---|---:|---:|---|
| [Lyon](https://soomzt.github.io/pied-a-ter/#lyon) | Part-Dieu | 91 | 652 | [CSV](docs/villes/lyon/communes.csv) |
| [Lyon](https://soomzt.github.io/pied-a-ter/#lyon-perrache) | Perrache | 93 | 615 | [CSV](docs/villes/lyon/communes-perrache.csv) |
| [Lyon](https://soomzt.github.io/pied-a-ter/#lyon-jean-mace) | Jean Macé | 86 | 598 | [CSV](docs/villes/lyon/communes-jean-mace.csv) |
| [Paris](https://soomzt.github.io/pied-a-ter/#paris) | Châtelet - Les Halles | 366 | 1400 | [CSV](docs/villes/paris/communes.csv) |
| [Marseille](https://soomzt.github.io/pied-a-ter/#marseille) | Marseille Saint-Charles | 31 | 88 | [CSV](docs/villes/marseille/communes.csv) |
| [Toulouse](https://soomzt.github.io/pied-a-ter/#toulouse) | Toulouse Matabiau | 53 | 660 | [CSV](docs/villes/toulouse/communes.csv) |
| [Lille](https://soomzt.github.io/pied-a-ter/#lille) | Lille Flandres | 86 | 753 | [CSV](docs/villes/lille/communes.csv) |
| [Bordeaux](https://soomzt.github.io/pied-a-ter/#bordeaux) | Bordeaux Saint-Jean | 65 | 561 | [CSV](docs/villes/bordeaux/communes.csv) |
| [Bordeaux](https://soomzt.github.io/pied-a-ter/#bordeaux-pessac) | Pessac | 44 | 275 | [CSV](docs/villes/bordeaux/communes-pessac.csv) |
| [Nantes](https://soomzt.github.io/pied-a-ter/#nantes) | Nantes | 53 | 234 | [CSV](docs/villes/nantes/communes.csv) |
| [Strasbourg](https://soomzt.github.io/pied-a-ter/#strasbourg) | Strasbourg | 95 | 645 | [CSV](docs/villes/strasbourg/communes.csv) |
| [Nice](https://soomzt.github.io/pied-a-ter/#nice) | Nice-Ville | 31 | 41 | [CSV](docs/villes/nice/communes.csv) |
| [Nice](https://soomzt.github.io/pied-a-ter/#nice-riquier) | Nice Riquier | 27 | 37 | [CSV](docs/villes/nice/communes-riquier.csv) |
| [Nice](https://soomzt.github.io/pied-a-ter/#nice-saint-augustin) | Nice Saint-Augustin | 33 | 44 | [CSV](docs/villes/nice/communes-saint-augustin.csv) |
| [Rennes](https://soomzt.github.io/pied-a-ter/#rennes) | Rennes | 50 | 384 | [CSV](docs/villes/rennes/communes.csv) |
| [Montpellier](https://soomzt.github.io/pied-a-ter/#montpellier) | Montpellier Saint-Roch | 22 | 181 | [CSV](docs/villes/montpellier/communes.csv) |
| [Grenoble](https://soomzt.github.io/pied-a-ter/#grenoble) | Grenoble | 34 | 371 | [CSV](docs/villes/grenoble/communes.csv) |
| [Grenoble](https://soomzt.github.io/pied-a-ter/#grenoble-gieres) | Grenoble Universités - Gières | 28 | 308 | [CSV](docs/villes/grenoble/communes-gieres.csv) |
| [Grenoble](https://soomzt.github.io/pied-a-ter/#grenoble-echirolles) | Échirolles | 27 | 313 | [CSV](docs/villes/grenoble/communes-echirolles.csv) |
| [Brest](https://soomzt.github.io/pied-a-ter/#brest) | Brest | 11 | 110 | [CSV](docs/villes/brest/communes.csv) |
| [Clermont-Ferrand](https://soomzt.github.io/pied-a-ter/#clermont) | Clermont-Ferrand | 30 | 353 | [CSV](docs/villes/clermont/communes.csv) |
| [Dijon](https://soomzt.github.io/pied-a-ter/#dijon) | Dijon | 41 | 621 | [CSV](docs/villes/dijon/communes.csv) |
| [Metz](https://soomzt.github.io/pied-a-ter/#metz) | Metz | 52 | 698 | [CSV](docs/villes/metz/communes.csv) |
| [Nancy](https://soomzt.github.io/pied-a-ter/#nancy) | Nancy | 56 | 780 | [CSV](docs/villes/nancy/communes.csv) |
| [Orléans](https://soomzt.github.io/pied-a-ter/#orleans) | Orléans | 27 | 253 | [CSV](docs/villes/orleans/communes.csv) |
| [Rouen](https://soomzt.github.io/pied-a-ter/#rouen) | Rouen Rive Droite | 36 | 713 | [CSV](docs/villes/rouen/communes.csv) |
| [Saint-Étienne](https://soomzt.github.io/pied-a-ter/#saintetienne) | Saint-Étienne Châteaucreux | 33 | 284 | [CSV](docs/villes/saintetienne/communes.csv) |
| [Toulon](https://soomzt.github.io/pied-a-ter/#toulon) | Toulon | 20 | 53 | [CSV](docs/villes/toulon/communes.csv) |
| [Tours](https://soomzt.github.io/pied-a-ter/#tours) | Tours | 36 | 397 | [CSV](docs/villes/tours/communes.csv) |

Neuf autres gares d'arrivée sont prévues dans `scripts/lib.py` : La Défense, Gare de Lyon, Gare du Nord, Montparnasse, Saint-Lazare, Lyon Vaise, Marseille Blancarde, Saint-Cyprien Arènes à Toulouse et Pontchaillou à Rennes. Le métro ou le RER y compte beaucoup : elles apparaîtront quand leurs horaires complets seront calculés.

Les tableaux utilisent le point-virgule comme séparateur. Une commune entre deux métropoles peut figurer dans les deux listes. À Paris, les gares de Transilien et de RER sont comptées, y compris celles de la RATP.

## Comment s'en servir

1. Choisissez en haut votre métropole, votre gare d'arrivée et votre temps total maximum.
2. Réglez les filtres :

| Groupe | Ce que vous pouvez demander |
|---|---|
| **Le bien et le budget** | Maison ou appartement, nombre de pièces, budget minimum et maximum, prix au m², surface habitable, terrain. Un calcul de prêt donne un budget à partir des revenus et de l'apport |
| **Nature** | Forêt publique à moins de 1, 2, 5 ou 10 km, part boisée de la commune, lac ou étang, kilomètres de sentiers balisés, mer |
| **Aéroport et ski** | Temps de route maximum jusqu'à un aéroport, ou à un grand aéroport, et jusqu'à une station de ski |
| **La commune** | Nombre d'habitants, département, écoles, commerces et santé |
| **Gare et trains** | Temps de voiture, gare de départ, trains directs, nombre de départs le matin |

3. Triez la liste, ou changez les couleurs de la carte : temps, prix, aéroport ou ski.
4. Touchez une commune pour ouvrir sa fiche : trajet, prix réels par nombre de pièces, nature, aéroport, ski, écoles et commerces.
5. Gardez les communes qui vous plaisent avec le signet. « Ma sélection » les compare dans un tableau, à imprimer en dossier, à télécharger ou à envoyer par un lien.

L'adresse de la page suit vos réglages : copiez-la pour retrouver une recherche ou pour la partager. La sélection reste dans votre navigateur, et vos revenus ne sont ni enregistrés ni envoyés.

Sur ordinateur, les filtres, la liste et la carte sont côte à côte. Sur tablette, les filtres s'ouvrent dans un volet. Sur téléphone, des onglets en bas de l'écran passent de la liste à la carte et à la sélection.

## Accessibilité

La page a été conçue en suivant le [RGAA 4.1](https://accessibilite.numerique.gouv.fr/) : utilisation complète au clavier, liens d'évitement, contrastes, listes et formulaires balisés, messages pour les lecteurs d'écran, affichage sans défilement horizontal à 320 pixels de large, texte agrandi à 200 %. Les animations s'arrêtent seules en moins de 5 secondes, et aucune ne joue si l'appareil demande moins de mouvement.

Elle n'a pas été auditée : aucun taux de conformité n'est annoncé. La carte n'est pas lisible par un lecteur d'écran ; la liste et les fiches des communes donnent les mêmes temps et les mêmes gares.

## Couleurs et polices

Le temps se lit du vert au rouge : vert jusqu'à 30 min, jaune jusqu'à 45, orange jusqu'à 60, rouge au-delà. Les couleurs portent sur le total voiture et train. Leurs teintes ont été choisies pour rester distinctes en cas de daltonisme, et le nombre de minutes est toujours écrit dans la liste et les fiches.

Les polices [Outfit](https://github.com/Outfitio/Outfit-Fonts) et [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk) sont servies par le site, sans appel à Google. Leur licence, l'OFL, est dans [`docs/polices`](docs/polices).

## Ce que les temps comptent, ou pas

| | Méthode |
|---|---|
| **Voiture** | De la mairie à la gare, par paliers de 5 minutes, sans bouchons |
| **Train** | Médiane des trois trajets les plus rapides le matin du mardi 12 janvier 2027, métro et tram compris si besoin, sauf dans les villes calculées avec le seul fichier de la SNCF |
| **Gare conseillée** | Celle qui minimise 1,5 × voiture + train, car la route est moins prévisible |
| **Non compté** | Stationnement, attente sur le quai, marche jusqu'au travail, trajets du soir |
| **Non listé** | La ville-centre (et Villeurbanne à Lyon), où les transports urbains suffisent |
| **Frontières** | Seulement les gares et les communes françaises |

**Précision du train.** Vers Part-Dieu, chaque gare a été calculée une par une. Pour les autres arrivées, le temps est estimé à partir de 25 heures d'arrivée entre 7h30 et 9h30, puis corrigé de 5 minutes, moins pour les trajets très courts. Cette correction a été mesurée sur les 91 gares de Lyon, où l'estimation tombe à 3 minutes près pour 88 d'entre elles. Un contrôle complet sur 49 gares, vers Perrache, Jean Macé et les 11 autres villes, en donne 48 à 5 minutes près ; l'écart le plus fort est de 7 minutes.

**Villes calculées avec le fichier de la SNCF.** Clermont-Ferrand, Dijon, Metz, Nancy, Orléans, Rouen, Saint-Étienne, Toulon, Tours, et les arrivées Pessac, Nice Riquier, Nice Saint-Augustin, Gières et Échirolles. Seuls les trains régionaux y comptent : ni métro, ni tram, ni car, ni TGV, ni Intercités. Sur 528 gares de 11 villes déjà calculées autrement, hors Lyon et Paris, les deux méthodes donnent le même temps à 5 minutes près pour 497. Le plus gros écart atteint 26 minutes, sur un trajet avec correspondance.

**Précision de la voiture.** Sur 108 trajets recalculés avec un autre moteur dans 7 villes, 91 respectent leur palier à 1,5 minute près. Les autres le dépassent de 2 à 4 minutes environ, surtout près de Marseille et de Nice, avec un cas à 9 minutes dans l'arrière-pays niçois. Le même contrôle sur 120 trajets dans les 10 dernières villes ajoutées en donne 106 dans leur palier, et un écart maximal de 5 minutes.

Les horaires ne se mettent pas à jour seuls : vérifiez-les avant de décider.

## Les prix

| | Prix habituel d'un bien | Prix au m² |
|---|---|---|
| **Ce que c'est** | Prix médian des maisons ou des appartements vendus, par nombre de pièces, avec la surface et le terrain | Prix médian au m² |
| **Période** | De 2021 à 2025 | De juillet 2021 à juin 2026 |
| **Source** | [Demandes de valeurs foncières géolocalisées](https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees) : 1,8 million de ventes d'un seul logement | [Statistiques DVF](https://www.data.gouv.fr/datasets/statistiques-dvf) |

- **Le filtre de budget** garde les communes où le prix habituel entre dans votre budget. Ailleurs, des biens moins chers existent aussi, mais ils sont plus rares.
- **Cinq ans de ventes** : le prix d'aujourd'hui peut être différent.
- **Cinq ventes au moins** : en dessous, aucun prix n'est affiché. Dans les petites communes, quelques ventes suffisent à faire bouger le chiffre ; la fiche indique leur nombre. Aucune vente n'est montrée seule.
- **Alsace et Moselle** : ces ventes ne sont pas publiées. Ces critères sont donc désactivés à Strasbourg, et partiels à Metz et à Nancy.
- **Avec un critère de prix**, les communes sans prix connu sont masquées, et la page dit combien.
- **Contrôle** : les prix au m² recalculés à partir des ventes diffèrent de 1,2 % en général des Statistiques DVF pour les maisons, et de 1,9 % pour les appartements.

**Calcul du prêt.** Il retient 35 % des revenus au plus pour l'ensemble des crédits et 8 % de frais de notaire. C'est une estimation : ni une offre, ni un conseil. Le taux est à vérifier auprès d'une banque ou d'un courtier.

## La nature, l'aéroport et le ski

| | Méthode |
|---|---|
| **Forêt** | Distance à vol d'oiseau entre la mairie et la forêt publique la plus proche, à partir de 25 hectares |
| **Part boisée** | Part de la commune couverte de bois, publics ou privés |
| **Lac ou étang** | Distance à vol d'oiseau jusqu'au plan d'eau nommé le plus proche, à partir de 10 hectares |
| **Sentiers** | Kilomètres d'itinéraires de randonnée à 5 km ou moins de la mairie. Un chemin partagé par deux itinéraires compte une fois |
| **Mer** | Distance à vol d'oiseau, jusqu'à 40 km |
| **Aéroport** | Temps de voiture maximum jusqu'à l'aérogare : 34 aéroports français de 90 000 passagers ou plus en 2025, et Genève. « Grand » : un million de passagers ou plus |
| **Ski** | Temps de voiture maximum jusqu'au pied de la remontée la plus basse : 135 stations françaises de 10 km de pistes ou plus |

Les distances sont à 200 mètres près. Les temps de route vont par paliers de 5 ou 10 minutes, jusqu'à 2 heures, sans bouchons ni neige. Certaines rives et certains bois sont privés ou fermés au public. Les stations et les lacs des pays voisins ne sont pas comptés.

**Précision des temps de route.** Sur 45 trajets vers un aéroport ou une station, recalculés avec un autre moteur, 41 respectent leur palier à 1,5 minute près et 44 à 5 minutes près. L'écart le plus fort est de 7 minutes.

## Les écoles, les commerces et la santé

Huit équipements peuvent servir de critère : école, collège, supermarché, épicerie, boulangerie, médecin généraliste, pharmacie et crèche. Les nombres viennent de la Base permanente des équipements de l'Insee.

- **Situation au 1er janvier 2025** : un commerce a pu ouvrir ou fermer depuis.
- **Dans la commune, ou à 3, 5 ou 10 km** : quand un équipement manque, la fiche donne la commune la plus proche qui en a un. La distance est mesurée à vol d'oiseau entre les deux mairies ; par la route, c'est plus long.
- **Présence seulement** : rien n'est dit des places à l'école, des horaires ou des médecins qui prennent de nouveaux patients.
- **Regroupements** : hypermarchés et supermarchés comptent ensemble, comme les épiceries et les supérettes, les écoles maternelles, élémentaires et primaires, et les crèches et micro-crèches.
- **Frontières** : les équipements des pays voisins ne sont pas comptés.

## Une erreur, une idée, une autre ville ?

Ouvrez une [issue](https://github.com/SooMzt/pied-a-ter/issues) en indiquant la ville et la commune ou la gare concernée.

<details>
<summary><b>Pour les développeurs : lancer la carte et recalculer les données</b></summary>

### Voir la carte en local

```
python -m http.server 8000 --directory docs
```

Puis ouvrir http://localhost:8000. Chaque ville a son adresse, par exemple http://localhost:8000/#lille, et chaque gare d'arrivée aussi : http://localhost:8000/#lyon-perrache.

La page n'a ni compilation ni dépendance à installer : `docs/index.html`, `docs/style.css` et les modules de `docs/js`.

| Module | Rôle |
|---|---|
| `app.js` | Démarrage, liste, vues, adresse de la page |
| `etat.js` | Réglages et lecture des données d'une commune |
| `criteres.js` | La table des filtres : une ligne par critère |
| `panneau.js` | Panneau des filtres et curseurs |
| `carte.js` | Carte Leaflet |
| `fiche.js` | Bulles, aperçu et fiche d'une commune |
| `selection.js` | Sélection, comparateur, dossier et export |
| `pret.js` | Calcul du prêt |
| `outils.js` | Petites fonctions communes |

Pour ajouter un filtre, ajoutez une ligne dans `CRIT` (`criteres.js`), sa valeur par défaut dans `DEFAUTS` (`etat.js`) et son champ `data-k` dans `index.html`. Après avoir modifié la page, changez le numéro `?v=` partout, et après avoir changé une couleur, lancez `python scripts/verif_contrastes.py`.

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
- Transitous demande de rester sous 720 requêtes environ **par 24 heures glissantes** et interdit l'usage commercial de son API. Chaque gare d'arrivée en demande 25. En cas de refus (erreur 429), arrêtez-vous et attendez le lendemain.
- Pour n'ajouter qu'une gare d'arrivée : `python scripts/arrivees.py lyon/vaise`, puis les scripts suivants avec `lyon`.
- Quand le métro et le tram ne comptent pas, préférez `horaires_sncf.py`, qui calcule tout sur place. Téléchargez [le fichier d'horaires de la SNCF](https://eu.ftp.opendatasoft.com/sncf/plandata/Export_OpenData_SNCF_GTFS_NewTripId.zip) dans `data/gtfs/sncf.zip`, ajoutez la gare d'arrivée à `SNCF` dans `scripts/lib.py`, puis lancez-le à la place de `arrivees.py`.
- Pour Lyon Part-Dieu, `trains.py` remplace `arrivees.py` : environ 230 requêtes et une dizaine de minutes.
- `prix.py` récupère en une minute les prix de toutes les communes. Lancez-le avant `prep.py`, sinon la ville n'aura pas de prix.
- `equipements.py` compte les écoles et les commerces. Téléchargez [le fichier de l'Insee](https://api.insee.fr/melodi/file/DS_BPE/DS_BPE_2025_CSV_FR) (11 Mo) dans `data/insee/bpe.zip`, puis lancez-le après `croise.py` et avant `prep.py`.
- `ventes.py` calcule les prix par nombre de pièces. Téléchargez les ventes de chaque année, de 2021 à 2025 (538 Mo, par exemple [2025](https://files.data.gouv.fr/geo-dvf/latest/csv/2025/full.csv.gz)), dans `data/dvf/<année>.csv.gz`.
- `nature.py` relève les forêts, les lacs et les sentiers de toute la France, puis mesure les distances : environ 10 minutes la première fois.
- `acces.py` mesure les temps de route vers les aéroports et le ski. Téléchargez [les stations d'OpenSkiMap](https://tiles.openskimap.org/csv/ski_areas.csv) (13 Mo) dans `data/ski/ski_areas.csv`. L'IGN accepte une demande par seconde : comptez 35 minutes, et relancez le script s'il s'arrête, il reprend où il en était.
- `prep.py` appelle `traces.py`, qui dessine la carte : contours des communes et voies utiles, sans les lignes à grande vitesse. Il se lance aussi seul.
- `verif_train.py` et `verif_route.py` contrôlent un échantillon des résultats ; `verif_route.py acces` fait de même pour les aéroports et le ski.

### Ajouter une ville ou une gare d'arrivée

Ajoutez une ligne dans `VILLES` (`scripts/lib.py`) et ses départements dans `DEP` (`scripts/communes.py`), puis lancez les commandes ci-dessus.

</details>

## Auteur

Pied-à-TER est un projet imaginé et publié par [SooMzt](https://github.com/SooMzt).

## Droits d'utilisation

Tout est ouvert : vous pouvez utiliser, copier, modifier et republier ce projet gratuitement, aux conditions ci-dessous.

| Élément | Licence | Ce qu'elle demande |
|---|---|---|
| Code, textes, logo et illustrations | [MIT](LICENSE) | Garder la mention de l'auteur et le texte de la licence |
| Données et tableaux de `docs/villes` | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) | Citer les sources et partager les données modifiées sous la même licence |
| Polices Outfit et Hanken Grotesk | [OFL 1.1](docs/polices) | Garder leur licence et ne pas les vendre seules |

Pour citer les données, vous pouvez recopier cette ligne :

> Pied-à-TER par SooMzt, d'après SNCF Open Data, Transitous, IGN, geo.api.gouv.fr, Demandes de valeurs foncières (data.gouv.fr, DGFiP), Insee, OpenSkiMap et © les contributeurs OpenStreetMap. Données sous licence ODbL.

Si vous relancez les scripts, les services interrogés ont leurs propres règles. Transitous, par exemple, interdit l'usage commercial de son API.

Le projet est fourni tel quel, sans garantie. Vérifiez les horaires et les temps de trajet avant de décider.

## Sources et remerciements

- [SNCF Open Data](https://data.sncf.com/) pour les gares, les voies et les horaires ;
- [Transitous](https://transitous.org/), service tenu par des bénévoles, et les réseaux de transport [dont il réunit les horaires](https://transitous.org/sources/) ;
- [IGN Géoplateforme](https://geoservices.ign.fr/) pour les zones et les temps de route, les forêts, les plans d'eau et les sentiers ;
- [geo.api.gouv.fr](https://geo.api.gouv.fr/) pour les communes ;
- [Statistiques DVF](https://www.data.gouv.fr/datasets/statistiques-dvf) et [ventes géolocalisées](https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees), de data.gouv.fr et de la DGFiP, pour les prix ;
- [Insee](https://www.insee.fr/fr/metadonnees/source/serie/s1161) pour les écoles, les commerces et la santé ;
- [OpenSkiMap](https://openskimap.org/) pour les stations de ski, et [magOSM](https://magosm.magellium.com/) pour les itinéraires de randonnée d'OpenStreetMap ;
- la [DGAC](https://www.ecologie.gouv.fr/politiques-publiques/statistiques-du-trafic-aerien) pour le trafic des aéroports ;
- les [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright) ;
- [Leaflet](https://leafletjs.com/) pour l'affichage de la carte.

Le détail, donnée par donnée, est dans [DONNEES.md](DONNEES.md).

Projet personnel, sans lien avec la SNCF, les réseaux de transport ou l'IGN.
