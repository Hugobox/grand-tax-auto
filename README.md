# Royal City — Montréal en 3D

Un petit jeu de conduite dans le navigateur, sur toute l'île de Montréal reconstruite à partir des **données ouvertes**
de la Ville de Montréal, d'OpenStreetMap et de la STM. On marche, on prend n'importe quelle voiture, on vole en
hélicoptère, on se téléporte avec la carte.

**Jouer :** https://grand-tax-auto.pages.dev

## Commandes

| Clavier / souris | Action |
|---|---|
| W S / ↑ ↓, A D | avancer, reculer, pas de côté |
| souris | regarder (cliquer pour capturer la souris) |
| Maj, Espace | courir, sauter |
| V | prendre la voiture la plus proche (garée, dans la circulation, ou laissée plus tôt) / descendre ; près d'un héliport : l'hélicoptère ; à une entrée de métro (panneau « M ») : le plan du réseau, cliquer sur une station pour y aller ; à la porte avant d'un autobus arrêté : y monter |
| M | carte de l'île : cliquer pour s'y rendre |
| R | retour au départ |
| J, F, N | jour / nuit, lampe torche, vol libre |
| Échap | pause et réglages |

L'argent : on le gagne au **taxi** (des gens hèlent sur le trottoir : s'arrêter à côté, les conduire où ils disent), en **livraison** (s'arrêter dans le cercle rouge d'un restaurant) ou en **quart d'autobus** (**B** à la porte d'un autobus arrêté, puis s'arrêter à chaque arrêt) ; on le dépense au **garage** (cercle orange, 3 $ par % de dégâts ; **T** : remorquage d'une voiture hors d'usage), en passages d'autobus et de métro (3,75 $) et en amendes (photo radar, arrestation).

En voiture : W S gaz / frein, A D volant, Espace frein à main, Maj turbo, C vue, **Q** station de radio suivante
(10 stations ; chaque voiture a la sienne). Autobus : **V** demander l'arrêt (on descend au suivant), **C** vue de dehors / d'une place assise, **Maj** plus vite ; à un arrêt, l'affichage dit quand passe le prochain. Hélicoptère : Espace / C monter / descendre, W S avancer, A D tourner,
Q E glisser, Maj vite.

## Ce qu'il y a dedans

- 684 tuiles de 1 km chargées autour du joueur : sol LiDAR, bâtiments 3D texturés de la Ville (ou contours OSM
  élevés à la hauteur des toits), rues, trottoirs, ponts et leurs piles, voies ferrées, rivières et lacs, arbres,
  terrains de sport ;
- circulation qui respecte feux et arrêts, piétons, autobus STM sur leurs vrais trajets, police (sirènes synthétisées), voitures garées ;
- les murales subventionnées par la Ville, sur leur mur, avec le nom de l'artiste et de l'organisme (50 $ la première fois qu'on en trouve une) ;
- le métro : les 4 lignes et leurs 68 stations, un panneau à chacune des entrées, le trajet (correspondances comprises) jusqu'à la station choisie ;
- collisions, bosses, sauts, radios générées.

Code : JavaScript sans framework, [three.js](https://threejs.org), three-mesh-bvh, meshoptimizer.

## Héberger

Le dossier publié contient le code de ce dépôt **plus** le dossier `world/` (~5,5 Go, les tuiles), qui n'est pas dans
le dépôt (trop gros pour Git). Mise en ligne sur Cloudflare Pages (gratuit : 20 000 fichiers, 25 Mo par fichier) :

```
npx wrangler login
npx wrangler pages deploy . --project-name grand-tax-auto
```

(lancé dans le dossier qui contient `index.html` et `world/`.) Pour essayer en local : n'importe quel serveur
statique, par ex. `npx serve .`.

## Crédits et licences

- Bâtiments 3D LOD2 (2016, 2020), LiDAR aérien 2015, actifs de voirie, cours d'eau : **Ville de Montréal**, données
  ouvertes, [CC-BY 4.0](https://donnees.montreal.ca).
- Rues, voies ferrées, feux, terrains, plans d'eau, lieux : © les contributeurs d'**OpenStreetMap**,
  [ODbL](https://www.openstreetmap.org/copyright).
- Murales : liste et photos du programme « Murales subventionnées » de la **Ville de Montréal** ; chaque œuvre
  appartient à son artiste. Pour retirer une œuvre ou corriger un crédit : voir le contact dans les crédits du jeu
  (ajouter son numéro à `build/murals_exclude.txt` dans le projet source).
- Lignes et stations de métro, trajets et arrêts d'autobus : **STM**, [données ouvertes](https://www.stm.info/fr/a-propos/developpeurs).
- Véhicules, personnages, trains, avions, arbres (`models/polyfork/`) : **[Polyfork](https://polyfork.dev)**,
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), non modifiés (sauf la décapotable « jackpot » : sans son
  nœud). La liste de chaque modèle, avec un lien vers sa page, est dans les crédits du jeu.
- Animations des personnages : Universal Animation Library de **[Quaternius](https://quaternius.com)** (CC0), telles
  que les distribue Polyfork.
- Rendu : **[three.js](https://threejs.org)**, **three-mesh-bvh**, **meshoptimizer** (licence MIT, la notice de chacun
  dans ses fichiers sous `vendor/`).
- Musique des radios : composée et arrangée pour le jeu, jouée avec la banque de sons
  [FluidR3 GM](https://github.com/pianobooster/fluid-soundfont) (Frank Wen, licence MIT) et FluidSynth.
- Lettrage graffiti : **Sedgwick Ave Display**, The Sedgwick Ave Project Authors, SIL Open Font License 1.1
  (`fonts/OFL-sedgwick-ave-display.txt`).

Le reste (le code, l'histoire, les textes, les images, la musique) : © 2026 Hugobox, tous droits réservés. Voir
[LICENSE](LICENSE).

Projet personnel non commercial, sans lien avec la Ville de Montréal, la STM ou OpenStreetMap. Les données datent
de 2015 à 2020 et peuvent être inexactes.
