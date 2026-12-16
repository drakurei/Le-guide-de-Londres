# Décisions techniques

| Date | Décision | Raison | Par |
|---|---|---|---|
| 2026-12-16 | Pré-rendu maison : Vite (client) + Vite SSR + `renderToString`, un HTML par URL | Pile demandée, minimum de dépendances, HTML complet indexable | Plan validé par Jonathan |
| 2026-12-16 | Pas de React côté client à l'étape 1 | Poids et réactivité ; îles React à l'étape 2 | idem |
| 2026-12-16 | Tailwind v4 conservé, cantonné aux CSS (`source(none)`, thème par défaut neutralisé) | Règle « styles dans leurs fichiers dédiés » ; DA v2 : pas de kit générique | Jonathan |
| 2026-12-16 | Aucune police téléchargée ; jetons prêts pour Newsreader + Hanken Grotesk | Accord de Jonathan requis pour une police | Jonathan |
| 2026-12-16 | URLs : option B du plan SEO (sous-pages dès le lancement) | Une intention de recherche = une page, aucune redirection future | Jonathan |
| 2026-12-16 | Crédits photos sous `/mentions-legales/#credits-photos` | Une seule page légale | Jonathan |
| 2026-12-16 | `build` = aperçu (toutes les routes, noindex, robots bloquant) ; `build:production` = données vérifiées seulement, échec si accueil ou mentions légales non publiables | Voir le site complet sans risque de publier du non vérifié | Chef d'atelier |
| 2026-12-16 | `noindex` automatique tant que `urlBase` est vide | Domaine inconnu | Jonathan |
| 2026-12-16 | Pas de Playwright ni d'axe-core/playwright ; tests navigateur avec Edge headless | Installation refusée | Jonathan |
| 2026-12-16 | leaflet, motion : étape 2 ; OpenStreetMap seulement à l'étape 2 (CSP à ouvrir à ce moment) | Rien d'inutile à l'étape 1 | Jonathan |
| 2026-12-16 | Palette et échelles de la DA v2 (et non celles de la maquette v1 du plan §5) | DA v2 plus récente ; noms de jetons en espace `--color-*` de Tailwind | referent-code |
| 2026-12-16 | Liens internes des données par id de route ; route non publiée → texte | Aucun lien mort en production | referent-code |
| 2026-12-16 | Pas de CSP en dev | Vite injecte un script en ligne (rechargement) ; CSP contrôlée sur `dist/` | referent-code |
| 2026-12-16 | `dist/.vite/manifest.json` reste dans `dist/` (lu par le pré-rendu) | À exclure du déploiement : décision securite | referent-code (point ouvert) |
