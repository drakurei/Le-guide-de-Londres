# État lot 1 : front-html-css (LONDRES-001)

Aucune commande lancée : rien n'a été compilé ni rendu. Typage relu à la main.

## Fait (écrit, non exécuté)
- Bloc 1 accueil : `src/pages/Accueil.tsx`, `src/composants/accueil/{Couverture,Chapitres,Interlude,IndexRubrique,AParaitre}.tsx`, `src/styles/pages/accueil.css`, `src/styles/composants/{cartes,checklist}.css`.
- Bloc 2 rubrique et sous-pages : `src/pages/Rubrique.tsx`, `src/composants/rubrique/{EnTeteRubrique,SommaireLateral}.tsx`, `src/composants/blocs/Blocs.tsx` (encadré Info officielle daté, tableaux, photo, checklist branchée, appel), `src/composants/commun/{Checklist,EntreeIndex,Liens,Icones,dates}.tsx|ts`, `src/styles/composants/{blocs,sommaire}.css`, `src/styles/pages/rubrique.css`.
- Bloc 3 mentions légales, 404, crédits (ancres `credit-<id>`) : `src/pages/{MentionsLegales,Page404}.tsx`.
- Mise en page : `src/composants/mise-en-page/Gabarit.tsx`, `src/styles/composants/{entete,pied,boutons,photo}.css`, `src/styles/{principal,base}.css`.
- Contenus : `contenu/pages/*.json` (9), `contenu/checklist.json`. Tout fait pratique reste `a-verifier` ; aucun chiffre hors ETAPE-1-VERIFICATION.md (tarifs TfL en tableau a-verifier, ETA sans montant).

## Reste / à valider
- Aligner le balisage sur `docs/CLIENT.md` et `docs/DESIGN-JETONS.md` (menu `data-menu`, checklist `data-checklist`, retour en haut, sommaire `data-sommaire`, classes d'animation) : voir journal ci-dessous.
- Mention localStorage sans cookie (checklist) dans les mentions légales.
- Remplacer le doublon `commun/Photo.tsx` par un réexport de `medias/Photo.tsx`.
- Contrastes du texte sur la photo de couverture et de l'en-tête transparent : à mesurer sur le rendu.
- Captures ordinateur/mobile : non faites.

## Journal (mis à jour en fin de lot)
- Fait : `commun/Photo.tsx` réexporte `medias/Photo` ; `commun/images.ts` (import du manifeste) et `commun/PhotoMedia.tsx` (photo d'après id de média) ; accueil, rubriques, interlude utilisent `<Photo>` ; le crédit de la couverture est le figcaption de `<Photo>` en vertical.
- Fait : balisage CLIENT.md (menu `data-menu*` + bouton `hidden`, checklist `data-checklist="voyage"`/`data-case`/compteur « 0 sur N »/réinit/sans-mémoire, `retour-haut`, `nav.sommaire[data-sommaire]`) ; classes design-ui posées : `.entree`, `.couverture-image`, `.carte*`, `.souligne-anime`, `.bouton-action`, `.bouton-fleche`. Non posées : `.apparition*`, `.ligne-lecture`.
- Fait : mention localStorage sans cookie dans `contenu/pages/mentions-legales.json` ; crédits `id="credit-<id>"`.
- Points ouverts : checklist de l'accueil et de la page « préparer » partagent l'identifiant `voyage` (progression commune, voulu) ; l'aperçu décoratif de CLIENT.md n'est pas utilisé. Pages restent en `brouillon` (décision de publication à Jonathan). `commun/Photo.tsx` : `RoleImage` réexporté en type.
