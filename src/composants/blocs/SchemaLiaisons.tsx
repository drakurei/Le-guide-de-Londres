/**
 * Schéma « aéroport → gare d'arrivée » : une frise en lignes dessinée pour ce guide (SVG en ligne).
 * Propriétaire : front-html-css. Aucune donnée en dur : tout vient du tableau comparatif de la page
 * (colonnes : aéroport, liaison, arrivée au centre, durée indicative), donc le schéma ne dit jamais autre chose que le tableau.
 * Classes CSS seulement (styles/composants/schema.css), aucun attribut `style`, aucune marque ni rond de réseau.
 * Pas d'échelle géographique : c'est une frise, pas une carte.
 */
import type { Bloc } from '../../contenu/types';
import { dateLongue } from '../commun/dates';

type Tableau = Extract<Bloc, { type: 'tableau' }>;

const LARGEUR = 360;
const HAUTEUR_LIGNE = 76;
const MARGE_HAUTE = 6;
const FLECHE = 12;

export function SchemaLiaisons({ tableau }: { tableau: Tableau }) {
  const lignes = tableau.lignes.filter((l) => l.length >= 4);
  if (lignes.length === 0) return null;
  const verif = tableau.verification;
  const date = verif.statut === 'verifie' ? verif.date : undefined;
  const hauteur = MARGE_HAUTE + lignes.length * HAUTEUR_LIGNE;
  const description = lignes.map((l) => `${l[0]}, ${l[1]}, jusqu’à ${l[2]}, ${l[3]}`).join(' ; ');

  return (
    <figure className="schema apparition">
      <svg
        className="schema-svg"
        viewBox={`0 0 ${LARGEUR} ${hauteur}`}
        role="img"
        aria-labelledby="schema-liaisons-titre schema-liaisons-desc"
        focusable="false"
      >
        <title id="schema-liaisons-titre">Des aéroports de Londres au centre : liaisons et durées indicatives</title>
        <desc id="schema-liaisons-desc">{`Frise sans échelle géographique. Une ligne par liaison : ${description}.`}</desc>
        {lignes.map((l, i) => {
          const y = MARGE_HAUTE + i * HAUTEUR_LIGNE;
          const yLigne = y + 38;
          return (
            <g key={i} className="schema-ligne-groupe">
              <text className="schema-aeroport" x={0} y={y + 18}>
                {l[0]}
              </text>
              <text className="schema-gare" x={LARGEUR} y={y + 18} textAnchor="end">
                {l[2]}
              </text>
              <rect className="schema-depart" x={0} y={yLigne - 5} width={10} height={10} />
              <line className="schema-trait" x1={10} y1={yLigne} x2={LARGEUR - FLECHE + 1} y2={yLigne} />
              <polygon className="schema-fleche" points={`${LARGEUR - FLECHE},${yLigne - 5} ${LARGEUR},${yLigne} ${LARGEUR - FLECHE},${yLigne + 5}`} />
              <text className="schema-trajet" x={LARGEUR / 2} y={y + 62} textAnchor="middle">
                {l[1]}
                <tspan className="schema-duree" dx={6}>
                  {`· ${l[3]}`}
                </tspan>
              </text>
              {i < lignes.length - 1 && <line className="schema-separation" x1={0} y1={y + HAUTEUR_LIGNE - 2} x2={LARGEUR} y2={y + HAUTEUR_LIGNE - 2} />}
            </g>
          );
        })}
      </svg>
      <figcaption className="legende-typo">
        Schéma dessiné pour ce guide, sans échelle géographique. Durées indicatives
        {date ? <>, vérifiées le {dateLongue(date)}</> : null}
        {' '}: le détail et les sources sont dans le tableau ci-dessus.
      </figcaption>
    </figure>
  );
}
