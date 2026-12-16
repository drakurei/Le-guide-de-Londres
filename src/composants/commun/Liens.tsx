/**
 * Boutons et liens à flèche. Propriétaire : front-html-css.
 * Un seul bouton plein (rouge) par écran ; le reste est lien texte ou bouton à contour.
 * Hooks d'animation de design-ui : .bouton-action, .bouton-fleche, .balayage (bouton plein : le fond de survol balaie).
 */
import type { ReactNode } from 'react';
import { IconeFleche } from './Icones';

export function Bouton({ href, variante = 'plein', children }: { href: string; variante?: 'plein' | 'contour'; children: ReactNode }) {
  return (
    <a className={variante === 'plein' ? 'bouton bouton-action balayage' : 'bouton bouton-action'} data-variante={variante} href={href}>
      <span>{children}</span>
      <span className="bouton-fleche">
        <IconeFleche />
      </span>
    </a>
  );
}

export function LienFleche({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="lien-fleche" href={href}>
      <span>{children}</span>
      <IconeFleche />
    </a>
  );
}
