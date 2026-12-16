/**
 * Composant <Photo> : image responsive en <picture> (AVIF, WebP, JPEG), avec recadrage portrait
 * sur mobile (art direction), légende et crédit accessibles.
 * Propriétaire : images. Props typées ; aucune lecture de fichier ; aucun attribut style.
 */
import { hrefInterne, type ContextePage } from '../../serveur/contexte';
import type { ImageRendue, VarianteImage } from './manifeste';

export type RoleImage = 'couverture' | 'entete' | 'bloc';

/** Largeur d'affichage approximative par rôle (attribut sizes). */
const TAILLES: Record<RoleImage, string> = {
  couverture: '100vw',
  entete: '100vw',
  bloc: '(min-width: 60rem) 60rem, 100vw',
};

/** Sous 720 px : recadrage portrait 4:5 (point de rupture du sommaire mobile). */
const MEDIA_MOBILE = '(max-width: 719px)';
const TAILLE_MOBILE = '100vw';

function srcSet(variantes: VarianteImage[]): string {
  return variantes.map((v) => `${v.url} ${v.largeur}w`).join(', ');
}

/** Variante la plus proche de `cible` sans être plus petite si possible (liste triée croissante). */
function plusProche(variantes: VarianteImage[], cible: number): VarianteImage | undefined {
  return variantes.find((v) => v.largeur >= cible) ?? variantes[variantes.length - 1];
}

export interface PhotoProps {
  ctx: ContextePage;
  image: ImageRendue;
  /** Détermine le chargement : couverture et entête sont au-dessus de la ligne de flottaison (non lazy). */
  role?: RoleImage;
  /** Légende propre à l'emplacement (bloc photo) ; à défaut, la légende de contenu/medias.json. */
  legende?: string;
}

export function Photo({ ctx, image, role = 'bloc', legende }: PhotoProps) {
  const principale = role !== 'bloc';
  const { paysage, portrait } = image.recadrages;
  const texteLegende = legende ?? image.legende;
  const alt = image.decorative ? '' : image.alt;
  const lienCredits = hrefInterne(ctx, `mentions-legales#credit-${image.id}`);
  const img = plusProche(paysage.jpeg, 1200);

  return (
    <figure className={`photo photo-${role}`}>
      <picture>
        <source media={MEDIA_MOBILE} type="image/avif" srcSet={srcSet(portrait.avif)} sizes={TAILLE_MOBILE} />
        <source media={MEDIA_MOBILE} type="image/webp" srcSet={srcSet(portrait.webp)} sizes={TAILLE_MOBILE} />
        <source media={MEDIA_MOBILE} srcSet={srcSet(portrait.jpeg)} sizes={TAILLE_MOBILE} />
        <source type="image/avif" srcSet={srcSet(paysage.avif)} sizes={TAILLES[role]} />
        <source type="image/webp" srcSet={srcSet(paysage.webp)} sizes={TAILLES[role]} />
        <img
          src={img?.url}
          srcSet={srcSet(paysage.jpeg)}
          sizes={TAILLES[role]}
          width={paysage.largeur}
          height={paysage.hauteur}
          alt={alt}
          loading={principale ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={principale ? 'high' : 'auto'}
        />
      </picture>
      <figcaption>
        {texteLegende && <span className="photo-legende">{texteLegende}</span>}{' '}
        <span className="photo-credit">{image.credit}</span>{' '}
        <span className="photo-mention">{image.mention}</span>
        {lienCredits && (
          <>
            {' '}
            <a className="photo-lien-credits" href={lienCredits}>
              Crédits
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}

/**
 * Emplacement sans photo (ex. Oyster, Tube, Heathrow : pas de photo libre retenue).
 * Aucune image inventée : une case vide sobre, le titre de l'entrée étant porté par le texte.
 */
export function EmplacementSansPhoto({ role = 'bloc' }: { role?: RoleImage }) {
  return <div className={`photo-emplacement photo-${role}`} aria-hidden="true" />;
}
