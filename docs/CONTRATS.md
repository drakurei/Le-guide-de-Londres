# Contrats gelés en S0 et propriété des fichiers

Auteur : referent-code · 2026-12-16. Un contrat ne change qu'avec l'accord du référent code. Pour modifier un fichier qui n'est pas à soi : demande au référent, qui transmet au propriétaire.

## 1. URLs : `src/routes.ts`
| id | URL | gabarit | contenu |
|---|---|---|---|
| accueil | `/` | accueil | `pages/accueil.json` (essentielle) |
| preparer-son-voyage | `/preparer-son-voyage/` | rubrique | `pages/preparer-son-voyage.json` |
| eta-londres | `/preparer-son-voyage/eta-londres/` | rubrique | `pages/eta-londres.json` |
| passeport-identite | `/preparer-son-voyage/passeport-identite/` | rubrique | `pages/passeport-identite.json` |
| quand-partir | `/preparer-son-voyage/quand-partir/` | rubrique | `pages/quand-partir.json` |
| transports | `/transports/` | rubrique | `pages/transports.json` |
| oyster-ou-sans-contact | `/transports/oyster-ou-sans-contact/` | rubrique | `pages/oyster-ou-sans-contact.json` |
| aeroports-vers-le-centre | `/transports/aeroports-vers-le-centre/` | rubrique | `pages/aeroports-vers-le-centre.json` |
| mentions-legales | `/mentions-legales/` (crédits : `#credits-photos`, une ancre `#credit-<idMedia>` par photo) | mentions-legales | `pages/mentions-legales.json` (essentielle) |
| introuvable | `/404.html` | introuvable | aucun (toujours noindex) |

Ancres stables : `#documents #eta #periode #meteo #monnaie #prises #budget #applis #checklist` ; `#metro #bus #oyster #sans-contact #elizabeth-line #aeroports`.
Liens internes dans les données : par **id de route** (`"route": "transports#oyster"`), jamais par URL écrite à la main. Une route non publiée devient du texte, jamais un lien mort.

## 2. Données : `src/contenu/schemas.ts` (types : `types.ts`)
- Page : `gabarit`, `statut` (`brouillon` | `pret`), `titre`, `chapo?`, `miseAJour?` (AAAA-MM-JJ), `sections[{ id, titre, resume?, blocs[] }]` ; accueil : `etiquette?`, `photoCouverture?` ; rubrique : `surtitre?`, `photoEntete?`, `suite?`.
- Blocs : `paragraphe`, `liste`, `encadre` (variantes `officiel` / `a-confirmer` / `conseil` / `exemple`), `mini-grille`, `tableau` (vérification obligatoire), `photo`, `checklist`, `appel`.
- **Statut par donnée** : `verification { statut: "verifie" | "a-verifier", source (https), date, par, note }`. `verifie` exige source et date.
- Texte enrichi : `**gras**`, `*italique*`, `[libellé](https://… | /chemin/ | #ancre)`. HTML refusé à la validation.
- Transverses : `site.json` (nom, `urlBase`, navigation, à paraître, pied), `seo.json` (une entrée par id de route, `statut provisoire | valide`), `medias.json`, `checklist.json`.
- Étapes 2-3 déjà définies : Categorie, Quartier, Adresse, Attraction, Itineraire, Budget, Conseil.

## 3. Modes de rendu
| | dev | aperçu (`build`) | production (`build:production`) |
|---|---|---|---|
| Données `a-verifier`, encadré `a-confirmer` | affichées + mention « À vérifier avant publication » | idem | **retirées** (listées dans `dist-ssr/rapport-contenu.txt`) |
| Section vide après filtrage | affichée | affichée | retirée |
| Page `brouillon` ou sans section | rendue | rendue | **non générée**, liens vers elle rendus en texte |
| Page essentielle non publiable, encadré `exemple`, SEO `provisoire` | — | — | **échec du build** |
| robots | noindex | noindex + `robots.txt` `Disallow: /` | index seulement si `urlBase` renseigné ; sinon comme l'aperçu |
| CSP `<meta>` | non (script en ligne de Vite) | oui | oui |

