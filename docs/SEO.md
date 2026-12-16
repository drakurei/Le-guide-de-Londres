# SEO : fichiers, règles et recette

Propriétaire : seo. Source : `dossier-source\seo\londres\PLAN-SEO.md` (corrigé : option B, crédits sous `/mentions-legales/#credits-photos`). Aucune donnée de volume de recherche n'est vérifiée : tout classement de priorité reste une hypothèse.

## 1. Qui fait quoi

| Fichier | Rôle |
|---|---|
| `contenu/seo.json` | une entrée par id de route : `statut`, `title`, `description`, `h1` (attendu), `canonical` (chemin), `ogType`, `ogTitle`, `ogDescription` |
| `src/serveur/Tete.tsx` | title, description, robots, canonical, Open Graph, Twitter, JSON-LD (lit seulement `statut`, `title`, `description`, `ogType` : le schéma Zod retire les autres clés) |
| `scripts/plan-du-site.mjs` | `dist/robots.txt` et `dist/sitemap.xml` |
| `scripts/verifier-seo.mjs` | contrôle automatique de `dist/` |

Règles d'écriture (garde-fous) : tutoiement, une phrase = une idée, aucun chiffre non vérifié, aucune formule creuse (« toutes les clés pour », « incontournable »…), pas de point d'exclamation. Le H1 attendu de `seo.json` doit rester identique au `titre` de la page dans `contenu/pages/*.json` ; en cas de changement, modifier les deux.

## 2. Règles d'indexation

- `urlBase` vide dans `contenu/site.json`, ou mode dev/aperçu : `noindex,follow` partout, `robots.txt` = `Disallow: /`, aucun sitemap, aucun canonical, aucun `og:url`, aucun JSON-LD (les URL absolues seraient inventées).
- Production avec `urlBase` : `index,follow`, canonical absolu HTTPS avec `/` final, `og:url` identique, `robots.txt` ouvert avec la ligne `Sitemap:`, sitemap des routes indexables publiées, JSON-LD.
- `/404.html` : toujours `noindex`, jamais dans le sitemap.
- Un `statut` « provisoire » est levé (« valide ») page par page, seulement quand la page est publiable : contenu `statut: pret`, aucune donnée « à vérifier », title et description relus. La 404 est déjà « valide ».

## 3. Données structurées (seulement ce qui est visible)

| Type | Où | Condition |
|---|---|---|
| WebSite | accueil | site indexable ; pas de `SearchAction` |
| BreadcrumbList | pages au gabarit « rubrique » | mêmes intitulés que le fil d'Ariane visible |
| Article | pages « rubrique » | seulement si la date « Dernière vérification » est affichée ; `dateModified` = cette date = `lastmod` du sitemap |
| FAQPage | aucune | aucun bloc FAQ visible n'existe dans le schéma de contenu |
| Organization, Person | aucune | aucun éditeur ni auteur décidé |
| aggregateRating, HowTo, Event | jamais | aucun avis collecté, support réduit |

## 4. Commandes

Depuis `C:\Users\jonat\Desktop\London-Travel-Guide` :

```
npm run typecheck
npm run build
node scripts/verifier-seo.mjs
npm run build:production
node scripts/verifier-seo.mjs --production
node scripts/verifier-seo.mjs --production --exiger-indexable
node scripts/verifier-seo.mjs --details
```

Le script lit `dist/` et `contenu/seo.json`, n'accède pas au réseau et ne modifie rien. Sortie en français : une ligne par page (OK, AVERTISSEMENT ou ERREUR), le détail des problèmes, un bilan. Code de sortie 1 s'il y a au moins une erreur. Un ajout de script `"verifier-seo"` dans `package.json` est à demander au référent code.

## 5. Critères contrôlés automatiquement

