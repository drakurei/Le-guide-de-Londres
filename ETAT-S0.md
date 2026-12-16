# État S0 (socle) : LONDRES-001 / T-04

Responsable : referent-code. Mis à jour après chaque bloc. Historique du premier blocage : `dossier-source\codage\londres\ETAT-S0.md`.

## Décisions du chef d'atelier (reprise)
- Pas de Playwright ni d'@axe-core/playwright : audit d'accessibilité par Edge headless / DevTools (tests-recette).
- `npm run build` = aperçu, toutes les routes, toujours `noindex` + `robots.txt` bloquant.
- `npm run build:production` = données « à vérifier » exclues ; échec si l'accueil ou les mentions légales ne sont pas publiables.
- Meta description de l'accueil : réécrite par seo. Crédits photos : `/mentions-legales/#credits-photos`.

## Journal
- Bloc 0 : dossier créé par le chef d'atelier (README.md), ETAT-S0.md créé.
- Bloc 1 : **commande Bash `npm view <paquet> version` / `license` (14 paquets, lecture seule sur le registre npm) : expirée sans réponse, non relancée.** Conséquence : versions non relevées, aucune installation. Je poursuis l'écriture des fichiers du socle, qui n'en dépend pas.
- Bloc 2 : fichiers du socle écrits (aucune commande lancée après le blocage) : configuration, routes, schémas, chargeur, rendu, Document, pages vides des 10 routes, styles de base et jetons, contenus initiaux, scripts de build, test des contrats, lanceur, documentation. Liste complète ci-dessous.

## Fichiers écrits
`package.json` (sans dépendances : elles seront ajoutées en versions exactes par `npm install --save-exact`), `tsconfig.json`, `vite.config.ts`, `.gitignore`, `README.md`, `VERSIONS.md`, `lancer-le-site.cmd`,
`src/routes.ts`, `src/contenu/{schemas,types,charger}.ts`, `src/serveur/{entree-serveur.tsx,Document.tsx,Tete.tsx,contexte.ts,securite.ts,plugin-dev.ts}`,
`src/pages/{Accueil,Rubrique,MentionsLegales,Page404}.tsx`, `src/composants/mise-en-page/Gabarit.tsx`, `src/composants/blocs/Blocs.tsx`, `src/lib/texte-riche.ts`, `src/client/principal.ts`,
`src/styles/{principal,tokens,base,animations}.css`, `contenu/{site,seo,medias,checklist}.json`, `contenu/pages/*.json` (9 pages),
`scripts/{prerendu,plan-du-site,images}.mjs`, `tests/unitaires/contrats.test.ts`, `docs/{CONTRATS,DECISIONS,CONTENUS}.md`.

## Reste à faire pour clore S0 (dépend de l'exécution de commandes)
1. Installation, une commande à la fois (voir VERSIONS.md), puis report des versions et licences.
2. Copie des 5 photos de `dossier-source\images\londres\candidats\` vers `medias\originaux\` sous les noms de `contenu/medias.json` (originaux non modifiés ; Bond Street exclue) :
   accueil-westminster-crepuscule-chensiyuan.jpg → westminster-crepuscule-chensiyuan.jpg ; accueil-tower-bridge-crepuscule-diliff.jpg → tower-bridge-crepuscule-diliff.jpg ; accueil-tower-bridge-aube-fuzzypiggy.jpg → tower-bridge-aube-fuzzypiggy.jpg ; rubrique-bus-routemaster.jpg → bus-routemaster-vintage-fan-5678.jpg ; rubrique-elizabeth-line.jpg → elizabeth-line-ladyjeta1.jpg.
3. Convertir `lancer-le-site.cmd` en fins de ligne CRLF (écrit en LF par l'outil d'écriture ; `goto` peut mal se comporter en LF).
4. `npm run typecheck`, `npm run test`, `npm run build` (10 fichiers HTML attendus dans dist/), `npm run build:production` (échec attendu : accueil et mentions légales en brouillon), `npm run dev` puis requête des 10 URL. Code jamais exécuté à ce jour : corrections probables au premier passage.
