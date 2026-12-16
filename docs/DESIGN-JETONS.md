# Jetons de design : guide développeur

Propriétaire : design-ui. Fichiers : `src/styles/tokens.css`, `src/styles/animations.css`, `public/favicon.svg`. Source : DA v2 + DIRECTION-V3, lot A (`dossier-source\design\londres\`). Aucune valeur en dur hors jetons ; pas d'`!important` hors bloc `prefers-reduced-motion`.

Mise à jour LONDRES-001 lot A : voir la section « Contrat de balisage V3 » ci-dessous (à relire par front-html-css en fin de travail), puis le détail des jetons.

## Contrat de balisage V3 (liste exacte)

Règle générale : le contenu est lisible sans CSS ni JavaScript. Aucune de ces classes ne masque quoi que ce soit par défaut. Le script pose `html.js` (déjà fait dans `principal.ts`).

### A. À poser dans le HTML
| Où | Balisage exact | Effet (animations.css) |
|---|---|---|
| Titre de couverture | `<h1 data-mots><span class="mot">Londres,</span> <span class="mot">le</span> <span class="mot">guide</span></h1>` : un `span.mot` par mot, **une espace réelle entre deux `.mot`**, pas de style en ligne, pas d'`aria-hidden`, pas de `aria-label` | Les mots montent et se révèlent un par un (translation + masque `clip-path`, jamais d'opacité). Départ décalé seulement sous `html.js [data-mots]:not(.est-compose)` ; le script `initMots` ajoute `.est-compose` |
| Conteneur de couverture | `.entree` (enfants directs : surtitre, h1, chapô, actions, etc.) | Les enfants **autres que le h1** montent de 14 px après le titre ; le h1 est exclu (ses mots s'animent eux-mêmes) |
| Image de couverture | `.couverture-image` sur l'élément image (ou `picture`) dont le parent a `overflow: hidden` | Zoom 1,06 vers 1 au chargement ; parallaxe 6 % sur bureau |
| Blocs de texte et cartes d'une page | `.apparition` | Glissement de 16 px au défilement (`animation-timeline: view()` ; repli : le script ajoute `.est-visible`, sous `html.js`) |
| Grands visuels | `.apparition-image` (2 par page au plus, jamais l'image LCP) | Révélation par `clip-path` sur bureau (`min-width: 45rem`) ; repli : zoom 1,03 vers 1 via `.est-visible` |
| En-tête | `.entete` (un seul par page, même élément partout) | Porte `view-transition-name: entete` : reste en place pendant les transitions de page |
| En-tête, état | attribut `data-etat="haut"` puis `data-etat="defile"` posé par le script (déjà fait dans `defilement.ts`) | `.entete[data-etat="defile"]` : fond nuit et filet bas (couleur seule, 260 ms) |
| Ligne de lecture | `<span class="ligne-lecture" aria-hidden="true"></span>` **dans** `.entete` (dernier enfant) | Filet or de 1,5 px en bas de l'en-tête, rempli par le défilement ; absent si `animation-timeline` non pris en charge ou mouvement réduit |
| Bouton plein, balayage (optionnel) | `class="bouton balayage"` avec `data-variante="plein"` | Le fond `--action-survol` balaie de gauche à droite (260 ms) au survol ; sans `balayage`, le bouton garde le survol de `boutons.css` |
| Retour en haut | `.retour-haut` + attribut `hidden` retiré par le script (déjà le cas) | Entrée par une translation de 8 px quand `hidden` disparaît ; flèche `.icone` qui monte de 2 px au survol |
| Lettrine | `class="lettrine"` sur le premier `<p>` d'un texte (une par page) | `initial-letter: 3` ; repli en `float` ; romaine, encre, sans espace parasite |
| Colonne de lecture | `class="lecture"` sur le conteneur de paragraphes | Justification, césure et chiffres à l'ancienne, **à partir de 45 rem seulement** |
| Titre display | `class="titre-display"` sur le h1 de couverture | Taille `--t-display`, interligne et chasse serrés, graisse `--fw-display`, axe optique maximal |
| Étiquette | `class="etiquette"` (sans, majuscules à chasse mesurée) ; `etiquette-pc` en variante petites capitales | Jeton `--t-surtitre`, graisse 600, une par bloc |
| Tableaux, dates, tampons | `class="chiffres-tableau"` sur `table`, `time`, `.tampon` ; sinon `th`, `td`, `nav`, `button` ont déjà les chiffres alignés | Chiffres alignés tabulaires |
| Légende de photo | `class="legende-typo"` sur `figcaption` (italique, axe optique bas) | `--t-legende`, `--opsz-legende` |

### B. Classes existantes déjà ciblées par animations.css (rien à changer si déjà posées)
`.carte`, `.carte-image` (contient `img`), `.carte-lien`, `.index-entree`, `.index-num`, `.index-lien`, `.index-fleche` (contient `.icone`), `.bouton` (+ `data-variante`), `.lien-fleche`, `.retour-haut`, `.souligne-anime` (optionnel, soulignement qui se trace ; `--souligne` pilote la couleur), `.carte-fleche` et `.bouton-fleche` (optionnels : flèche qui avance).
Les liens de texte courant (`main p a`, `main li a`, `main dd a`, `figcaption a`, sans classe) reçoivent d'office le soulignement qui épaissit ; `.lien-lecture` force le même effet ailleurs.

### C. À faire côté front-html-css (hors périmètre design-ui, signalé)
1. **Accueil** : l'en-tête est aujourd'hui `position: absolute` sur `body[data-gabarit="accueil"]` (`entete.css`). Pour qu'il reste collant et qu'il porte le nom de transition de vue, il doit être `position: sticky` ou `fixed` sur toutes les pages. Les couleurs « haut » (transparent) / « défilé » (nuit) sont fournies : `animations.css` ne pose que `.entete[data-etat="defile"]`.
2. **Halo de focus** : `animations.css` ajoute derrière le contour existant (`base.css`) un halo net de 2 px, de couleur opposée à `--focus` (calculée par couleur relative `oklch(from var(--focus) calc(1 - l) 0 0)` : rien à poser sur les surfaces sombres). `--focus-halo` n'est que le repli. Exclus : `.carte-lien`, `.index-lien`, `.saut`, `input` (leur contour est porté ailleurs). Ne pas ajouter d'autre `box-shadow` sur `:focus-visible`.
2 bis. **Menu mobile** : le nom de transition de vue est retiré de `.entete` tant qu'un descendant porte `data-ouvert="true"` (un élément nommé borne ses descendants). Le panneau du menu doit donc continuer à porter `data-ouvert="true"|"false"` (contrat actuel).
3. **Folios et numéros** : les V3 passent en romain, couleur encre. Utiliser `--texte-folio` (encre), `--fw-folio`, et retirer `font-style: italic` de `.carte-folio` et `.index-num`.
4. **Chiffres** : `:root` applique déjà les chiffres à l'ancienne. Les `font-variant-numeric: lining-nums` isolés de `cartes.css`, `blocs.css`, `rubrique.css` peuvent rester (folios, tableaux) ; remplacer par `var(--chiffres-tableau)` quand c'est un tableau.
5. **Cartes** : le zoom 1,03 des images est supprimé (DIRECTION-V3 §5.5) ; mettre à jour le commentaire de `cartes.css` (la flèche, elle, avance toujours de 8 px).
6. **Doublons à retirer** : les interlignes et chasses recopiés en dur dans `base.css` (0,98 / -0,025em, etc.) peuvent utiliser `--lh-*` et `--ls-*`.

## Couleurs
Palette inchangée. Règle V3 : l'or sort du texte courant et des numéros ; il est réservé au tampon, aux filets de colophon, à la Tamise sur nuit, au filet de lecture et au focus sur nuit.

| Jeton | Usage | Interdit |
|---|---|---|
| `--color-nuit`, `-nuit-2`, `-nuit-3` | Fonds sombres (couverture, interlude, checklist, pied) ; nuit-3 = filets et survols | Texte sur papier |
| `--color-papier`, `-papier-2` | Fond de lecture ; encadrés, lignes survolées | |
| `--color-filet` | Filets fins sur papier | Texte |
| `--color-encre` | Texte principal sur papier, folios | |
| `--color-encre-douce` | Texte secondaire sur papier | Sur nuit |
| `--color-brume` | Texte secondaire sur nuit | Sur papier |
| `--color-rouge`, `-rouge-fonce` | Action principale (un bouton plein par écran), signal, erreur | Texte sur nuit |
| `--color-or` | Filets, tampon sur nuit, focus sur nuit | Texte sur papier (2,1:1) |
| `--color-or-encre` | Étiquettes et tampon sur papier | Fonds, folios de 9 rem |
| `--color-neutre-50 … 950` | Rampe teintée bleu nuit (bordures, états désactivés). Texte : 600-950 sur papier, 50-200 sur nuit | Texte hors de ces plages |

Rôles prêts à l'emploi (préférer ceux-ci) : `--texte`, `--texte-doux`, `--texte-marque`, `--texte-folio` (nouveau, encre), `--texte-sur-nuit`, `--texte-doux-sur-nuit`, `--fond`, `--fond-2`, `--fond-nuit`, `--fond-nuit-2`, `--trait`, `--trait-sur-nuit`, `--accent`, `--action`, `--action-survol`, `--action-texte`, `--signal-erreur`, `--focus` (papier), `--focus-sur-nuit`, `--focus-halo` (nouveau, repli du halo).

Contrastes (formule WCAG dans l'en-tête de `tokens.css`, calcul manuel, **à rejouer par outil**) : papier/nuit 16,3 ; brume/nuit 10,3 ; or/nuit 7,7 ; encre/papier 15,8 ; encre-douce/papier 6,9 ; or-encre/papier 5,5 (papier-2 : 5,0) ; rouge/papier 5,9 ; papier sur rouge 5,9.

## Typographie
Polices branchées (`src/styles/polices.css`) : Newsreader (variable, axes `opsz` et `wght`, romain et italique) en `--font-serif`, Hanken Grotesk (variable, `wght`) en `--font-sans`. Repli système en fin de pile. `font-optical-sizing: auto` est posé sur `:root` et ne doit jamais être désactivé.

| Rôle | Jeton taille | Interligne | Chasse | Notes |
|---|---|---|---|---|
| Display (couverture) | `--t-display` 52 à 152 px | `--lh-display` 0,92 | `--ls-display` -0,03em | `--fw-display` 350 ; `--opsz-display` 72 (maximum de l'axe) |
| H1 de rubrique | `--t-h1` 40 à 96 px | `--lh-h1` | `--ls-h1` | opsz automatique |
| H2 | `--t-h2` | `--lh-h2` | `--ls-h2` | |
| Intertitre | `--t-intertitre` (= `--t-h3`) | `--lh-intertitre` | `--ls-h3` | romain ou italique |
| Chapô | `--t-chapo` | `--lh-chapo` | `--ls-chapo` | 3 lignes au plus |
| Corps | `--t-corps` 17 à 19 px | `--lh-corps` 1,6 | | chiffres à l'ancienne |
| Légende | `--t-legende` 14 px | `--lh-legende` | | italique, `--opsz-legende` 10 |
| Étiquette | `--t-surtitre` 12 px (= `--t-label`) | `--lh-label` | `--ls-surtitre` 0,06em | sans, 600 |
| Crédit | `--t-credit` | `--lh-credit` | `--ls-credit` | |
| Folio | `--t-folio` | `--lh-folio` | `--ls-folio` | romain, encre |

Graisses : `--fw-normal` 400, `--fw-fort` 600, `--fw-display` 350 (et `--fw-folio`). Trois valeurs au total ; plus de 500 ni de 700.

Chiffres (variables, à appliquer avec `font-variant-numeric`) : `--chiffres-texte` (à l'ancienne, proportionnels, posé sur `:root`), `--chiffres-ui` (alignés, pour sans, nav, boutons, étiquettes), `--chiffres-tableau` (alignés tabulaires : tableaux, dates, tampons, folios).

Justification (jetons posés dans `:root`, valeurs modifiées à partir de 45 rem) : `--alignement-lecture` (`start`, puis `justify`), `--justif-mode` (`inter-word`), `--cesure-lecture` (`auto`), `--cesure-limite` (`6 3 3`, amélioration progressive), `--mesure-lecture` (66ch). Application : classe `.lecture`. Titres : `hyphens: manual` et `text-wrap: balance` (base.css).

Petites capitales : `.etiquette` (majuscules, 0,06em) est le choix sûr. `.etiquette-pc` utilise `font-variant-caps: all-small-caps` et **n'est à utiliser que si le sous-ensemble de police contient `smcp`/`c2sc`** (non vérifié : `font-synthesis: none` empêche toute imitation, le texte resterait en bas de casse).

## Espacements (grille de 4 px)
`--s-1` 4 · `--s-2` 8 · `--s-3` 12 · `--s-4` 16 · `--s-5` 24 · `--s-6` 32 · `--s-7` 48 · `--s-8` 64 · `--s-9` 96 · `--s-10` 128 · `--s-11` 192 (px). Dans un groupe : `--s-1` à `--s-4` ; entre groupes : `--s-5` et plus. Gabarits : `--gouttiere`, `--marge`, `--largeur-max`, `--colonne-lecture`, `--mesure-lecture`, `--hauteur-entete`, `--hauteur-entete-reduite`, `--cible-min` (44 px).

## Rayons, ombres, traits
- `--radius-0` (défaut), `--radius-1` (2 px). `--radius-interne` vaut 0.
- Ombres : `--shadow-0` (aucune) ; `--shadow-recouvrement` pour l'index plein écran et les fenêtres. Exception : le halo de focus est un anneau net (`box-shadow` sans flou), pas une ombre.
- Traits : `--filet-fin` 1 px, `--filet-fort` 1,5 px, `--filet-tampon` (3 px double, or-encre : cadre du tampon de vérification) ; focus : `--focus-largeur` 2 px, `--focus-decalage` 3 px, `--focus-halo`, `--focus-halo-largeur` 2 px.

## Mouvement
- Courbes : `--ease-out` (par défaut), `--ease-in-out`.
- Durées : `--d-instant` 100 ms, `--d-fast` 180 ms, `--d-base` 260 ms, `--d-slow` 600 ms, `--d-scene` 900 ms, `--d-couverture` 1600 ms, `--decalage` 90 ms (écart entre mots ou éléments).
- Amplitudes : `--amplitude-apparition` 16 px, `--amplitude-entree` 14 px.
- Jamais `opacity: 0` par défaut. Propriétés animées : `translate`, `scale`, `transform`, `clip-path`, couleurs, épaisseur de soulignement. Tout est coupé sous `prefers-reduced-motion: reduce`, y compris `@view-transition`.

## Couches
`--z-base` 0 · `--z-contenu` 1 · `--z-collant` 100 · `--z-menu` 200 · `--z-dialogue` 300 · `--z-saut` 400.

## Favicon
`public/favicon.svg` : « L » papier sur nuit avec double filet or (rappel du tampon et du colophon). Inchangé en V3.
