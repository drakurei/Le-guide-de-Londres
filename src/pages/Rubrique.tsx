/**
 * Gabarit « rubrique » (pages-piliers et sous-pages). Propriétaire : front-html-css.
 * En-tête de chapitre, sommaire latéral collant, sections numérotées avec marge de légendes,
 * index « Dans ce chapitre » (sous-pages qui ont du contenu) et suite de lecture.
 * Seules les sections affichables sont rendues, listées au sommaire et numérotées (commun/contenu.ts) :
 * jamais de boîte « en préparation ». En aperçu, une page sans aucun contenu l'indique d'une ligne de texte simple ;
 * en production, elle n'est pas générée.
 */
import type { PageRubrique } from '../contenu/types';
import { enfants, type IdRoute } from '../routes';
import { hrefInterne, type ContextePage } from '../serveur/contexte';
import { texteRiche } from '../lib/texte-riche';
import { SectionNumerotee } from '../composants/blocs/Blocs';
import { cibleAffichable, sectionAffichable } from '../composants/commun/contenu';
import { EntreeIndex } from '../composants/commun/EntreeIndex';
import { LienFleche } from '../composants/commun/Liens';
import { Gabarit } from '../composants/mise-en-page/Gabarit';
import { EnTeteRubrique } from '../composants/rubrique/EnTeteRubrique';
import { SommaireLateral } from '../composants/rubrique/SommaireLateral';

export function Rubrique({ ctx, page }: { ctx: ContextePage; page: PageRubrique }) {
  const sousPages = enfants(ctx.route.id as IdRoute).flatMap((r) => {
    const href = hrefInterne(ctx, r.id);
    return href === null || !cibleAffichable(ctx, r.id) ? [] : [{ route: r, href, page: ctx.site.pages.get(r.id as IdRoute)?.page }];
  });
  const suite = page.suite && cibleAffichable(ctx, page.suite.route) ? hrefInterne(ctx, page.suite.route) : null;
  const sections = page.sections.filter((s) => sectionAffichable(ctx, s));

  return (
    <Gabarit ctx={ctx}>
      <EnTeteRubrique ctx={ctx} page={page} />

      {/* Sans sommaire (moins de deux sections), une seule colonne : sinon le contenu tombe dans la colonne étroite. */}
      <div className="rubrique-corps" data-mise={sections.length < 2 ? 'simple' : undefined}>
        <SommaireLateral sections={sections} />
        <div className="contenu">
          {sections.map((s, i) => (
            <SectionNumerotee key={s.id} ctx={ctx} section={s} numero={i + 1} lettrine={i === 0} />
          ))}
          {sections.length === 0 && ctx.site.mode !== 'production' && (
            <p className="contenu-vide">Aucun contenu publiable sur cette page pour l’instant (visible en aperçu seulement).</p>
          )}
        </div>
      </div>

      {sousPages.length > 0 && (
        <nav className="dans-ce-chapitre" aria-labelledby="titre-dans-ce-chapitre">
          <h2 id="titre-dans-ce-chapitre">Les pages de ce chapitre</h2>
          <ol className="index">
            {sousPages.map(({ route, href, page: p }, i) => (
              <EntreeIndex key={route.id} numero={i + 1} href={href} titre={p?.titre ?? route.id}>
                {p?.chapo && <p>{texteRiche(p.chapo)}</p>}
              </EntreeIndex>
            ))}
          </ol>
        </nav>
      )}

      {page.suite && suite && (
        <p className="suite">
          <LienFleche href={suite}>{page.suite.libelle}</LienFleche>
        </p>
      )}
    </Gabarit>
  );
}
