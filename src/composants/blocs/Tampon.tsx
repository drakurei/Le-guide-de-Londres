/**
 * Tampon de vérification : rectangle à double filet « Vérifié le … ». Propriétaire : front-html-css.
 * À n'afficher que pour une donnée dont la vérification est `verifie` (date réelle) : l'appelant en répond.
 * Aucun rond, aucune barre : pas de ressemblance avec la marque d'un réseau de transport.
 */
import { dateLongue, domaine } from '../commun/dates';

export function Tampon({ date, source }: { date: string; source?: string }) {
  return (
    <p className="tampon chiffres-tableau">
      <span className="tampon-ligne">
        Vérifié le <time dateTime={date}>{dateLongue(date)}</time>
      </span>
      {source && <span className="tampon-source">Source{' '}: {domaine(source)}</span>}
    </p>
  );
}
