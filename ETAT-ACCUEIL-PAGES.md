# État : accueil en pages plein écran (LONDRES-001, front-html-css)

Aucune commande lancée : rien compilé, rien rendu, rien vu à l'écran. Code relu à la main.

## Fait (écrit, non exécuté)
- `src/composants/accueil/Chapitres.tsx` : un chapitre = une page `min-block-size: 100svh`. Gabarit déduit des données : chapitre avec photo = « photo » (chapitre 01, Tower Bridge à l'aube) ; sans photo = « nuit » (chapitre 02, le bus n'est pas utilisé). Le titre est le lien (`.lien-trace`), plus de « Lire le chapitre », plus de flèche. Le `h2` « Au sommaire de ce numéro » est masqué visuellement (ancre `#sommaire` conservée).
- Chapitre 01 : photo plein cadre, plaque papier décalée (aplat + cadre fin décalé qui déborde sur la photo, sans ombre), numéro en vertical (lu de bas en haut) dans la plaque, crédit dans un bandeau nuit.
- Chapitre 02 : fond nuit, numéro géant en brume, filet de ligne de transport en SVG maison (trait or, voie de garage, arrêts creux, terminus ; aucun rond de métro, aucune couleur de réseau), titre display, chapô à droite.
- `Interlude.tsx` + `accueil.css` : photo plein écran, légende et crédit dans un bloc nuit collé au coin bas-droit (bandeau pleine largeur sur mobile).
- `IndexRubrique.tsx` : table des matières (numéro, titre-lien, pointillés, nature « Page » ou « Section » déduite de la route). Pas de pagination inventée.
- `AParaitre` (CSS seul) : dernière page typographique, liste en lignes italiques filetées.
- Alternance : nuit (couverture), papier (ouverture), photo, nuit, photo, papier (sommaire), nuit (checklist inchangée), papier.
- `scroll-snap-type: y proximity` sur `html` de l'accueil seulement, `scroll-padding-top: 0`, coupé sous `prefers-reduced-motion`. Apparitions : `.apparition` / `.apparition-image` existantes (2 grands visuels : photo du chapitre 01 et interlude). Tracé du filet SVG : animation liée au défilement, seulement en mouvement normal.
- `cartes.css` : toutes les règles `.carte*` supprimées ; `.index`, `.dans-ce-chapitre`, `.suite` conservés (utilisés par `Rubrique.tsx`).
- `contenu/pages/accueil.json` : inchangé.

## Contraste (calcul, valeurs de DESIGN-JETONS.md rejouées par couple)
encre/papier 15,8 ; encre-douce/papier 6,9 ; papier/nuit 16,3 ; brume/nuit 10,3 ; or/nuit 7,7 ; rouge/papier 5,9. Tout texte repose sur un aplat (plaque, bloc nuit, fond de page), jamais sur la photo.

## Non vérifié
- Rendu réel, 1440 et 390 px, y compris débordement de la plaque, hauteur de la page 02, recadrage `object-position` des deux photos, lecture du numéro vertical.
- Compilation / typage TypeScript, console.
- Mesure de contraste par outil (calcul manuel seulement), taille réelle des textes à 390 px.
- Comportement du snap de proximité (sensation), de l'animation du filet, du soulignement au toucher.
- Clavier : anneau de focus (plaque, bloc de texte, ligne du sommaire).

## Points ouverts
- Les `.carte*` de `animations.css` (design-ui) et `.index-entree` restent ciblés mais ne s'appliquent plus à l'accueil : à nettoyer par design-ui.
- Un troisième chapitre avec photo reprendrait la composition du 01 (à varier alors, par exemple en miroir).
- « Pages » du sommaire : remplacé par « Page » / « Section » faute de pagination ; à confirmer par Jonathan.
- Les deux photos de Tower Bridge se suivent à deux écrans d'écart (chapitre 01 aube, interlude crépuscule) : choix du brief, à voir à l'écran.
