/**
 * Icônes : un seul jeu (Lucide), une seule taille, un seul trait. Toutes décoratives (aria-hidden) :
 * le sens passe toujours par le texte voisin. Propriétaire : front-html-css.
 */
import { ArrowDown, ArrowRight, ArrowUp, Check, Menu, X, type LucideIcon } from 'lucide-react';

const TAILLE = 18;
const TRAIT = 1.5;

function icone(Composant: LucideIcon, nom: string) {
  function Icone() {
    return <Composant size={TAILLE} strokeWidth={TRAIT} aria-hidden="true" focusable="false" className={`icone icone-${nom}`} />;
  }
  return Icone;
}

export const IconeFleche = icone(ArrowRight, 'fleche');
export const IconeHaut = icone(ArrowUp, 'haut');
export const IconeBas = icone(ArrowDown, 'bas');
export const IconeCoche = icone(Check, 'coche');
export const IconeMenu = icone(Menu, 'menu');
export const IconeFermer = icone(X, 'fermer');
