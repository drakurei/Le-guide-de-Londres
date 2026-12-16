/**
 * « Au sommaire de ce numéro » : un chapitre = une page plein écran (min-block-size 100svh) à la composition propre,
 * jamais le même gabarit deux fois.
 *  - chapitre avec photo (« photo ») : photo plein cadre, texte dans une plaque papier décalée qui chevauche la photo,
 *    numéro en grand dans la marge verticale de la plaque ;
 *  - chapitre sans photo (« nuit ») : fond nuit, composition typographique, filet horizontal de ligne de transport
 *    dessiné en SVG maison (aucune marque, aucun rond de métro, aucune couleur de réseau), numéro géant, titre display.
 * Le gabarit découle des données : une photo absente du manifeste ne laisse jamais de cadre vide.
 * Le titre du chapitre EST le lien (souligné qui se trace) : pas de « Lire le chapitre ».
 * Les titres viennent des blocs `appel` de la section ; chapô, numéro et photo viennent de la page ciblée.
 * Une page non publiée ou sans contenu n'est pas listée.
 * Hooks d'animation de design-ui : .apparition (texte), .apparition-image (la photo du chapitre).
 * Propriétaire : front-html-css.
 */
import type { Bloc, Section } from '../../contenu/types';
import type { IdRoute } from '../../routes';
import { hrefInterne, type ContextePage } from '../../serveur/contexte';
import { texteRiche } from '../../lib/texte-riche';
import { cibleAffichable } from '../commun/contenu';
import { imageDe } from '../commun/images';
import { PhotoMedia } from '../commun/PhotoMedia';

interface Entree {
  titre: string;
  href: string;
  chapo?: string;
  folio?: string;
  media?: string;
}

function entrees(ctx: ContextePage, blocs: Bloc[]): Entree[] {
  const sortie: Entree[] = [];
  for (const b of blocs) {
    if (b.type !== 'appel') continue;
    if (!cibleAffichable(ctx, b.route)) continue;
    const href = hrefInterne(ctx, b.route);
    if (!href) continue;
    const id = (b.route.split('#')[0] ?? '') as IdRoute;
    const page = ctx.site.pages.get(id)?.page;
    const rubrique = page && page.gabarit === 'rubrique' ? page : undefined;
    const folio = /(\d+)/.exec(rubrique?.surtitre ?? '')?.[1];
    const media = rubrique?.photoEntete;
    sortie.push({
      titre: b.libelle,
      href,
      chapo: rubrique?.chapo,
      folio: folio ? folio.padStart(2, '0') : undefined,
      media: media && imageDe(media) ? media : undefined,
    });
  }
  return sortie;
}

/**
 * Filet de ligne de transport : un trait, une voie de garage, des arrêts. Dessin décoratif (aria-hidden), propre au
 * site : ni cocarde, ni couleur de réseau. Le trait est coupé à droite et à gauche par le cadre (slice) sur mobile.
 */
function LigneTransport() {
  return (
    <svg className="ligne-transport" viewBox="0 0 1200 48" preserveAspectRatio="xMinYMid slice" aria-hidden="true" focusable="false">
      <path className="ligne-transport-voie" d="M0 28 H1200" />
      <path className="ligne-transport-voie" d="M470 28 L500 10 H760 L790 28" />
      <g className="ligne-transport-arrets">
        <circle cx="60" cy="28" r="7" />
        <circle cx="270" cy="28" r="7" />
        <circle cx="470" cy="28" r="7" />
        <circle cx="630" cy="10" r="7" />
        <circle cx="790" cy="28" r="7" />
        <circle cx="990" cy="28" r="7" />
      </g>
      <path className="ligne-transport-terminus" d="M1150 14 V42" />
    </svg>
  );
}

export function Chapitres({ ctx, section }: { ctx: ContextePage; section: Section }) {
  const liste = entrees(ctx, section.blocs);
  if (liste.length === 0) return null;
  return (
    <section id={section.id} className="chapitres" aria-labelledby={`titre-${section.id}`}>
      <h2 id={`titre-${section.id}`} className="visuellement-masque">
        {section.titre}
      </h2>
      {liste.map((e, i) => {
        const folio = e.folio ?? String(i + 1).padStart(2, '0');
        const idTitre = `chapitre-${folio}`;
        const lien = (
          <h3 id={idTitre}>
            <a className="chapitre-lien" href={e.href}>
              <span className="lien-trace">{e.titre}</span>
            </a>
          </h3>
        );
        if (e.media) {
          return (
            <article key={e.href} className="chapitre" data-composition="photo" aria-labelledby={idTitre}>
              <div className="chapitre-image apparition-image">
                <PhotoMedia ctx={ctx} media={e.media} legende="" />
              </div>
              <div className="chapitre-plaque apparition">
                <p className="chapitre-numero" aria-hidden="true">
                  {folio}
                </p>
                <div className="chapitre-texte">
                  {lien}
                  {e.chapo && <p className="chapitre-chapo">{texteRiche(e.chapo)}</p>}
                </div>
              </div>
            </article>
          );
        }
        return (
          <article key={e.href} className="chapitre" data-composition="nuit" aria-labelledby={idTitre}>
            <p className="chapitre-numero apparition" aria-hidden="true">
              {folio}
            </p>
            <LigneTransport />
            <div className="chapitre-texte apparition">
              {lien}
              {e.chapo && <p className="chapitre-chapo">{texteRiche(e.chapo)}</p>}
            </div>
          </article>
        );
      })}
    </section>
  );
}
