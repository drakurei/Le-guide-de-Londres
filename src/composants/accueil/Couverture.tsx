/**
 * Couverture de l'accueil, composée comme une couverture de revue :
 *  - la photo (Westminster au crépuscule) occupe tout le haut ; le titre pose sur l'eau, pas sur le palais ;
 *  - un seul voile (dégradé) : voir styles/pages/accueil.css ;
 *  - le titre est découpé en mots côté serveur (`h1[data-mots] > span.mot`, une vraie espace entre deux mots) :
 *    le script de front-js-ts ajoute `.est-compose` et design-ui fait monter les mots (docs/DESIGN-JETONS.md) ;
 *  - bandeau de numéro en pied de couverture, puis crédit de la photo sur UNE ligne discrète.
 * Le crédit est composé ici d'après contenu/medias.json (auteur, licence, source) : le figcaption de <Photo>,
 * plus long, est masqué par le CSS sur la couverture. Aucune donnée inventée.
 * Propriétaire : front-html-css.
 */
import { Fragment } from 'react';
import type { PageAccueil } from '../../contenu/types';
import { hrefInterne, type ContextePage } from '../../serveur/contexte';
import { lienExterne, texteRiche } from '../../lib/texte-riche';
import { dateLongue } from '../commun/dates';
import { IconeBas } from '../commun/Icones';
import { Bouton, LienFleche } from '../commun/Liens';
import { PhotoMedia } from '../commun/PhotoMedia';

/** Numéro du guide (espace insécable). Concept éditorial de la direction V3 : un « numéro » daté et vérifié. */
const NUMERO = 'N° 1';

function CreditPhoto({ ctx, page }: { ctx: ContextePage; page: PageAccueil }) {
  const media = page.photoCouverture ? ctx.site.mediasParId.get(page.photoCouverture) : undefined;
  if (!media) return null;
  const lienCredits = hrefInterne(ctx, `mentions-legales#credit-${media.id}`);
  return (
    <p className="couverture-credit">
      Photo : © {media.auteur} · {lienExterne(media.licence, media.licenceUrl)} · {lienExterne('Wikimedia Commons', media.sourceUrl)}
      {media.modifications && ' · image modifiée'}
      {lienCredits && (
        <>
          {' · '}
          <a href={lienCredits}>Crédits</a>
        </>
      )}
    </p>
  );
}

export function Couverture({ ctx, page }: { ctx: ContextePage; page: PageAccueil }) {
  const hrefPreparer = hrefInterne(ctx, 'preparer-son-voyage');
  const hrefTransports = hrefInterne(ctx, 'transports');
  const mots = page.titre.split(/\s+/).filter((m) => m.length > 0);
  const premiereSection = page.sections[0]?.id;
  return (
    <section className="couverture" aria-labelledby="titre-page">
      <div className="couverture-image">
        {page.photoCouverture && <PhotoMedia ctx={ctx} media={page.photoCouverture} role="couverture" legende="" />}
      </div>

      <div className="couverture-texte entree">
        <h1 id="titre-page" className="titre-display" data-mots>
          {mots.map((mot, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="mot">{mot}</span>
            </Fragment>
          ))}
        </h1>
        {page.chapo && <p className="chapo">{texteRiche(page.chapo)}</p>}
        {(hrefPreparer || hrefTransports) && (
          <div className="couverture-actions">
            {hrefPreparer && <Bouton href={hrefPreparer}>Préparer mon voyage</Bouton>}
            {hrefTransports && <LienFleche href={hrefTransports}>Voir les transports</LienFleche>}
          </div>
        )}
      </div>

      <div className="couverture-pied">
        <div className="couverture-bandeau">
          <p className="couverture-numero etiquette">{NUMERO}</p>
          {page.etiquette && <p className="couverture-chapitres etiquette">{page.etiquette}</p>}
          {page.miseAJour && (
            <p className="couverture-verifie etiquette">
              Vérifié le <time dateTime={page.miseAJour}>{dateLongue(page.miseAJour)}</time>
            </p>
          )}
          {premiereSection && (
            <a className="couverture-defiler etiquette" href={`#${premiereSection}`}>
              <span>Lire</span>
              <IconeBas />
            </a>
          )}
        </div>
        <CreditPhoto ctx={ctx} page={page} />
      </div>
    </section>
  );
}
