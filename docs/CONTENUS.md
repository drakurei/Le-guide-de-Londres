# Modifier un contenu sans toucher au code

1. Ouvre le fichier concerné dans `contenu/` : `pages/<page>.json` (textes d'une page), `site.json` (nom, navigation, pied de page, domaine), `seo.json` (titre et description par page), `medias.json` (photos et crédits), `checklist.json`.
2. Modifie le texte. Mise en forme permise : `**gras**`, `*italique*`, `[libellé](https://site-officiel…)`. Pas de HTML.
3. Pour une information pratique (tarif, horaire, règle d'entrée…), ajoute toujours :
   ```json
   "verification": { "statut": "a-verifier", "source": "https://page-officielle-precise", "note": "…" }
   ```
   Une fois contrôlée sur la source officielle : `"statut": "verifie"` avec `"date": "AAAA-MM-JJ"` et `"par": "…"`.
   Sans `verifie`, l'information n'apparaît **pas** en production.
4. Pour publier une page : `"statut": "pret"` en tête du fichier.
5. Relance `npm run dev` (la page se recharge seule) ou `npm run build`. En cas d'erreur, le message indique le fichier et le champ fautifs.

Ne jamais changer l'`id` d'une section publiée (c'est une ancre d'URL). Ne jamais écrire un chiffre sans source.
