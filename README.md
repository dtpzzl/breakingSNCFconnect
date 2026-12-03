# SNCF Connect — maquette concept

Prototype cliquable d'une application SNCF Connect plus simple : moins de scroll, tunnel d'achat en 3 écrans, billet accessible en un clic.

> **Concept non officiel**, sans lien avec SNCF Voyageurs ni SNCF Connect. Les marques citées appartiennent à leurs propriétaires.

![Aperçu des écrans](docs/apercu-ecrans.png)

## Lancer

Sans dépendance ni build : ouvrir `index.html` dans un navigateur (fonctionne aussi en `file://`). Sur ordinateur, l'app s'affiche dans un cadre de téléphone avec un guide de test ; sur mobile, en plein écran.

```
index.html       structure de la page (cadre, guide, conteneurs)
css/style.css    styles — blocs dans l'ordre de la cascade, media query mobile en dernier
js/app.js        données, rendu des écrans, feuilles, billet, actions
favicon.svg      favicon (+ favicon-32.png, apple-touch-icon.png en repli)
docs/            captures d'écran
```

Pour publier dans un sous-dossier (ex. `/newappSNCF/`), copier ces trois éléments tels quels : les chemins sont relatifs.

## Parcours fonctionnels

- **Billet en 1 clic** : le bouton central ouvre le prochain billet (train, voie, voiture, places, QR par voyageur). La couleur suit le statut : prévu, à l'heure, en retard, supprimé (sélecteur « Démo » en bas du billet).
- **Réservation** : départ, arrivée, dates, voyageurs cochés → aller → retour → récapitulatif et paiement. Après le choix de la classe : placement (duo, carré, fenêtre, couloir) et salle (basse, haute). Code promo au paiement (codes de démo : `BIENVENUE`, `NOEL26`).
- **Mes voyages** : à venir / passés, détail d'un trajet, échange et annulation.
- **Voyageurs** : ajout et modification (profil, carte, statut Grand Voyageur, vélo, fauteuil roulant).

Les voyageurs et voyages créés sont gardés dans le `localStorage` du navigateur ; « Mon compte → Réinitialiser la démo » remet l'état initial.

## Données

- Les trains 8531, 8537, 8549 (Paris Montparnasse → Bordeaux), 8534 (Bordeaux → Paris) et 6603, 6607, 6611, 6615 (Paris Gare de Lyon → Lyon Part-Dieu) reprennent des horaires publiés en 2026, relevés pour d'autres dates.
- Les autres trains, les voies, les places, les prix et l'info trafic sont **simulés**. Les QR codes sont fictifs.
- Police : Avenir si elle est installée, sinon Nunito Sans (Google Fonts).
