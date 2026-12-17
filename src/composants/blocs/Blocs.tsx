/**
 * Aiguilleur des blocs de contenu + section numérotée. Propriétaire : front-html-css.
 * Classes sémantiques seulement, aucun style en ligne. Les données « à vérifier » n'arrivent ici qu'en dev
 * et en aperçu (filtrées en production par le chargeur) ; elles portent une mention discrète, jamais une boîte vide.
 * Une section ou un renvoi sans contenu réel n'est pas rendu (voir commun/contenu.ts).
 * Hooks d'animation de design-ui : .apparition sur les blocs posés (encadré, repères, tableau, tête de section).
 */
import type { ReactNode } from 'react';
import type { Bloc, Section } from '../../contenu/types';
import { type ContextePage, hrefInterne } from '../../serveur/contexte';
import { lienExterne, texteRiche } from '../../lib/texte-riche';
import { Checklist } from '../commun/Checklist';
import { blocAffichable, cibleAffichable, sectionAffichable } from '../commun/contenu';
import { dateLongue, domaine } from '../commun/dates';
import { LienFleche } from '../commun/Liens';
import { PhotoMedia } from '../commun/PhotoMedia';
import type { IdRoute } from '../../routes';
import { SchemaLiaisons } from './SchemaLiaisons';
import { Tampon } from './Tampon';

type BlocTableau = Extract<Bloc, { type: 'tableau' }>;

/** Premier tableau de la page courante : c'est lui qui nourrit le schéma de la section `schema-liaisons`. */
function tableauDeLaPage(ctx: ContextePage): BlocTableau | undefined {
  const page = ctx.site.pages.get(ctx.route.id as IdRoute)?.page;
  for (const s of page?.sections ?? []) {
    for (const b of s.blocs) if (b.type === 'tableau') return b;
  }
  return undefined;
}

const ETIQUETTES_ENCADRE = {
  officiel: 'Info officielle',
  'a-confirmer': 'À confirmer avant ton départ',
  conseil: 'Conseil',
  exemple: 'Exemple',
} as const;

/** Cellule de montant seul : alignée à droite, chiffres tabulaires (une durée ou une phrase reste à gauche). */
const MONTANT = /^(?:[£€][\d\s.,]+|[\d\s.,]+[£€])$/;
const TIRET = /^[—–-]$/;

/** Un tiret (« sans objet ») suit l'alignement de sa colonne : à droite seulement si elle contient des montants. */
function celluleNumerique(lignes: string[][], cellule: string, colonne: number): boolean {
  const texte = cellule.trim();
  return MONTANT.test(texte) || (TIRET.test(texte) && lignes.some((l) => MONTANT.test((l[colonne] ?? '').trim())));
}

function estAVerifier(bloc: Bloc): boolean {
  return 'verification' in bloc && bloc.verification?.statut === 'a-verifier';
}

function MentionAVerifier({ bloc, children }: { bloc: Bloc; children: ReactNode }) {
  if (!estAVerifier(bloc)) return <>{children}</>;
  return (
    <div className="donnee-a-verifier" data-statut="a-verifier">
      <p className="mention-a-verifier">À vérifier avant publication</p>
      {children}
    </div>
  );
}

