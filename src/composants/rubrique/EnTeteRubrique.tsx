/**
 * En-tête de chapitre : fil d'Ariane, folio, surtitre, H1, chapô, date de dernière vérification, photo d'entête.
 * Propriétaire : front-html-css.
 */
import type { PageRubrique } from '../../contenu/types';
import { ancetres, type IdRoute } from '../../routes';
import { hrefInterne, type ContextePage } from '../../serveur/contexte';
import { texteRiche } from '../../lib/texte-riche';
import { Tampon } from '../blocs/Tampon';
import { sectionAffichable } from '../commun/contenu';
import { dateLongue } from '../commun/dates';
import { PhotoMedia } from '../commun/PhotoMedia';
import { syntheseRubrique } from './enbref';

function titreDe(ctx: ContextePage, id: string): string {
  const p = ctx.site.pages.get(id as IdRoute)?.page;
  return id === 'accueil' ? 'Accueil' : (p?.titre ?? id);
}

export function EnTeteRubrique({ ctx, page }: { ctx: ContextePage; page: PageRubrique }) {
  const fil = ancetres(ctx.route.id as IdRoute);
  const folio = /(\d+)/.exec(page.surtitre ?? '')?.[1];
  const sections = page.sections.filter((s) => sectionAffichable(ctx, s));
  const synthese = sections.length > 0 ? syntheseRubrique(page, sections) : null;
  // Tampon : seulement si une date de vérification est affichée ET qu'une donnée est réellement « verifie ».
  const tampon = page.miseAJour && synthese?.aDonneeVerifiee ? page.miseAJour : undefined;
  return (
    <header className="page-tete" data-photo={page.photoEntete ? 'oui' : undefined}>
      <div className="page-tete-corps">
        <nav className="fil" aria-label="Fil d’Ariane">
          <ol>
            {fil.map((r, i) =>
              i === fil.length - 1 ? (
                <li key={r.id} aria-current="page">
                  {titreDe(ctx, r.id)}
                </li>
              ) : (
                <li key={r.id}>
                  <a href={hrefInterne(ctx, r.id) ?? r.chemin}>{titreDe(ctx, r.id)}</a>
                </li>
              ),
            )}
          </ol>
        </nav>
        {folio && (
          <p className="folio" aria-hidden="true">
            {folio.padStart(2, '0')}
          </p>
        )}
        {page.surtitre && <p className="surtitre">{page.surtitre}</p>}
        <h1>{page.titre}</h1>
        {page.chapo && <p className="chapo">{texteRiche(page.chapo)}</p>}
        {synthese && (
          <aside className="en-bref" aria-label="En bref">
            <p className="etiquette">En bref</p>
            <dl>
              <dt>Lecture</dt>
              <dd>environ {synthese.minutes}{' '}min</dd>
              <dt>Vérification</dt>
              <dd>
                {tampon ? (
                  <>
                    le <time dateTime={tampon}>{dateLongue(tampon)}</time>
                  </>
                ) : (
                  'à confirmer sur les sources officielles'
                )}
              </dd>
              {synthese.sources.length > 0 && (
                <>
                  <dt>Sources</dt>
                  <dd>{synthese.sources.join(', ')}</dd>
                </>
              )}
            </dl>
          </aside>
        )}
        {tampon ? (
          <div className="page-tete-tampon">
            <Tampon date={tampon} />
          </div>
        ) : (
          page.miseAJour && (
            <p className="mise-a-jour">
              Dernière vérification{' '}: <time dateTime={page.miseAJour}>{dateLongue(page.miseAJour)}</time>
            </p>
          )
        )}
      </div>
      {page.photoEntete && <PhotoMedia ctx={ctx} media={page.photoEntete} role="entete" />}
    </header>
  );
}