Erreur (bloquante) :
1. Une seule balise `<title>`, identique à `seo.json`, unique sur le site ; une seule `meta description`, identique à `seo.json`, unique.
2. Aucune formule interdite dans title/description (liste dans le script) ni point d'exclamation.
3. Un seul `<h1>`, non vide, identique à `h1` de `seo.json` ; premier titre = h1 ; aucun saut de niveau (h2 puis h4).
4. `<html lang="fr">`, aucun `hreflang`.
5. Cohérence robots : site non indexable = `noindex` partout, sans sitemap, sans canonical, sans JSON-LD ; site indexable = aucune page publique en `noindex`, 404 exclue.
6. Canonical (site indexable) : un seul, absolu HTTPS, `/` final, sans `.html`, égal à l'URL de la page, à `og:url` et à l'entrée du sitemap.
7. Open Graph (`og:site_name`, `og:locale`, `og:type`, `og:title`, `og:description`) et `twitter:card`/`twitter:title` présents et cohérents avec `seo.json`.
8. JSON-LD : JSON valide, `@context` schema.org, types autorisés seulement, BreadcrumbList identique au fil visible, `dateModified` = date visible, `lastmod` = date visible, aucune URL `.html`.
9. Liens internes : aucun lien cassé, aucun `.html`, ancres existantes, aucune page orpheline.
10. Images : attribut `alt` présent (vide autorisé si décorative).
11. Sitemap : XML correct, HTTPS, `lastmod` AAAA-MM-JJ ; `robots.txt` cohérent avec le mode.
12. Seules les pages prévues dans `seo.json` existent ; aucune URL `.html` hors `/404.html`.

Avertissement : title hors 25 à 60 caractères, description hors 70 à 160 (seuils indicatifs), alt qui ressemble à un nom de fichier, `width`/`height` absents, lien externe `target="_blank"` sans `noopener`, lien interne sans `/` final.

## 6. Contrôles manuels (non automatisables ici)

| # | Contrôle | Quand |
|---|---|---|
| 1 | Pages sans JavaScript : texte, menu, liens et tableaux visibles | avant publication |
| 2 | Aucun encart « à vérifier » ni « exemple » en production ; chaque donnée sensible a sa source précise (pas la racine de gov.uk) et sa date | avant publication |
| 3 | ETA : démarche officielle seulement, aucun lien vers un service tiers payant | avant publication |
| 4 | Chaque photo : alt pertinent, crédit visible, entrée dans `/mentions-legales/#credits-photos` ; licences revérifiées à la date d'intégration | avant publication |
| 5 | Mentions légales complètes (éditeur, hébergeur, contact, confidentialité) | bloquant avant mise en ligne |
| 6 | Aucun cookie, aucun appel vers un domaine tiers (onglet réseau) | avant publication |
| 7 | Lighthouse mobile : accueil, une rubrique, une sous-page | après build |
| 8 | Redirections `http` vers `https`, `www`/apex, sans `/` vers avec `/` ; vrai code 404 ; cache et compression | hébergement choisi |
| 9 | Validation du JSON-LD et aperçu de partage avec un outil externe | site public, avec accord de Jonathan |
| 10 | Search Console : inspection d'URL, soumission du sitemap | seulement avec l'accord de Jonathan |

Pour chaque contrôle noter : environnement, résultat, preuve, date. Un contrôle non exécuté se note « non fait ».

## 7. Mise en ligne : liste de passage

1. Choisir le domaine (Jonathan), renseigner `urlBase` (`https://domaine`, sans `/` final) dans `contenu/site.json`.
2. Pour chaque page publiable : lever `provisoire` dans `seo.json`, relire title, description, H1.
3. `npm run build:production`, puis `node scripts/verifier-seo.mjs --production --exiger-indexable`.
4. Exclure `dist/.vite/` du déploiement (décision sécurité).
5. Contrôles manuels 5, 8, 9 ; ne jamais copier le `robots.txt` d'un environnement vers l'autre.

## 8. Redirections

Aucune : site non publié, aucune URL existante. Les `.html` ne sont jamais publiés. Après publication, toute URL changée reçoit une 301 listée ici, avec mise à jour du canonical, du sitemap et des liens internes.

## 9. Points ouverts

- Image sociale 1200 x 630 : à fournir par design-ui (sans photo sous licence CC de préférence). Tant qu'elle manque : pas d'`og:image`, carte Twitter `summary`.
- Schéma `EntreeSeo` (`src/contenu/schemas.ts`, référent code) : les clés `h1`, `canonical`, `ogTitle`, `ogDescription` ne sont lues que par `verifier-seo.mjs` ; Zod les ignore. Demander au référent de les déclarer (optionnelles) si on veut les typer.
- Le chargeur refuse tout statut « provisoire » en production, y compris pour une page non générée : à assouplir par le référent (ignorer les pages non publiées), sinon toutes les entrées doivent être « valide » pour construire.
- Aucun auteur ni éditeur nommé : pas d'Organization ni de Person.
- Domaine, hébergeur, fréquence de revérification des informations : décisions de Jonathan.
- Le plan SEO d'origine (`PLAN-SEO.md`) mentionne encore `/credits-photos/` : remplacé par `/mentions-legales/#credits-photos`.
