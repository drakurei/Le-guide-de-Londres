/**
 * Sommaire final, composé comme la table des matières d'une revue : numéro, titre-lien, pointillés, nature de la cible.
 * Liste serrée, aucune carte, aucune image, aucune flèche. Le titre est le lien (souligné qui se trace).
 * Colonne de droite : « Page » (la cible est une page) ou « Section » (la cible est une ancre d'une page) : fait déduit
 * de la route, aucune pagination n'existe sur un site. Seules les entrées qui mènent à du contenu réel sont listées ;
 * sous deux entrées, le sommaire n'est pas rendu. Propriétaire : front-html-css.
 */
import type { Section } from '../../contenu/types';
import { hrefInterne, type ContextePage } from '../../serveur/contexte';
import { cibleAffichable } from '../commun/contenu';

const ENTREES_MINIMUM = 2;

export function IndexRubrique({ ctx, section }: { ctx: ContextePage; section: Section }) {
  const lignes = section.blocs.flatMap((b) => {
    if (b.type !== 'appel') return [];
    if (!cibleAffichable(ctx, b.route)) return [];
    const href = hrefInterne(ctx, b.route);
    if (!href) return [];
    return [{ titre: b.libelle, href, nature: b.route.includes('#') ? 'Section' : 'Page' }];
  });
  if (lignes.length < ENTREES_MINIMUM) return null;
  return (
    <section id={section.id} className="toc" aria-labelledby={`titre-${section.id}`}>
      <h2 id={`titre-${section.id}`} className="toc-titre apparition">
        {section.titre}
      </h2>
      <ol className="toc-liste apparition">
        {lignes.map((l, i) => (
          <li key={l.href} className="toc-ligne">
            <span className="toc-num" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <a className="toc-lien" href={l.href}>
              <span className="lien-trace">{l.titre}</span>
            </a>
            <span className="toc-pointilles" aria-hidden="true" />
            <span className="toc-nature" aria-hidden="true">→</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
