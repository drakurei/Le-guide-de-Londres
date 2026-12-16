/**
 * Page introuvable (dist/404.html, toujours noindex). Propriétaire : front-html-css.
 * Texte repris de la direction artistique v2 §6.2.
 */
import type { ContextePage } from '../serveur/contexte';
import { LienFleche } from '../composants/commun/Liens';
import { Gabarit } from '../composants/mise-en-page/Gabarit';

export function Page404({ ctx }: { ctx: ContextePage }) {
  return (
    <Gabarit ctx={ctx}>
      <header className="page-tete" data-page="introuvable">
        <div className="page-tete-corps">
          <p className="folio" aria-hidden="true">
            404
          </p>
          <h1>Cette page n’existe pas, ou plus.</h1>
          <p className="chapo">
            <LienFleche href="/">Reviens au sommaire</LienFleche>
          </p>
        </div>
      </header>
    </Gabarit>
  );
}
