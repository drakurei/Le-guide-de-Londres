# Scripts du navigateur : contrat de balisage

Propriétaire : front-js-ts. Les composants de front-html-css doivent fournir le balisage ci-dessous ; sinon le comportement correspondant ne s'active simplement pas (aucune erreur). Tout le contenu reste utilisable sans JavaScript. Le script ajoute `html.js`. Aucun cookie, aucune requête réseau, aucun `innerHTML`. Budget : 8 Ko compressés.

Fichiers : `src/client/principal.ts` (entrée), `src/client/comportements/{menu,checklist,retour-haut,sommaire,defilement}.ts`, `src/lib/{stockage,mouvement,checklist,sommaire,revelation}.ts`.

## 1. Menu mobile
```html
<header class="entete" data-menu>
  <a class="marque" href="/">…</a>
  <button type="button" class="menu-bouton" data-menu-bouton aria-controls="menu-principal" hidden>Menu</button>
  <nav class="nav" id="menu-principal" data-menu-panneau aria-label="Navigation principale">…</nav>
</header>
```
- Le bouton est `hidden` dans le HTML ; le script retire `hidden`. Sans JS, la nav est visible.
- Le script gère `aria-expanded` (sur le bouton) et `data-ouvert="true|false"` (sur le panneau, posé à l'initialisation).
- CSS : le bouton doit être en `display: none` à partir du point de rupture « bureau » (le script s'en sert pour savoir qu'il est en mode bureau). Côté mobile, masquer le panneau avec `html.js [data-menu-panneau][data-ouvert="false"] { display: none }` ; en bureau, la nav est toujours visible, quelle que soit la valeur de `data-ouvert`.
- Clavier : Entrée/Espace sur le bouton, Échap ferme et rend le focus au bouton, Tab piégé entre le bouton et les liens du panneau, clic extérieur ou clic sur un lien ferme.
- Le panneau doit suivre le bouton dans l'ordre du DOM.

## 2. Checklist
```html
<section class="checklist" data-checklist="voyage">
  <p aria-live="polite" aria-atomic="true">Cases cochées : <span data-checklist-compteur>0 sur 12</span></p>
  <ul>
    <li><input type="checkbox" id="case-eta" data-case="eta"><label for="case-eta">…</label></li>
  </ul>
  <button type="button" data-checklist-reinit hidden>Tout décocher</button>
  <p data-checklist-sans-memoire hidden>Votre navigateur ne mémorise pas la progression sur cet appareil.</p>
</section>
```
- `data-checklist` : identifiant stable de la liste (clé de mémorisation `londres:checklist:<id>`). Ne pas le changer après publication.
- `data-case` : identifiant stable de chaque case (par exemple l'id de l'élément dans `checklist.json`). Cases natives `input[type="checkbox"]`, cochables sans JS.
- `[data-checklist-compteur]` : texte « x sur y » (le HTML pré-rendu doit déjà afficher « 0 sur y »). La région `aria-live="polite"` est posée dans le HTML sur le parent (avec `aria-atomic="true"` pour lire le libellé complet) ; si le compteur n'est dans aucune région live, le script ajoute `aria-live="polite"` sur lui-même.
- `[data-checklist-reinit]` : `hidden` dans le HTML (inutile sans JS), affiché par le script.
- `[data-checklist-sans-memoire]` : optionnel, `hidden`, affiché si localStorage est indisponible ou plein.
- Données mémorisées : uniquement la liste des identifiants cochés, sur l'appareil. À mentionner dans les mentions légales (localStorage, pas de cookie). Pas de bouton « Effacer ma progression » distinct : « Tout décocher » efface aussi la clé.
- Une page peut contenir plusieurs checklists (identifiants distincts). L'aperçu décoratif de l'accueil ne doit PAS porter `data-checklist`.

## 3. Retour en haut
```html
<a class="retour-haut" href="#contenu" data-retour-haut hidden>Haut de page</a>
```
- Placé en fin de `<body>` (dans le gabarit). `hidden` dans le HTML ; le script l'affiche après un écran de défilement (au moins 400 px) et le masque au retour en haut. Sans JS, l'ancre `#contenu` fonctionne si on le montre ; il reste caché, ce qui est acceptable.
- Au clic : focus sur `main#contenu` (qui a déjà `tabindex="-1"`) puis défilement ; animé seulement si `prefers-reduced-motion` n'est pas `reduce`. Prévoir un style de focus discret pour `main#contenu:focus`.
- CSS : position fixe discrète ; pas de transition sur l'opacité obligatoire.

## 4. Sommaire latéral
```html
<nav class="sommaire" data-sommaire aria-label="Sommaire de la page">
  <ol><li><a href="#documents">Documents</a></li>…</ol>
</nav>
```
- Chaque lien pointe vers l'`id` d'un élément existant (les `<section id>` du contrat des ancres).
- Le script pose `aria-current="location"` et `data-actif="true"` sur le lien de la section lue. Styler `.sommaire a[data-actif]`, pas de dépendance à une classe.
- Zone de lecture : bande du haut de l'écran (marges 10 % haut, 55 % bas). Sans IntersectionObserver : repli sur l'ancre de l'URL.
- Pour un sommaire « latéral » collant, c'est le CSS (`position: sticky`) qui en décide ; le script ne touche pas à la mise en page.

## 5. Repli d'apparition au défilement (`comportements/defilement.ts`, `initApparition`)
```html
<section class="apparition">…</section>
<figure class="apparition-image">…</figure>
```
- Aucun attribut `data-*` : les classes `.apparition` et `.apparition-image` suffisent.
- Le script ajoute `.est-visible` (une fois, puis arrête d'observer) **seulement** si `CSS.supports('animation-timeline', 'view()')` est faux ET `prefers-reduced-motion` n'est pas `reduce`. Sinon il ne fait rien (le CSS lié au défilement ou l'absence de mouvement suffit).
- Le CSS ne doit décaler l'élément que sous `html.js` (déjà le cas dans `animations.css`) : sans JS, tout est visible. Sans IntersectionObserver, `.est-visible` est posé d'emblée.

## 6. En-tête collant (`initEntete`)
- Le script pose `data-etat="haut"` puis `data-etat="defile"` sur `.entete` (le même élément que `data-menu`), sans écouteur de défilement.
- Sentinelle : `<div aria-hidden="true" data-entete-sentinelle>` en tout début de `<body>`, positionnée en haut de page, hauteur d'environ 120 px, `pointer-events: none` (recommandé, en CSS). Si elle manque, le script en crée une (propriétés CSSOM, compatibles avec la CSP).
- CSS : styler `.entete[data-etat="defile"]` (fond nuit, couleur seule). Sans JS, l'attribut est absent : prévoir l'état « haut » comme défaut.

## 7. Titre de couverture composé mot par mot (`initMots`)
```html
<h1 data-mots><span class="mot">Londres,</span> <span class="mot">le</span> <span class="mot">guide</span></h1>
```
- Le **serveur** découpe les mots (le script ne touche jamais au texte). Délais par `:nth-child` en CSS, pas de style en ligne.
- Le script ajoute `.est-compose` sur `[data-mots]` (après deux images de rendu ; tout de suite si mouvement réduit).
- CSS : l'état de départ (mots décalés/masqués) ne doit exister que sous `html.js [data-mots]:not(.est-compose)`. Sans JS, ou si le script échoue, les mots restent lisibles. Lecteurs d'écran : espaces conservés entre les mots, pas d'`aria-hidden`.

## 8. Lib testable (`src/lib`)
- `stockage.ts` : `stockageLocal(portee?)` (sonde réelle, null si indisponible), `creerStockageSur(brut)` (`lire`, `ecrire`, `supprimer`, `disponible`, jamais d'exception).
- `mouvement.ts` : `prefereMouvementReduit(fenetre?)` (vrai si illisible, par prudence), `comportementDefilement(fenetre?)`.
- `checklist.ts` : `cleChecklist`, `lireCochees`, `ecrireCochees`, `libelleCompteur`.
- `sommaire.ts` : `choisirActif`, `idDepuisAncre`.
- `revelation.ts` : `gereAnimationTimeline`, `doitRevelerAuDefilement`, `etatEntete`.
- Tests : `tests/unitaires/{stockage,checklist,mouvement-sommaire,revelation}.test.ts` (environnement Node, stockage et fenêtre injectés).
- Menu, checklist, retour en haut, sommaire : balisage inchangé (aucune classe visuelle n'est lue, seuls les `data-*` comptent).

## 9. Hors périmètre de ce lot
Îles React, recherche, filtres, carte (étapes 2 et 3). Le bloc `checklist` de `Blocs.tsx` est encore à écrire par front-html-css.