function UnBloc({ ctx, bloc, lettrine = false }: { ctx: ContextePage; bloc: Bloc; lettrine?: boolean }): ReactNode {
  switch (bloc.type) {
    case 'paragraphe':
      return <p className={lettrine ? 'lettrine' : undefined}>{texteRiche(bloc.texte)}</p>;
    case 'liste': {
      const items = bloc.elements.map((e, i) => <li key={i}>{texteRiche(e)}</li>);
      return bloc.ordonnee ? <ol>{items}</ol> : <ul>{items}</ul>;
    }
    case 'encadre': {
      const verif = bloc.verification;
      const date = bloc.variante === 'officiel' && verif?.statut === 'verifie' ? verif.date : undefined;
      return (
        <div className="encadre apparition" data-variante={bloc.variante} role="note">
          <div className="encadre-tete">
            <p className="encadre-etiquette">{bloc.etiquette ?? ETIQUETTES_ENCADRE[bloc.variante]}</p>
            {bloc.variante === 'officiel' && date && (
              <p className="encadre-date">
                Vérifié le <time dateTime={date}>{dateLongue(date)}</time>
              </p>
            )}
          </div>
          <div className="encadre-corps">
            {bloc.blocs.map((b, i) => (
              <UnBloc key={i} ctx={ctx} bloc={b} />
            ))}
          </div>
          {bloc.liens && bloc.liens.length > 0 && (
            <ul className="encadre-liens">
              {bloc.liens.map((l) => (
                <li key={l.url}>
                  {lienExterne(l.libelle, l.url)} <span className="domaine">{domaine(l.url)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    }
    case 'mini-grille':
      return (
        <div className="mini-grille apparition">
          {bloc.elements.map((e, i) => (
            <div key={i} className="mini-grille-item">
              <h3>{e.titre}</h3>
              <p>{texteRiche(e.texte)}</p>
            </div>
          ))}
        </div>
      );
    case 'tableau': {
      const large = bloc.entetes.length >= 4;
      const defilant = large ? { role: 'region', 'aria-label': bloc.legende, tabIndex: 0 } : {};
      const verif = bloc.verification;
      const date = verif.statut === 'verifie' ? verif.date : undefined;
      return (
        <div className="tableau-bloc apparition">
          <div className="tableau" data-defilant={large ? 'oui' : undefined} data-empile={large ? 'oui' : undefined} {...defilant}>
            <table>
              <caption>{bloc.legende}</caption>
              <thead>
                <tr>
                  {bloc.entetes.map((e, j) => (
                    <th key={j} scope="col">
                      {e}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bloc.lignes.map((ligne, i) => (
                  <tr key={i}>
                    {ligne.map((c, j) =>
                      j === 0 ? (
                        <th key={j} scope="row">
                          {c}
                        </th>
                      ) : (
                        <td key={j} data-label={bloc.entetes[j]} data-num={celluleNumerique(bloc.lignes, c, j) ? 'oui' : undefined}>
                          {c}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="tableau-pied">
            <p className="tableau-note">
              Valeurs indicatives, vérifie sur le site officiel
              {bloc.source && <>{' '}: {lienExterne(bloc.source.libelle, bloc.source.url)}</>}.
            </p>
            {date && <Tampon date={date} source={verif.source} />}
          </div>
        </div>
      );
    }
    case 'photo':
      return <PhotoMedia ctx={ctx} media={bloc.media} legende={bloc.legende} />;
    case 'checklist':
      return <Checklist ctx={ctx} />;
    case 'appel': {
      const href = cibleAffichable(ctx, bloc.route) ? hrefInterne(ctx, bloc.route) : null;
      return href ? (
        <p className="appel">
          <LienFleche href={href}>{bloc.libelle}</LienFleche>
        </p>
      ) : null;
    }
  }
}

/**
 * Rend une suite de blocs. `lettrine` : le premier bloc, s'il est un paragraphe vérifié, reçoit la lettrine
 * (une seule par page ; le CSS de design-ui la dessine).
 */
export function Blocs({ ctx, blocs, lettrine = false }: { ctx: ContextePage; blocs: Bloc[]; lettrine?: boolean }) {
  return (
    <>
      {blocs.map((b, i) =>
        blocAffichable(ctx, b) ? (
          <MentionAVerifier key={i} bloc={b}>
            <UnBloc ctx={ctx} bloc={b} lettrine={lettrine && i === 0 && b.type === 'paragraphe' && !estAVerifier(b)} />
          </MentionAVerifier>
        ) : null,
      )}
    </>
  );
}

export function SectionNumerotee({
  ctx,
  section,
  numero,
  lettrine = false,
}: {
  ctx: ContextePage;
  section: Section;
  numero: number;
  lettrine?: boolean;
}) {
  if (!sectionAffichable(ctx, section)) return null;
  const tableauSchema = section.id === 'schema-liaisons' ? tableauDeLaPage(ctx) : undefined;
  return (
    <section id={section.id} className="section" aria-labelledby={`titre-${section.id}`}>
      <header className="section-tete apparition">
        <span className="num" aria-hidden="true">
          {String(numero).padStart(2, '0')}
        </span>
        <h2 id={`titre-${section.id}`}>{section.titre}</h2>
        {section.resume && <p className="resume">{texteRiche(section.resume)}</p>}
      </header>
      <div className="section-corps lecture">
        <Blocs ctx={ctx} blocs={section.blocs} lettrine={lettrine} />
        {tableauSchema && <SchemaLiaisons tableau={tableauSchema} />}
      </div>
    </section>
  );
}