## 4. Rendu : `src/serveur/entree-serveur.tsx`
`preparer(mode)`, `routesAGenerer(site)`, `rendre(site, idRoute, { css, js })`, `donneesPlanDuSite(site)`.
Composants : reçoivent `ctx: ContextePage { site, route }` et des props typées ; ne lisent jamais de fichier. Liens internes : `hrefInterne(ctx, cible)`.
Interdits : attribut `style`, `dangerouslySetInnerHTML` (sauf JSON-LD dans `Tete.tsx`, échappé), script en ligne, ressource externe.

## 5. Styles
- `src/styles/principal.css` importe Tailwind avec `source(none)` : **aucune classe utilitaire dans le JSX**, classes sémantiques seulement. `@apply` autorisé dans les CSS.
- Jetons (`tokens.css`) : couleurs `--color-nuit`, `-nuit-2`, `-nuit-3`, `-papier`, `-papier-2`, `-filet`, `-encre`, `-encre-douce`, `-brume`, `-rouge`, `-rouge-fonce`, `-or`, `-or-encre` ; polices `--font-serif`, `--font-sans` ; texte `--t-credit … --t-folio` ; espaces `--s-1 … --s-11` ; durées `--d-instant … --d-scene` ; courbes `--ease-out`, `--ease-in-out` ; points de rupture `--breakpoint-sm … -2xl`.
- Classes posées par le squelette (à conserver ou renommer avec le référent) : `saut`, `entete`, `marque`, `nav`, `nav-texte`, `pied*`, `couverture`, `surtitre`, `chapo`, `page-tete`, `fil`, `mise-a-jour`, `sommaire`, `contenu`, `num`, `resume`, `encadre` (`data-variante`), `mini-grille`, `tableau`, `appel`, `dans-ce-chapitre`, `suite`, `credits`, `donnee-a-verifier`, `mention-a-verifier`, `visuellement-masque`, `lien-externe`. Attributs : `html[data-mode]`, `body[data-gabarit]`, `html.js` (script chargé).

## 6. Images
Manifeste `src/generated/images.json` (format décrit dans `scripts/images.mjs`) ; composant `<Photo>` dans `src/composants/medias/`, à brancher sur les blocs `photo`, `photoCouverture`, `photoEntete`.

## 7. Propriété des fichiers
| Propriétaire | Fichiers |
|---|---|
| referent-code | `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`, `README.md`, `VERSIONS.md`, `ETAT-S0.md`, `lancer-le-site.cmd`, `src/routes.ts`, `src/contenu/*`, `src/serveur/{entree-serveur.tsx,Document.tsx,contexte.ts,plugin-dev.ts}`, `scripts/prerendu.mjs`, `tests/unitaires/contrats.test.ts`, `docs/{CONTRATS,DECISIONS,CONTENUS}.md` |
| design-ui | `src/styles/tokens.css`, `src/styles/animations.css`, `public/favicon.svg`, image sociale |
| front-html-css | `src/pages/*`, `src/composants/{mise-en-page,blocs,accueil,rubrique,commun}/*`, `src/styles/{principal,base}.css`, `src/styles/{composants,pages}/*`, `tests/rendu/*` ; saisie initiale de `contenu/pages/*.json`, `contenu/checklist.json`, `contenu/site.json` (puis responsable des contenus vérifiés après S1) |
| front-js-ts | `src/client/**`, `src/iles/**`, `src/lib/**`, `tests/unitaires/*` (hors contrats) |
| seo | `contenu/seo.json`, `src/serveur/Tete.tsx`, `scripts/plan-du-site.mjs`, `scripts/verifier-seo.mjs`, `docs/SEO.md` |
| images | `medias/originaux/*`, `contenu/medias.json`, `scripts/images.mjs`, `src/composants/medias/*` |
| performance | `budgets.json`, `scripts/verifier-budgets.mjs`, `docs/PERFORMANCE.md` |
| tests-recette | `tests/navigateur/**` (Edge headless), `scripts/verifier-liens.mjs`, `docs/RECETTE.md` |
| securite | `src/serveur/securite.ts`, `scripts/verifier-securite.mjs`, `docs/SECURITE.md` |
