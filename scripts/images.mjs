/**
 * Images : génère les variantes AVIF / WebP / JPEG des photos de medias/originaux/,
 * en deux recadrages (paysage et portrait 4:5), à partir de contenu/medias.json.
 * Propriétaire : images. Lancé par `npm run images`, avant `vite build`.
 *
 * - Sur la machine, avec sharp. Aucun service tiers, aucun réseau.
 * - Lecture seule sur medias/originaux/ : les originaux ne sont jamais modifiés ni supprimés.
 * - Le script ne supprime rien : les anciennes variantes restent dans medias/generes/
 *   jusqu'à une purge manuelle décidée par le chef d'atelier.
 * - ÉCHEC du build (code de sortie 1) si une photo n'a pas : fichier présent, texte alternatif,
 *   auteur, licence, licenceUrl https, sourceUrl https, titre.
 * - Toute image générée porte la mention « image modifiée » (exigence CC BY-SA : recadrage et
 *   redimensionnement sont des modifications). Le texte de crédit est composé ici, pas à la main.
 *
 * Sorties :
 * - medias/generes/<id>-<paysage|portrait>-<largeur>.<avif|webp|jpg>
 * - src/generated/images.json (manifeste lu par src/composants/medias/)
 *
 * Format du manifeste (version 2) :
 * {
 *   "version": 2,
 *   "images": {
 *     "<idMedia>": {
 *       "id": "…", "largeur": n, "hauteur": n,          // original, orientation EXIF appliquée
 *       "titre": "…", "auteur": "…", "licence": "…", "licenceUrl": "https://…", "sourceUrl": "https://…",
 *       "alt": "…", "legende": "…", "credit": "© auteur · licence · source", "mention": "image modifiée …",
 *       "decorative": false,
 *       "recadrages": {
 *         "paysage": { "ratio": "3:2", "largeur": n, "hauteur": n,
 *                      "avif": [{ "largeur": n, "hauteur": n, "url": "/medias/generes/…" }], "webp": [...], "jpeg": [...] },
 *         "portrait": { "ratio": "4:5", … }
 *       }
 *     }
 *   }
 * }
 * Les listes sont triées par largeur croissante. Changement de format (version 1 → 2) : à valider par referent-code.
 */
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOSSIER_ORIGINAUX = join(RACINE, 'medias', 'originaux');
const DOSSIER_GENERES = join(RACINE, 'public', 'medias', 'generes');
const FICHIER_MEDIAS = join(RACINE, 'contenu', 'medias.json');
const FICHIER_MANIFESTE = join(RACINE, 'src', 'generated', 'images.json');
/** URL publique des variantes. À servir par le build (voir docs/IMAGES.md, point ouvert). */
const URL_GENERES = '/medias/generes';

/** Largeurs cibles en pixels ; jamais d'agrandissement au-delà du recadrage. */
const LARGEURS = [480, 800, 1200, 1600, 2400];
const RATIOS_PAYSAGE = { '3:2': 3 / 2, '16:9': 16 / 9, '21:9': 21 / 9 };
const RECADRAGE_PAYSAGE_DEFAUT = '3:2';
const RATIO_PORTRAIT = 4 / 5;
const MENTION_MODIFIEE = 'image modifiée (recadrage et redimensionnement)';

const FORMATS = [
  { cle: 'avif', extension: 'avif', encoder: (p) => p.avif({ quality: 50, effort: 4 }) },
  { cle: 'webp', extension: 'webp', encoder: (p) => p.webp({ quality: 80, effort: 4 }) },
  { cle: 'jpeg', extension: 'jpg', encoder: (p) => p.jpeg({ quality: 80, mozjpeg: true, progressive: true }) },
];

const RE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RE_FICHIER = /^[a-z0-9-]+\.(jpg|jpeg|png|webp)$/;

