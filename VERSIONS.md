# Versions et licences des paquets

Statut : **versions NON RELEVÉES**. La commande `npm view` (relevé des versions) a expiré sans autorisation le 2026-12-16 ; aucun paquet n'est installé.
À l'installation : `npm install --save-exact …` (une commande à la fois), puis reporter ici la version exacte lue dans `package.json` et la licence lue dans `node_modules/<paquet>/package.json`. Toute version majeure différente de la colonne « visée » est soumise à Jonathan.

## Production (approuvés)
| Paquet | Visée (plan §14) | Version exacte | Licence attendue | Licence constatée |
|---|---|---|---|---|
| react | 19.2.x | à relever | MIT | à relever |
| react-dom | 19.2.x | à relever | MIT | à relever |
| lucide-react | 0.x récent | à relever | ISC | à relever |

## Développement (approuvés)
| Paquet | Visée | Version exacte | Licence attendue | Licence constatée |
|---|---|---|---|---|
| vite | 7.x | à relever | MIT | à relever |
| @vitejs/plugin-react | 5.x | à relever | MIT | à relever |
| tailwindcss | 4.1.x | à relever | MIT | à relever |
| @tailwindcss/vite | 4.1.x | à relever | MIT | à relever |
| typescript | 5.9.x | à relever | Apache-2.0 | à relever |
| zod | 4.x | à relever | MIT | à relever |
| sharp | 0.34.x | à relever | Apache-2.0 (binaires : libvips LGPL-3.0, build seulement) | à relever |
| @types/react | 19.x | à relever | MIT | à relever |
| @types/react-dom | 19.x | à relever | MIT | à relever |
| @types/node | 24.x | à relever | MIT | à relever |
| vitest | 3.x ou 4.x | à relever | MIT | à relever |

## Non installés (décisions)
- leaflet, @types/leaflet, motion : étape 2.
- @playwright/test, @axe-core/playwright : refusés (tests navigateur et audit d'accessibilité avec Edge headless / DevTools).

## Commandes d'installation prévues (une à la fois)
1. `npm install --save-exact react react-dom lucide-react`
2. `npm install --save-exact --save-dev vite @vitejs/plugin-react tailwindcss @tailwindcss/vite typescript zod @types/react @types/react-dom @types/node vitest`
3. `npm install --save-exact --save-dev sharp` (télécharge un binaire natif : séparée car plus lourde)
