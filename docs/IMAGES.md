# Images : ajouter une photo, règles de licence

Propriétaire : images. Contrat des données : `docs/CONTRATS.md` §6.

## Ajouter une photo

1. Copier le fichier original dans `medias/originaux/` (nom en minuscules, tirets, extension jpg, jpeg, png ou webp). Ne jamais le modifier ni le recadrer à la main.
2. Ajouter une entrée dans `contenu/medias.json` :
   - `id` (unique, slug), `fichier`, `titre` ;
   - `alt` : texte alternatif descriptif et sobre (ce qu'on voit), distinct de la légende. Obligatoire, sauf image `decorative: true` (alt vide) ;
   - `legende` : une phrase, affichée sous la photo ;
   - `auteur`, `licence`, `licenceUrl` (https), `sourceUrl` (page du fichier, https) ;
   - `modifications` : décrit les modifications faites ;
   - `pointFocal` : `{ "x": 0-100, "y": 0-100 }`, centre du recadrage (défaut 50/50) ;
   - `ratioPaysage` : `"3:2"` (défaut), `"16:9"` ou `"21:9"` ;
   - `verification` : `a-verifier` tant que la licence n'a pas été relue sur la page source.
3. Lancer `npm run images` : le script génère les variantes et écrit le manifeste `src/generated/images.json`.
4. Dans une page, utiliser le bloc `{ "type": "photo", "media": "<id>" }`, ou `photoCouverture` / `photoEntete` (accueil, rubriques).

## Règles de licence (CC BY, CC BY-SA, domaine public)

- Source unique retenue : Wikimedia Commons. Aucune image NC, ND, « fair use » ni d'agence payante.
- Tout crédit comprend auteur, licence, source. Le script refuse une photo qui n'a pas ces champs.
- Toute image recadrée ou redimensionnée est une œuvre dérivée : la mention « image modifiée » est ajoutée automatiquement au crédit (CC BY-SA).
- Une photo de personne identifiable exige un accord écrit : hors périmètre à ce jour.
- Un emplacement sans photo libre retenue reste vide (`EmplacementSansPhoto`). Ne jamais imiter un logo (ex. rond TfL) ni fabriquer une illustration.

## Ce que fait le script

- Lecture seule sur `medias/originaux/`. Aucun service tiers, tout se fait sur la machine (sharp).
- Recadrages : `paysage` (ratio choisi, centré sur `pointFocal`) et `portrait` 4:5 (mobile).
- Largeurs 480, 800, 1200, 1600, 2400 px (jamais d'agrandissement au-delà du recadrage).
- Formats : AVIF, WebP, JPEG (fichiers dans `medias/generes/`).
- Échec du build (code de sortie 1) si une photo manque de fichier, de texte alternatif, d'auteur, de licence, de licenceUrl ou de sourceUrl.
- Ne supprime rien. Les anciennes variantes restent jusqu'à purge manuelle décidée par le chef d'atelier.

## Points ouverts

- `medias/generes/` n'est pas encore servi par le build : il faut une copie vers `dist/` ou une configuration Vite (`vite.config.ts`, référent-code).
- Les champs `legende`, `pointFocal`, `ratioPaysage` ne sont pas déclarés dans `src/contenu/schemas.ts` (zod les ignore silencieusement). À déclarer par le référent-code.
- Le manifeste passe en version 2 (recadrage paysage et portrait) : validation du référent-code requise.
- Le composant `<Photo>` doit être branché dans `Blocs.tsx` et dans les gabarits (front-html-css) ; le chargement du manifeste côté serveur est à relier (référent-code).
