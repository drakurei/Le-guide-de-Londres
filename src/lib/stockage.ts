/**
 * Stockage local sûr. Propriétaire : front-js-ts.
 * localStorage peut être absent, bloqué (navigation privée, réglages, iframe) ou plein :
 * rien ici ne lève d'exception, tout échec est signalé par une valeur de retour.
 * Aucune dépendance au DOM : le stockage brut est injecté (testable sous Node).
 */

/** Sous-ensemble de l'interface Storage dont on a besoin. */
export interface StockageMinimal {
  getItem(cle: string): string | null;
  setItem(cle: string, valeur: string): void;
  removeItem(cle: string): void;
}

export interface StockageSur {
  /** Faux si localStorage est indisponible : rien ne sera mémorisé. */
  readonly disponible: boolean;
  lire(cle: string): string | null;
  /** Renvoie vrai si l'écriture a réussi. */
  ecrire(cle: string, valeur: string): boolean;
  /** Renvoie vrai si la suppression a réussi. */
  supprimer(cle: string): boolean;
}

const CLE_SONDE = 'londres:sonde';

/**
 * Renvoie le localStorage de la portée donnée s'il fonctionne réellement
 * (lecture de la propriété, écriture et suppression d'une clé de sonde), sinon null.
 */
export function stockageLocal(portee?: { localStorage?: StockageMinimal }): StockageMinimal | null {
  try {
    const source = portee ?? (typeof window === 'undefined' ? undefined : window);
    const brut = source?.localStorage;
    if (!brut) return null;
    brut.setItem(CLE_SONDE, '1');
    brut.removeItem(CLE_SONDE);
    return brut;
  } catch {
    return null;
  }
}

/** Enveloppe un stockage brut (ou null) dans une API qui ne lève jamais. */
export function creerStockageSur(brut: StockageMinimal | null): StockageSur {
  return {
    disponible: brut !== null,
    lire(cle) {
      if (!brut) return null;
      try {
        return brut.getItem(cle);
      } catch {
        return null;
      }
    },
    ecrire(cle, valeur) {
      if (!brut) return false;
      try {
        brut.setItem(cle, valeur);
        return true;
      } catch {
        return false;
      }
    },
    supprimer(cle) {
      if (!brut) return false;
      try {
        brut.removeItem(cle);
        return true;
      } catch {
        return false;
      }
    },
  };
}
