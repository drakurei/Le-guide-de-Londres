/** Une entrée d'index (numéro, titre-lien, chapô, flèche). Propriétaire : front-html-css. */
import type { ReactNode } from 'react';
import { IconeFleche } from './Icones';

export function EntreeIndex({ numero, href, titre, children }: { numero: number; href: string; titre: string; children?: ReactNode }) {
  return (
    <li className="index-entree">
      <span className="index-num" aria-hidden="true">
        {String(numero).padStart(2, '0')}
      </span>
      <div className="index-texte">
        <a className="index-lien" href={href}>
          {titre}
        </a>
        {children}
      </div>
      <span className="index-fleche" aria-hidden="true">
        <IconeFleche />
      </span>
    </li>
  );
}
