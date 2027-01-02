# Sources et licence des données

Les fichiers du dossier `docs/villes/` sont mis à disposition sous [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/), car ils dérivent de bases sous cette licence.

Vous pouvez les réutiliser, à condition de citer les sources et de partager vos versions modifiées sous la même licence. Les conditions propres à chaque source, dans le tableau ci-dessous, s'appliquent aussi. Exemple de mention :

> Pied-à-TER par SooMzt, d'après SNCF Open Data, Transdev Rail Sud Intermétropole, Île-de-France Mobilités, TCL (SYTRAL Mobilités), IGN, geo.api.gouv.fr, Demandes de valeurs foncières (data.gouv.fr, DGFiP), Insee, OpenSkiMap et © les contributeurs OpenStreetMap. Données sous licence ODbL.

| Donnée | Source | Conditions |
|---|---|---|
| Gares, tracé des voies | [SNCF Open Data](https://data.sncf.com/) | ODbL |
| Horaires des trains régionaux | [SNCF, réseau TGV, Intercités et TER](https://transport.data.gouv.fr/datasets/horaires-sncf), fichier GTFS du 31 décembre 2026 | ODbL |
| Horaires des trains Marseille, Toulon, Nice | [Transdev Rail Sud Intermétropole](https://transport.data.gouv.fr/datasets/zou), fichier GTFS du 30 décembre 2026 | [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/) |
| Horaires et correspondances des Transilien, RER, métros et trams de Paris | [Réseaux urbains et interurbains d'Île-de-France Mobilités](https://transport.data.gouv.fr/datasets/reseau-urbain-et-interurbain-dile-de-france-mobilites), fichier GTFS du 2 janvier 2027 | [Licence Mobilités](https://data.grandlyon.com/portail/fr/assets/licences/Licence_mobilit%C3%A9s_V_02_2021.pdf) |
| Horaires des métros, trams et funiculaires de Lyon | [Réseau urbain TCL](https://transport.data.gouv.fr/datasets/horaires-theoriques-du-reseau-transports-en-commun-lyonnais), SYTRAL Mobilités, fichier GTFS du 2 janvier 2027 | [Licence Mobilités](https://data.grandlyon.com/portail/fr/assets/licences/Licence_mobilit%C3%A9s_V_02_2021.pdf) |
| Zones et temps de route | [IGN Géoplateforme](https://geoservices.ign.fr/) | [Conditions de la Géoplateforme](https://cartes.gouv.fr/cgu/) |
| Communes, contours, population | [geo.api.gouv.fr](https://geo.api.gouv.fr/) | Voir le site |
| Prix au m² et nombre de ventes | [Statistiques DVF](https://www.data.gouv.fr/datasets/statistiques-dvf) (data.gouv.fr), d'après les demandes de valeurs foncières de la DGFiP, mises à jour le 21 octobre 2026 | [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/) |
| Écoles, commerces, santé | Source : Insee, [Base permanente des équipements](https://www.insee.fr/fr/metadonnees/source/serie/s1161), situation au 1er janvier 2025, mise à jour le 12 novembre 2026 | [Licence Ouverte 2.0](https://www.insee.fr/fr/information/2008466) |
| Prix, surface et terrain habituels, par nombre de pièces | [Demandes de valeurs foncières géolocalisées](https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees) (data.gouv.fr, d'après la DGFiP), ventes de 2021 à 2025. Seuls des résumés d'au moins 5 ventes sont publiés | [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/) |
| Forêts publiques, plans d'eau, sentiers balisés | IGN, [BD TOPO](https://geoservices.ign.fr/bdtopo) | [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/) |
| Part boisée des communes | IGN, Observatoire des forêts françaises, via la Géoplateforme | [Conditions de la Géoplateforme](https://cartes.gouv.fr/cgu/) |
| Mer | Corine Land Cover 2018, via la Géoplateforme | [Conditions de la Géoplateforme](https://cartes.gouv.fr/cgu/) |
| Itinéraires de randonnée | © [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright), via [magOSM](https://magosm.magellium.com/) | ODbL |
| Stations de ski | [OpenSkiMap](https://openskimap.org/), d'après © les contributeurs OpenStreetMap | ODbL |
| Trafic des aéroports | DGAC, bulletin statistique du trafic aérien commercial, année 2025 | Citer la source |

## Horaires sous Licence Mobilités

Ce projet contient des informations des [Réseaux urbains et interurbains d'Île-de-France Mobilités](https://transport.data.gouv.fr/datasets/reseau-urbain-et-interurbain-dile-de-france-mobilites) et du [Réseau urbain TCL](https://transport.data.gouv.fr/datasets/horaires-theoriques-du-reseau-transports-en-commun-lyonnais), mises à disposition aux conditions de la [Licence Mobilités](https://data.grandlyon.com/portail/fr/assets/licences/Licence_mobilit%C3%A9s_V_02_2021.pdf).

Cette licence autorise l'usage commercial (article 3.1). Si vous réutilisez les temps de Paris ou de Lyon :

- gardez la mention ci-dessus (article 5.4) ;
- restez compatible avec la politique locale de transport (article 5.2) ;
- ne trompez pas sur le contenu ni sur la date des horaires, et tenez-les à jour autant que possible (article 5.7).

La méthode qui transforme les horaires en temps de trajet est publiée dans [`scripts/horaires.py`](scripts/horaires.py).

Données extraites entre le 31 décembre 2026 et le 2 janvier 2027.
