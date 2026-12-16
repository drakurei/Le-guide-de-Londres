/** Dates en français sans dépendre de la locale du poste (rendu identique partout). Propriétaire : front-html-css. */
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] as const;

/** « 2026-12-16 » devient « 16 décembre 2026 » (retourne la valeur d'origine si le format est inattendu). */
export function dateLongue(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const mois = MOIS[Number(m[2]) - 1];
  const jour = Number(m[3]);
  if (!mois) return iso;
  return `${jour === 1 ? '1er' : String(jour)} ${mois} ${m[1]}`;
}

/** Nom de domaine affiché à côté d'un lien externe (« gov.uk »). */
export function domaine(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
