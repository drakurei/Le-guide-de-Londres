/**
 * Choix de la section active du sommaire (logique pure). Propriétaire : front-js-ts.
 */

/**
 * @param ordre     identifiants des sections, dans l'ordre du document
 * @param visibles  identifiants actuellement dans la zone de lecture
 * @param precedent section active jusque-là (conservée si aucune n'est visible)
 */
export function choisirActif(
  ordre: readonly string[],
  visibles: ReadonlySet<string>,
  precedent: string | null,
): string | null {
  for (const id of ordre) {
    if (visibles.has(id)) return id;
  }
  return precedent !== null && ordre.includes(precedent) ? precedent : null;
}

/** Identifiant ciblé par un href d'ancre (« #meteo »), sinon null. Tolère l'encodage URL. */
export function idDepuisAncre(href: string | null): string | null {
  if (!href) return null;
  const i = href.indexOf('#');
  if (i === -1 || i === href.length - 1) return null;
  const brut = href.slice(i + 1);
  try {
    return decodeURIComponent(brut);
  } catch {
    return brut;
  }
}
