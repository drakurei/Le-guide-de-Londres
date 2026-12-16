/**
 * Détection de prefers-reduced-motion. Propriétaire : front-js-ts.
 * La fenêtre est injectable pour les tests. Si la préférence ne peut pas être lue,
 * on la considère comme « mouvement réduit » (choix prudent : pas de défilement animé).
 */

export const REQUETE_MOUVEMENT_REDUIT = '(prefers-reduced-motion: reduce)';

export interface FenetreMedia {
  matchMedia?: (requete: string) => { matches: boolean };
}

export function prefereMouvementReduit(fenetre?: FenetreMedia): boolean {
  try {
    const f = fenetre ?? (typeof window === 'undefined' ? undefined : window);
    if (!f || typeof f.matchMedia !== 'function') return true;
    return f.matchMedia(REQUETE_MOUVEMENT_REDUIT).matches;
  } catch {
    return true;
  }
}

/** Valeur à passer à `behavior` pour scrollTo / scrollIntoView. */
export function comportementDefilement(fenetre?: FenetreMedia): 'auto' | 'smooth' {
  return prefereMouvementReduit(fenetre) ? 'auto' : 'smooth';
}
