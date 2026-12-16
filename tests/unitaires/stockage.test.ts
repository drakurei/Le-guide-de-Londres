import { describe, expect, it } from 'vitest';
import { creerStockageSur, stockageLocal, type StockageMinimal } from '../../src/lib/stockage';

function memoire(): StockageMinimal & { donnees: Map<string, string> } {
  const donnees = new Map<string, string>();
  return {
    donnees,
    getItem: (c) => donnees.get(c) ?? null,
    setItem: (c, v) => void donnees.set(c, v),
    removeItem: (c) => void donnees.delete(c),
  };
}

const casse = (): StockageMinimal => ({
  getItem: () => {
    throw new Error('bloqué');
  },
  setItem: () => {
    throw new Error('plein');
  },
  removeItem: () => {
    throw new Error('bloqué');
  },
});

describe('stockageLocal', () => {
  it('renvoie le stockage quand il fonctionne, sans laisser de clé de sonde', () => {
    const m = memoire();
    expect(stockageLocal({ localStorage: m })).toBe(m);
    expect(m.donnees.size).toBe(0);
  });

  it('renvoie null si localStorage est absent', () => {
    expect(stockageLocal({})).toBeNull();
  });

  it('renvoie null si l’accès à la propriété lève une exception', () => {
    const portee = {
      get localStorage(): StockageMinimal {
        throw new Error('SecurityError');
      },
    };
    expect(stockageLocal(portee)).toBeNull();
  });

  it('renvoie null si l’écriture échoue', () => {
    expect(stockageLocal({ localStorage: casse() })).toBeNull();
  });
});

describe('creerStockageSur', () => {
  it('lit, écrit et supprime', () => {
    const s = creerStockageSur(memoire());
    expect(s.disponible).toBe(true);
    expect(s.lire('a')).toBeNull();
    expect(s.ecrire('a', '1')).toBe(true);
    expect(s.lire('a')).toBe('1');
    expect(s.supprimer('a')).toBe(true);
    expect(s.lire('a')).toBeNull();
  });

  it('ne lève jamais quand le stockage lève', () => {
    const s = creerStockageSur(casse());
    expect(s.lire('a')).toBeNull();
    expect(s.ecrire('a', '1')).toBe(false);
    expect(s.supprimer('a')).toBe(false);
  });

  it('se comporte comme un stockage vide quand il est indisponible', () => {
    const s = creerStockageSur(null);
    expect(s.disponible).toBe(false);
    expect(s.lire('a')).toBeNull();
    expect(s.ecrire('a', '1')).toBe(false);
    expect(s.supprimer('a')).toBe(false);
  });
});
