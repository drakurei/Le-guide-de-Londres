/**
 * Sommaire de la page : colonne collante à partir de 60 rem, <details> « Dans ce chapitre » en dessous.
 * Balisage conforme à docs/CLIENT.md §4 : <nav class="sommaire" data-sommaire> ; le script pose
 * aria-current="location" et data-actif="true" sur le lien de la section lue. Propriétaire : front-html-css.
 */
import type { Section } from '../../contenu/types';

export function SommaireLateral({ sections }: { sections: Section[] }) {
  if (sections.length < 2) return null;
  return (
    <aside className="sommaire-lateral">
      <details className="sommaire-details">
        <summary>Dans ce chapitre</summary>
        <nav className="sommaire" data-sommaire aria-label="Sommaire de la page">
          <ol>
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  <span className="sommaire-num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {s.titre}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
    </aside>
  );
}