function texteNonVide(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function urlHttps(v) {
  if (typeof v !== 'string' || !/^https:\/\/[^\s"<>]+$/.test(v)) return false;
  try {
    new URL(v);
    return true;
  } catch {
    return false;
  }
}

function bornes(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

/** Zone de recadrage de ratio `ratio`, centrée sur le point focal (en pourcentage). */
export function calculerRecadrage(largeur, hauteur, ratio, focal) {
  let w;
  let h;
  if (largeur / hauteur > ratio) {
    h = hauteur;
    w = Math.round(hauteur * ratio);
  } else {
    w = largeur;
    h = Math.round(largeur / ratio);
  }
  const left = bornes(Math.round((focal.x / 100) * largeur - w / 2), 0, largeur - w);
  const top = bornes(Math.round((focal.y / 100) * hauteur - h / 2), 0, hauteur - h);
  return { left, top, width: w, height: h };
}

/** Largeurs à produire pour un recadrage : celles qui ne dépassent pas sa largeur réelle. */
export function largeursPour(largeurRecadrage) {
  const ok = LARGEURS.filter((l) => l <= largeurRecadrage);
  return ok.length > 0 ? ok : [largeurRecadrage];
}

/** Contrôle du contenu avant tout traitement. Retourne la liste des erreurs (vide = OK). */
export function validerMedias(medias) {
  const erreurs = [];
  if (!Array.isArray(medias)) return ['contenu/medias.json : tableau attendu'];
  const ids = new Set();

  medias.forEach((m, i) => {
    if (!m || typeof m !== 'object') {
      erreurs.push(`contenu/medias.json[${i}] : objet attendu`);
      return;
    }
    const ou = `contenu/medias.json › ${m.id ?? `index ${i}`}`;

    if (typeof m.id !== 'string' || !RE_SLUG.test(m.id)) erreurs.push(`${ou} : id en minuscules, chiffres et tirets attendu`);
    else if (ids.has(m.id)) erreurs.push(`${ou} : id en double`);
    else ids.add(m.id);

    if (typeof m.fichier !== 'string' || !RE_FICHIER.test(m.fichier)) {
      erreurs.push(`${ou} : nom de fichier invalide (minuscules, jpg/jpeg/png/webp)`);
    } else if (!existsSync(join(DOSSIER_ORIGINAUX, m.fichier))) {
      erreurs.push(`${ou} : fichier absent de medias/originaux/ (${m.fichier})`);
    }

    if (typeof m.alt !== 'string' || (m.decorative !== true && m.alt.trim() === '')) {
      erreurs.push(`${ou} : texte alternatif (alt) manquant`);
    }
    if (!texteNonVide(m.titre)) erreurs.push(`${ou} : titre manquant`);
    if (!texteNonVide(m.auteur)) erreurs.push(`${ou} : auteur manquant (crédit)`);
    if (!texteNonVide(m.licence)) erreurs.push(`${ou} : licence manquante`);
    if (!urlHttps(m.licenceUrl)) erreurs.push(`${ou} : licenceUrl https manquante ou invalide`);
    if (!urlHttps(m.sourceUrl)) erreurs.push(`${ou} : sourceUrl https manquante ou invalide (crédit)`);

    const ratio = m.ratioPaysage ?? RECADRAGE_PAYSAGE_DEFAUT;
    if (!Object.hasOwn(RATIOS_PAYSAGE, ratio)) erreurs.push(`${ou} : ratioPaysage « ${ratio} » non autorisé (3:2, 16:9, 21:9)`);

    if (m.pointFocal !== undefined) {
      const p = m.pointFocal;
      const ok = p && typeof p.x === 'number' && typeof p.y === 'number' && p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100;
      if (!ok) erreurs.push(`${ou} : pointFocal { x, y } attendu, entre 0 et 100`);
    }
  });
  return erreurs;
}

function creditDe(m) {
  const hote = new URL(m.sourceUrl).hostname;
  const source = hote.endsWith('wikimedia.org') ? 'Wikimedia Commons' : hote;
  return `© ${m.auteur} · ${m.licence} · ${source}`;
}

async function traiter(m) {
  const original = join(DOSSIER_ORIGINAUX, m.fichier);
  const meta = await sharp(original).metadata();
  const pivot = (meta.orientation ?? 1) >= 5;
  const largeur = (pivot ? meta.height : meta.width) ?? 0;
  const hauteur = (pivot ? meta.width : meta.height) ?? 0;
  if (largeur === 0 || hauteur === 0) throw new Error(`contenu/medias.json › ${m.id} : dimensions de l'original illisibles`);

  const focal = m.pointFocal ?? { x: 50, y: 50 };
  const ratioPaysage = m.ratioPaysage ?? RECADRAGE_PAYSAGE_DEFAUT;
  const definitions = [
    ['paysage', RATIOS_PAYSAGE[ratioPaysage], ratioPaysage],
    ['portrait', RATIO_PORTRAIT, '4:5'],
  ];

  const recadrages = {};
  for (const [nom, ratio, libelle] of definitions) {
    const rect = calculerRecadrage(largeur, hauteur, ratio, focal);
    const sorties = { avif: [], webp: [], jpeg: [] };
    for (const w of largeursPour(rect.width)) {
      const h = Math.round((rect.height * w) / rect.width);
      for (const f of FORMATS) {
        const nomFichier = `${m.id}-${nom}-${w}.${f.extension}`;
        const pipeline = sharp(original)
          .rotate()
          .extract({ left: rect.left, top: rect.top, width: rect.width, height: rect.height })
          .resize({ width: w, height: h, fit: 'fill' });
        await f.encoder(pipeline).toFile(join(DOSSIER_GENERES, nomFichier));
        sorties[f.cle].push({ largeur: w, hauteur: h, url: `${URL_GENERES}/${nomFichier}` });
      }
    }
    recadrages[nom] = { ratio: libelle, largeur: rect.width, hauteur: rect.height, ...sorties };
  }

  return {
    id: m.id,
    largeur,
    hauteur,
    titre: m.titre,
    auteur: m.auteur,
    licence: m.licence,
    licenceUrl: m.licenceUrl,
    sourceUrl: m.sourceUrl,
    alt: m.alt,
    legende: m.legende ?? '',
    credit: creditDe(m),
    mention: MENTION_MODIFIEE,
    decorative: m.decorative === true,
    recadrages,
  };
}

async function principal() {
  const medias = JSON.parse(readFileSync(FICHIER_MEDIAS, 'utf8'));
  const erreurs = validerMedias(medias);
  if (erreurs.length > 0) {
    throw new Error(`[images] échec : ${erreurs.length} erreur(s)\n- ${erreurs.join('\n- ')}`);
  }

  await mkdir(DOSSIER_GENERES, { recursive: true });
  const images = {};
  for (const m of medias) {
    images[m.id] = await traiter(m);
    console.log(`[images] ${m.id} : variantes générées (paysage et portrait)`);
  }

  await mkdir(dirname(FICHIER_MANIFESTE), { recursive: true });
  await writeFile(FICHIER_MANIFESTE, `${JSON.stringify({ version: 2, images }, null, 2)}\n`, 'utf8');
  console.log(`[images] manifeste écrit : src/generated/images.json (${medias.length} image(s))`);
}

// Exécution seulement en lancement direct (`node scripts/images.mjs`), pas à l'import des tests.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  });
}
