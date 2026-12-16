# Londres, le guide

Site de voyage en français (tutoiement) pour préparer un séjour à Londres. Site **statique pré-rendu** : chaque URL est un fichier HTML complet, lisible sans JavaScript. Aucun cookie, aucune analytique, aucun service tiers.
Mission LONDRES-001, étape 1 (accueil, Préparer son voyage, Transports et leurs sous-pages, mentions légales).

## Prérequis
- Node.js 24 LTS (22.12 minimum), npm 10 ou plus.
- Aucune variable d'environnement ni secret : le projet n'en utilise aucun.

## Démarrer
- **Le plus simple** : double-clic sur `lancer-le-site.cmd` (installe les dépendances la première fois avec `npm ci`, construit le site, ouvre l'aperçu sur http://localhost:4173/). `lancer-le-site.cmd dev` lance le mode développement.
- En ligne de commande :

| Commande | Rôle |
|---|---|
| `npm ci` | installe les versions exactes du `package-lock.json` |
| `npm run dev` | serveur de développement (http://localhost:5173/), pages rendues à la demande, rechargement automatique |
| `npm run build` | **aperçu** : toutes les routes dans `dist/`, données « à vérifier » signalées, toujours `noindex` + `robots.txt` bloquant |
| `npm run build:production` | **production** : données « à vérifier » exclues ; échoue si l'accueil ou les mentions légales ne sont pas publiables, s'il reste un encadré « exemple » ou un SEO « provisoire » |
| `npm run preview` | sert `dist/` comme un hébergeur statique (http://localhost:4173/) |
| `npm run typecheck` | vérification des types |
| `npm run test` | tests (Vitest) |
| `npm run controle` | typecheck + tests + build |

## Structure
```
contenu/            données du site (JSON validés) : textes, SEO, photos, checklist
medias/originaux/   photos sources (Wikimedia Commons, crédits dans contenu/medias.json)
public/             fichiers copiés tels quels (favicon…)
scripts/            pré-rendu, sitemap/robots, images
src/routes.ts       table des URLs (source unique)
src/contenu/        schémas (contrat des données), chargement et validation
src/serveur/        Document, tête, CSP, rendu, plugin de dev
src/pages/          gabarits de page
src/composants/     composants (mise en page, blocs, médias…)
src/client/         petits scripts du navigateur (pas de React côté client à l'étape 1)
src/styles/         CSS (Tailwind v4 cantonné aux fichiers CSS ; jetons dans tokens.css)
tests/              tests
docs/               contrats, décisions, guide des contenus
```

## Modifier un contenu
Voir `docs/CONTENUS.md` : on modifie un JSON de `contenu/`, on relance `npm run dev` ou `npm run build`. Un champ manquant ou une référence inconnue arrête le build avec un message en français.

## Indexation
Tant que `urlBase` est vide dans `contenu/site.json` (domaine inconnu), toutes les pages sont en `noindex` et `robots.txt` bloque l'exploration. L'aperçu (`npm run build`) est toujours non indexable.

## Administration et déploiement
Pas de back-office à l'étape 1. Déploiement : non prévu à ce stade, soumis à l'accord de Jonathan (dépôt, version, environnement). À la mise en ligne : en-têtes HTTP de sécurité, redirections 301 (https, www/apex, barre finale) et vraie réponse 404 à configurer chez l'hébergeur.

## Documentation
- `docs/CONTRATS.md` : contrats gelés en S0 et propriété des fichiers.
- `docs/DECISIONS.md` : décisions techniques.
- `VERSIONS.md` : versions exactes et licences des paquets.
