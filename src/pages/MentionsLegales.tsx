/**
 * Gabarit « mentions légales » + crédits photos générés depuis contenu/medias.json
 * (ancre #credits-photos, décision de Jonathan). Propriétaire : front-html-css.
 */
import type { PageMentionsLegales } from '../contenu/types';
import { ANCRE_CREDITS } from '../routes';
import type { ContextePage } from '../serveur/contexte';
import { SectionNumerotee } from '../composants/blocs/Blocs';
import { sectionAffichable } from '../composants/commun/contenu';
import { Gabarit } from '../composants/mise-en-page/Gabarit';
import { lienExterne, texteRiche } from '../lib/texte-riche';

export function MentionsLegales({ ctx, page }: { ctx: ContextePage; page: PageMentionsLegales }) {
  const sections = page.sections.filter((s) => sectionAffichable(ctx, s));
  return (
    <Gabarit ctx={ctx}>
      <header className="page-tete">
        <div className="page-tete-corps">
          <h1>{page.titre}</h1>
          {page.chapo && <p className="chapo">{texteRiche(page.chapo)}</p>}
        </div>
      </header>
      <div className="rubrique-corps" data-mise="simple">
        <div className="contenu">
          {sections.map((s, i) => (
            <SectionNumerotee key={s.id} ctx={ctx} section={s} numero={i + 1} />
          ))}
          <section id={ANCRE_CREDITS} className="section" aria-labelledby={`titre-${ANCRE_CREDITS}`}>
            <header className="section-tete">
              <span className="num" aria-hidden="true">
                {String(sections.length + 1).padStart(2, '0')}
              </span>
              <h2 id={`titre-${ANCRE_CREDITS}`}>Crédits photos</h2>
            </header>
            <div className="section-corps">
              <ul className="credits">
                {ctx.site.medias.map((m) => (
                  <li key={m.id} id={`credit-${m.id}`}>
                    <p className="credit-titre">{m.titre}</p>
                    <p>
                      Photo : {m.auteur} · licence {lienExterne(m.licence, m.licenceUrl)} · source{' '}
                      {lienExterne('Wikimedia Commons', m.sourceUrl)}
                    </p>
                    {m.modifications && <p>Modifications : {m.modifications}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </Gabarit>
  );
}
