# Panneau de réglage de la liane

Boutons pour placer la liane au début, à la moitié, au complet ou en fleurs, et curseurs pour la pousse, les fleurs et la brise.

## Le rebrancher

Dans `index.html` :

1. dans le `<head>`, après `styles.css` :

   ```html
   <link rel="stylesheet" href="_stash/panneau-liane/panneau.css">
   ```

2. entre `vine.jsx` et `app.jsx` :

   ```html
   <script type="text/babel" src="_stash/panneau-liane/panneau.jsx"></script>
   ```

`vine.jsx` détecte le panneau tout seul. Retirer ces deux lignes suffit à le faire disparaître.

## Fixer de nouveaux réglages

Dans le panneau, 100 % correspond aux valeurs du site au moment de l'archivage.

- Pousse : `VINE_DURATION` dans `vine.jsx` (secondes), et la durée `--t` dans `styles.css` pour l'ouverture des feuilles.
- Fleurs : `FLOWER_COUNT` et la taille `s` des grappes dans `vine.jsx`.
- Brise : animations `vine-sway`, `vine-flutter` et `vine-gust` dans `styles.css`, et durées des brins et des feuilles dans `vine.jsx`.

GitHub Pages peut ne pas servir les dossiers qui commencent par `_` : utiliser le panneau en local, ou copier ses fichiers à la racine.
