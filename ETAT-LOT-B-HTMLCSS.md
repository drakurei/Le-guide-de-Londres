# Avancement LONDRES-001, lot B (front-html-css), 2026-12-16

Aucune commande lancée (pas de build, pas de test, pas de capture) : tout est écrit et relu, rien n'est exécuté.

## Fait
1. Page `aeroports-vers-le-centre` (`contenu/pages/aeroports-vers-le-centre.json`) : tableau comparatif (7 liaisons, 4 aéroports, London City exclu et dit), schéma SVG, encadré de sources avec 6 liens. Faits issus uniquement de `LOT-B-FAITS-AEROPORTS.md`, aucun tarif. Mention « durées indicatives, vérifiées le 16 décembre 2026 » dans le texte, la légende du tableau et la légende du schéma.
   - Tableau : `caption`, `th scope`, chiffres tabulaires, tampon de vérification. Sous 40 rem : cartes empilées (`data-empile`, intitulé rappelé par `data-label`), sans défilement horizontal.
   - Schéma : `SchemaLiaisons.tsx` + `styles/composants/schema.css`. Frise en lignes aéroport, liaison et durée, gare d'arrivée. `<title>` et `<desc>` (liste complète des liaisons), couleurs en jetons, pas de rond ni de couleur de ligne de réseau. Le schéma se calcule à partir du tableau de la page (il ne peut pas le contredire). Section `schema-liaisons`.
2. Modèles demi-page, diptyque, légende en marge, citation : NON réalisés. Le schéma de contenu (`schemas.ts`) n'a que `photo` (avec `legende`), pas de bloc `diptyque`, `figure-marge`, `demi-page`, `citation`. Voir points ouverts.
3. En-tête de rubrique : fiche « En bref » (lecture, vérification, sources, calculées sur le contenu rendu) et tampon « Vérifié le … » seulement si `miseAJour` est renseigné ET qu'au moins une donnée est `verifie`. Sinon, ancienne ligne « Dernière vérification ».
4. Page ETA : encadré `a-confirmer` avec 20 £ « au 16 décembre 2026, à confirmer sur gov.uk », validité 2 ans ou jusqu'à l'expiration du passeport, plusieurs voyages, séjours de 6 mois au plus, e-mail de confirmation, mise en garde sur les sites imitateurs, liens gov.uk/eta, /eta/apply, /check-eta. Statut `a-verifier`, pas de date affichée.

## Fichiers
Créés : `src/composants/blocs/Tampon.tsx`, `src/composants/blocs/SchemaLiaisons.tsx`, `src/composants/rubrique/enbref.ts`, `src/styles/composants/schema.css`.
Modifiés : `src/composants/blocs/Blocs.tsx`, `src/composants/rubrique/EnTeteRubrique.tsx`, `src/styles/composants/blocs.css`, `src/styles/pages/rubrique.css`, `src/styles/principal.css`, `contenu/pages/aeroports-vers-le-centre.json`, `contenu/pages/eta-londres.json`.

## Contrôles
Faits : relecture du code et des JSON ; cohérence des types lue à la main (`Extract<Bloc, {type:'tableau'}>`).
Non faits : compilation TypeScript, validation Zod des JSON, build, rendu navigateur (ordinateur, mobile 320-390 px), captures, lecteur d'écran, contraste mesuré, test des liens externes, mode contraste forcé.

## Points ouverts
- Statut de vérification : le tableau et l'encadré de sources sont en `verifie` (date 2026-12-16) comme demandé, alors que les pages officielles n'ont pas été lues en entier. À confirmer par le chef d'atelier ; sinon passer en `a-verifier` (la production retirerait alors tableau et schéma).
- Les pages ETA et aéroports restent `brouillon` : les passer à `pret` est une décision éditoriale. En production, l'encadré ETA `a-confirmer` est retiré par le chargeur (règle du contrat) : le prix n'y apparaîtra qu'en dev et aperçu.
- Schéma de contenu à demander au référent code : blocs `demi-page`, `diptyque`, `figure-marge`, `citation` ; un champ `enBref` (terme, valeur, vérification) pour une vraie fiche de faits ; un bloc `schema` (le schéma est branché pour l'instant sur l'identifiant de section `schema-liaisons`, une convention à officialiser).
- Texte du bas de tableau changé en « Valeurs indicatives » (au lieu de « Montants indicatifs ») : vaut aussi pour le tableau Oyster.
- Les cellules numériques alignées à droite ne sont plus que les montants seuls (« 8,90 £ ») et les tirets.
- Empilement mobile par `display: block` sur les éléments de tableau : certains navigateurs perdent la sémantique tableau dans ce mode (à tester avec lecteur d'écran).
- Tailles de texte du SVG (14,5 et 16 unités) en dur : ce sont des unités de dessin, pas des pixels.
- URL externes écrites d'après les adresses des faits (préfixe `https://` et `www.` ajoutés selon l'usage courant) : non testées.
- Ancienne section par aéroport (blocs vides) supprimée du JSON ; l'`seo.json` (propriétaire seo) peut encore citer London City.
