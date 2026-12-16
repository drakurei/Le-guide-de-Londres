/**
 * Interlude plein écran (Tower Bridge à l'heure bleue) : la photo occupe toute la page, sans texte posé dessus.
 * Légende italique et crédit tiennent dans un bloc nuit plein collé au coin bas-droit (composition propre, distincte du
 * chapitre 01 : pas de plaque papier, pas de numéro). Données : premier bloc `photo` de la section.
 * Hook d'animation de design-ui : .apparition-image (second et dernier grand visuel de la page, jamais l'image LCP).
 * Propriétaire : front-html-css.
 */
import type { Section } from '../../contenu/types';
import type { ContextePage } from '../../serveur/contexte';
import { imageDe } from '../commun/images';
import { PhotoMedia } from '../commun/PhotoMedia';

export function Interlude({ ctx, section }: { ctx: ContextePage; section: Section }) {
  const photo = section.blocs.find((b) => b.type === 'photo');
  if (!photo || photo.type !== 'photo' || !imageDe(photo.media)) return null;
  return (
    <section id={section.id} className="interlude" aria-label={section.titre}>
      <div className="interlude-image apparition-image">
        <PhotoMedia ctx={ctx} media={photo.media} legende={photo.legende} />
      </div>
    </section>
  );
}
