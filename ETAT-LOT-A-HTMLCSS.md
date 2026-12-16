# État lot A : front-html-css (LONDRES-001, DIRECTION-V3)

Aucune commande lancée : rien n'a été compilé, rendu ni mesuré. TypeScript strict relu à la main. Le chef d'atelier lance typecheck et build, puis fait les captures.

## Bloc 1 : accueil (fait, non exécuté)
- Couverture (`Couverture.tsx`, `accueil.css`) : photo calée en bas (`object-position: 64% 100%`, conteneur débordant de 8 %), horizon remonté autant que le cadrage le permet sans couper la tour (le « tiers haut » n'est pas atteignable avec cette photo sans couper Big Ben) ; titre plus petit (`--t-couverture` local, 48 à 100 px) sous l'horizon, chapô à droite dès 75 rem ; un seul voile (un dégradé, une couche), voile gauche supprimé ; crédit sur une ligne composé d'après `medias.json` (figcaption de `<Photo>` masqué sur la couverture) ; bandeau « N° 1 · Chapitres 01 et 02 · [date si `miseAJour`] · Lire » ; hauteur `max(32rem, 100svh - 7rem)`, ouverture à 4 rem : fin du vide.
- Titre en mots (`h1.titre-display[data-mots] > span.mot`) ; lettrine `.lettrine` posée par `Blocs` ; note de marge sans boîte ; cartes « une », « colonne », « typo » (sans photo, pour la carte 02) ; `.apparition` et `.apparition-image` posées ; index masqué sous 2 entrées solides.

## Bloc 2 : rubriques et sous-pages (fait, non exécuté)
- `src/composants/commun/contenu.ts` (nouveau) : une section sans contenu réel ou un renvoi vers une page vide n'est ni rendu, ni listé, ni lié. `Rubrique.tsx`, `Blocs.tsx`, `MentionsLegales.tsx`, `Chapitres`, `IndexRubrique` l'utilisent.
- Mécanisme « En préparation » : les 21 encadrés placeholders sont retirés des JSON (sections conservées avec `blocs: []` pour garder les ancres du contrat, jamais rendues ; retirées en production par le chargeur). Les contenus à vérifier restent en `a-verifier` : en aperçu ils portent une mention discrète (filet pointillé + « À vérifier avant publication »), plus de boîte. Page sans aucun contenu : une ligne de texte, en aperçu seulement.
- JSON : `transports.json` (bus retiré de `photoEntete`, 3 sections vidées), `aeroports-vers-le-centre.json`, `quand-partir.json`, `passeport-identite.json`, `preparer-son-voyage.json` (5 vidées ; paragraphe « période » passé en `a-verifier` car il renvoie à une page vide), `oyster-ou-sans-contact.json` (2 vidées ; colonne « Vérifié le / à confirmer » retirée). Phrases « Page en préparation » retirées des chapôs.
- Typographie : `.section-corps.lecture` (justification, césure fr, chiffres à l'ancienne dès 45 rem), numéros en romain (`--texte-folio`, `--fw-folio`), tableaux en chiffres tabulaires, survol de ligne sans fond, légendes photo : phrase italique + ligne de crédit.
- En-tête de rubrique : folio romain, surtitre filet, H1 `--t-h1`. Variante « article de revue » complète (B3) non faite (lot B).

## Bloc 3 : en-tête, pied, états (fait, non exécuté)
- En-tête : `.entete` unique, sticky partout, fixe et transparent sur l'accueil ; `data-etat` géré par le script, fond `defile` fourni par animations.css ; sentinelle `[data-entete-sentinelle]` en tête de body ; `.ligne-lecture` dernier enfant ; lien « Sommaire » ; graisses 400/600 ; menu mobile `data-menu*` inchangé.
- Pied éditorial : nom de marque en grand sur une ligne, colophon rédigé (polices, photos : faits vérifiés dans le dépôt, aucune personne nommée), « Prochains numéros » en italique atténué sans lien, ligne de bas avec retour en haut.
- Zoom de carte supprimé (animations.css de design-ui) ; index : barre et décalage (animations.css), plus de fond papier-2 ; focus : `--focus-halo` nuit sur surfaces sombres ; retour en haut : carré de 44 px, flèche seule ; bouton plein : classe `balayage`.
- Relecture finale de `docs/DESIGN-JETONS.md` (contrat V3) et `docs/CLIENT.md` : classes et attributs alignés ; `.legende-typo` et `.etiquette-pc` non posées (légendes et étiquettes stylées par leurs classes existantes).

## Points ouverts
- Mention de modification abrégée sur la couverture (« image modifiée ») : validation juridique de Jonathan ; le figcaption de `<Photo>` (propriété images) reste long dans les cartes.
- Colophon à valider. `mentions-legales.json` garde 4 encadrés « À renseigner » (obligatoires avant mise en ligne).
- Pages vides en aperçu (aéroports, quand partir, passeport) : référent code, ne pas les générer en aperçu comme en production.
- Palier haut du voile de couverture à retirer si le contraste du menu le permet (à mesurer).
