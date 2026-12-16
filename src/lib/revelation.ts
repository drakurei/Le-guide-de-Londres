/**
 * Logique pure des effets de défilement. Propriétaire : front-js-ts.
 * L'environnement est injectable pour les tests (Node, sans DOM).
 */
import { prefereMouvementReduit, type FenetreMedia } from './mouvement';

export interface EnvironnementCss {
  /** Équivalent de `CSS.supports(propriete, valeur)`. */
  supporte?: (propriete: string, valeur: string) => boolean;
}

/** Vrai si le navigateur gère l'animation liée au défilement (le CSS s'en charge alors). */
export function gereAnimationTimeline(env?: EnvironnementCss): boolean {
  try {
    const supporte = env?.supporte ?? (typeof CSS === 'undefined' ? undefined : (p: string, v: string) => CSS.supports(p, v));
    return typeof supporte === 'function' ? supporte('animation-timeline', 'view()') : false;
  } catch {
    return false;
  }
}

/** Le repli par observateur ne sert que sans animation-timeline et sans mouvement réduit. */
export function doitRevelerAuDefilement(fenetre?: FenetreMedia, env?: EnvironnementCss): boolean {
  return !gereAnimationTimeline(env) && !prefereMouvementReduit(fenetre);
}

export type EtatEntete = 'haut' | 'defile';

/** La sentinelle (placée en haut de page) est visible tant que la page n'est pas défilée. */
export function etatEntete(sentinelleVisible: boolean): EtatEntete {
  return sentinelleVisible ? 'haut' : 'defile';
}
