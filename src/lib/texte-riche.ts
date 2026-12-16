/**
 * Texte enrichi minimal → nœuds React. Propriétaire : front-js-ts (version S0 posée par referent-code).
 * Syntaxe : **gras**, *italique*, [libellé](cible). Jamais de HTML (React échappe tout le texte).
 * Cibles : https://… (lien externe annoncé), /chemin/ ou #ancre (internes). Toute autre cible
 * (javascript:, http:, mailto:…) est rendue en texte simple.
 */
import { createElement, type ReactNode } from 'react';

const MOTIF = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export const TEXTE_LIEN_EXTERNE = ' (lien externe, s’ouvre dans un nouvel onglet)';

export function lienExterne(libelle: ReactNode, url: string, cle?: string | number): ReactNode {
  return createElement(
    'a',
    { key: cle, href: url, target: '_blank', rel: 'noopener noreferrer', className: 'lien-externe' },
    libelle,
    createElement('span', { className: 'visuellement-masque' }, TEXTE_LIEN_EXTERNE),
  );
}

export function texteRiche(texte: string): ReactNode[] {
  const noeuds: ReactNode[] = [];
  let dernier = 0;
  let cle = 0;
  for (const m of texte.matchAll(MOTIF)) {
    const debut = m.index ?? 0;
    if (debut > dernier) noeuds.push(texte.slice(dernier, debut));
    const [brut, gras, italique, libelle, cible] = m;
    if (gras !== undefined) noeuds.push(createElement('strong', { key: cle++ }, gras));
    else if (italique !== undefined) noeuds.push(createElement('em', { key: cle++ }, italique));
    else if (libelle !== undefined && cible !== undefined) {
      if (cible.startsWith('https://')) noeuds.push(lienExterne(libelle, cible, cle++));
      else if (/^(\/[a-z0-9/#-]*|#[a-z0-9-]+)$/.test(cible)) noeuds.push(createElement('a', { key: cle++, href: cible }, libelle));
      else noeuds.push(libelle);
    } else noeuds.push(brut);
    dernier = debut + brut.length;
  }
  if (dernier < texte.length) noeuds.push(texte.slice(dernier));
  return noeuds;
}
