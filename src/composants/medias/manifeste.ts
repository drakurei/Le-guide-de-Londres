/**
 * Types du manifeste src/generated/images.json (version 2), produit par scripts/images.mjs.
 * Propriétaire : images. Aucun accès fichier ici : le manifeste est lu par le serveur et passé aux composants.
 */
export interface VarianteImage {
  largeur: number;
  hauteur: number;
  url: string;
}

export interface Recadrage {
  /** Ratio effectif, ex. « 3:2 », « 4:5 », « 16:9 ». */
  ratio: string;
  largeur: number;
  hauteur: number;
  /** Triées par largeur croissante. */
  avif: VarianteImage[];
  webp: VarianteImage[];
  jpeg: VarianteImage[];
}

/** Une photo prête à rendre : métadonnées de contenu/medias.json + variantes générées. */
export interface ImageRendue {
  id: string;
  largeur: number;
  hauteur: number;
  titre: string;
  auteur: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
  alt: string;
  legende: string;
  /** Ligne de crédit composée par le script : « © auteur · licence · source ». */
  credit: string;
  /** Toujours « image modifiée … » pour une image recadrée (exigence CC BY-SA). */
  mention: string;
  decorative: boolean;
  recadrages: {
    paysage: Recadrage;
    portrait: Recadrage;
  };
}

export interface ManifesteImages {
  version: 2;
  images: Record<string, ImageRendue>;
}

/** Retourne la photo d'un id de média, ou undefined si elle n'est pas dans le manifeste. */
export function resoudreImage(manifeste: ManifesteImages | null | undefined, id: string): ImageRendue | undefined {
  return manifeste?.images[id];
}
