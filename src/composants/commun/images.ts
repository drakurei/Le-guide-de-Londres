/**
 * Accès au manifeste d'images généré (src/generated/images.json, produit par `npm run images`).
 * Import statique résolu par le bundler : aucun accès fichier à l'exécution. Propriétaire : front-html-css.
 */
import manifeste from '../../generated/images.json';
import { resoudreImage, type ImageRendue, type ManifesteImages } from '../medias/manifeste';

export function imageDe(id: string): ImageRendue | undefined {
  return resoudreImage(manifeste as unknown as ManifesteImages, id);
}
