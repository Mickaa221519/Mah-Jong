# Mah-jong solitaire

Retire les tuiles identiques deux par deux jusqu'à vider le plateau. En français, sans pub, sans compte, jouable hors connexion.

- **Vingt-sept plateaux**, de 48 à 144 tuiles. Facile : Pagode, Cœur, Lune, Croix, Vase, Sapin, Chat, Jonque, Champignon. Moyen : Jardin, Torii, Lanterne, Poisson, Dragon, Pyramide, Étoile, Spirale, Diamant, Couronne, Sablier, Montagne. Difficile : Papillon, Forteresse, Temple, Arène, Palais, Tortue.
- Rejouer un plateau donne toujours d'autres tuiles que la fois d'avant.
- **Toujours une solution au départ**, et après chaque mélange.
- **Indice** (+15 s), **Annuler** (gratuit), **Mélanger** (+30 s).
- **Pause** : chrono arrêté et tuiles retournées ; automatique quand on quitte l'appli.
- Chrono, record par plateau, partie reprise là où tu l'as laissée. Tout reste sur l'appareil.

## Jouer et partager

https://mickaa221519.github.io/Mah-Jong/ : le bouton **Partager le jeu** envoie ce lien. Après une première ouverture avec connexion, le jeu marche sans.

## Installer sur le téléphone

**iPhone** : ouvre l'adresse du jeu dans Safari → **Partager** → **Sur l'écran d'accueil**.
**Android** : dans Chrome → menu **⋮** → **Installer l'application**.

## Pour les curieux

- Site statique : HTML, CSS, JavaScript (modules), service worker. Aucune dépendance.
- `js/engine.js` : règles et donnes ; `js/layouts.js` : plateaux ; `js/faces.js` : dessin des tuiles ; `js/app.js` : interface.
- Donne soluble : le plateau est démonté au hasard, deux tuiles libres à la fois, et chaque paire est posée dans cet ordre.
- Niveaux mesurés par simulation : `node tools/difficulty.mjs`.
- Tests : `npm test` (règles) ; `node tests/e2e.cjs` (parcours complet, Playwright requis).
- À chaque publication, augmenter `CACHE` dans `sw.js` : le bandeau « Nouvelle version disponible » s'affiche alors chez les joueurs. Sans ça, ils gardent l'ancienne version.
- Icônes et décor : `python3 tools/build_icons.py`, d'après `tools/icon-source.png`.
- Polices sous licence SIL OFL 1.1 : Zen Maru Gothic et LXGW WenKai TC (caractères des tuiles), licences dans `fonts/`.
