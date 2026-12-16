/**
 * Logique pure de la checklist (sans DOM). Propriétaire : front-js-ts.
 * Format mémorisé : tableau JSON d'identifiants de cases cochées, sous la clé
 * `londres:checklist:<id de la checklist>`. Aucune donnée personnelle.
 */
import type { StockageSur } from './stockage';

export function cleChecklist(id: string): string {
  return `londres:checklist:${id}`;
}

/**
 * Lit les cases cochées mémorisées. Ignore tout ce qui n'est pas un identifiant connu
 * (données corrompues, case supprimée du contenu) et les doublons.
 */
export function lireCochees(stockage: StockageSur, id: string, idsConnus: readonly string[]): string[] {
  const brut = stockage.lire(cleChecklist(id));
  if (brut === null) return [];
  let valeur: unknown;
  try {
    valeur = JSON.parse(brut);
  } catch {
    return [];
  }
  if (!Array.isArray(valeur)) return [];
  const connus = new Set(idsConnus);
  const vus = new Set<string>();
  for (const v of valeur) {
    if (typeof v === 'string' && connus.has(v)) vus.add(v);
  }
  return idsConnus.filter((i) => vus.has(i));
}

/** Mémorise les cases cochées ; une liste vide supprime la clé. Renvoie vrai si réussi. */
export function ecrireCochees(stockage: StockageSur, id: string, cochees: readonly string[]): boolean {
  const cle = cleChecklist(id);
  if (cochees.length === 0) return stockage.supprimer(cle);
  return stockage.ecrire(cle, JSON.stringify([...new Set(cochees)]));
}

/** « x sur y », avec x borné entre 0 et y. */
export function libelleCompteur(cochees: number, total: number): string {
  const t = Math.max(0, Math.trunc(total));
  const c = Math.min(Math.max(0, Math.trunc(cochees)), t);
  return `${c} sur ${t}`;
}
