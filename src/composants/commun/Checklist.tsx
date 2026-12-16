/**
 * Checklist à cocher : vraies cases natives (<input type="checkbox">), groupes titrés, compteur annoncé en aria-live.
 * Balisage conforme à docs/CLIENT.md §2 : `data-checklist`, `data-case`, `data-checklist-compteur`,
 * `data-checklist-reinit` (hidden), `data-checklist-sans-memoire` (hidden). Le contenu est complet sans script.
 * En production, les éléments « à vérifier » sont retirés (même règle que les blocs).
 * Propriétaire : front-html-css.
 */
import { texteRiche } from '../../lib/texte-riche';
import type { ContextePage } from '../../serveur/contexte';

/** Identifiant stable de la liste (clé de mémorisation) : ne pas le changer après publication. */
const ID_CHECKLIST = 'voyage';

export function Checklist({ ctx }: { ctx: ContextePage }) {
  const production = ctx.site.mode === 'production';
  const groupes = ctx.site.checklist.groupes
    .map((g) => ({ ...g, elements: g.elements.filter((e) => !(production && e.verification?.statut === 'a-verifier')) }))
    .filter((g) => g.elements.length > 0);
  const total = groupes.reduce((n, g) => n + g.elements.length, 0);
  if (total === 0) return null;

  return (
    <section className="checklist" data-checklist={ID_CHECKLIST} aria-label="Checklist du voyage">
      <p className="checklist-progression" aria-live="polite" aria-atomic="true">
        Cases cochées : <span data-checklist-compteur>{`0 sur ${total}`}</span>
      </p>
      {groupes.map((g) => (
        <fieldset key={g.id} className="checklist-groupe" data-groupe={g.id}>
          <legend>{g.titre}</legend>
          <ul>
            {g.elements.map((e) => {
              const id = `case-${e.id}`;
              const aVerifier = e.verification?.statut === 'a-verifier';
              return (
                <li key={e.id}>
                  <input type="checkbox" id={id} data-case={e.id} />
                  <label htmlFor={id}>{texteRiche(e.libelle)}</label>
                  {aVerifier && <span className="mention-a-verifier">À vérifier avant publication</span>}
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
      <div className="checklist-actions">
        <button type="button" className="checklist-reinit" data-checklist-reinit hidden>
          Tout décocher
        </button>
      </div>
      <p className="checklist-sans-memoire" data-checklist-sans-memoire hidden>
        Ton navigateur ne mémorise pas la progression sur cet appareil.
      </p>
    </section>
  );
}
