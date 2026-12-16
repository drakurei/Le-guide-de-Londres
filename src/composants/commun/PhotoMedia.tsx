/**
 * Photo d'après son id de média : <Photo> du spécialiste images si l'image est dans le manifeste,
 * sinon rien (aucune image inventée). Propriétaire : front-html-css.
 */
import type { ContextePage } from '../../serveur/contexte';
import { Photo, type RoleImage } from '../medias/Photo';
import { imageDe } from './images';

export function PhotoMedia({ ctx, media, role = 'bloc', legende }: { ctx: ContextePage; media: string; role?: RoleImage; legende?: string }) {
  const image = imageDe(media);
  if (!image) return null;
  return <Photo ctx={ctx} image={image} role={role} legende={legende} />;
}
