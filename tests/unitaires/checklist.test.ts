import { describe, expect, it } from 'vitest';
import { cleChecklist, ecrireCochees, libelleCompteur, lireCochees } from '../../src/lib/checklist';
import { creerStockageSur, type StockageMinimal } from '../../src/lib/stockage';

function stockage() {
  const donnees = new Map<string, string>();
  const brut: StockageMinimal = {
    getItem: (c) => donnees.get(c) ?? null,
    setItem: (c, v) => void donnees.set(c, v),
    removeItem: (c) => void donnees.delete(c),
  };
  return { donnees, s: creerStockageSur(brut) };
}

const IDS = ['eta', 'passeport', 'assurance', 'oyster'];

describe('libelleCompteur', () => {
  it('formate « x sur y »', () => {
    expect(libelleCompteur(0, 4)).toBe('0 sur 4');
    expect(libelleCompteur(3, 12)).toBe('3 sur 12');
  });
  it('borne les valeurs aberrantes', () => {
    expect(libelleCompteur(9, 4)).toBe('4 sur 4');
    expect(libelleCompteur(-1, 4)).toBe('0 sur 4');
    expect(libelleCompteur(1, 0)).toBe('0 sur 0');
  });
});

describe('mémorisation de la checklist', () => {
  it('écrit puis relit les cases cochées dans l’ordre du contenu', () => {
    const { s, donnees } = stockage();
    expect(ecrireCochees(s, 'voyage', ['oyster', 'eta'])).toBe(true);
    expect(donnees.has(cleChecklist('voyage'))).toBe(true);
    expect(lireCochees(s, 'voyage', IDS)).toEqual(['eta', 'oyster']);
  });

  it('supprime la clé quand plus rien n’est coché', () => {
    const { s, donnees } = stockage();
    ecrireCochees(s, 'voyage', ['eta']);
    ecrireCochees(s, 'voyage', []);
    expect(donnees.size).toBe(0);
  });

  it('ignore les identifiants inconnus et les doublons', () => {
    const { s, donnees } = stockage();
    donnees.set(cleChecklist('voyage'), JSON.stringify(['eta', 'eta', 'disparu', 42, null]));
    expect(lireCochees(s, 'voyage', IDS)).toEqual(['eta']);
  });

  it('tolère des données corrompues ou d’un autre type', () => {
    const { s, donnees } = stockage();
    donnees.set(cleChecklist('a'), '{pas du json');
    donnees.set(cleChecklist('b'), '{"eta":true}');
    expect(lireCochees(s, 'a', IDS)).toEqual([]);
    expect(lireCochees(s, 'b', IDS)).toEqual([]);
    expect(lireCochees(s, 'absente', IDS)).toEqual([]);
  });

  it('séparent les checklists par identifiant', () => {
    const { s } = stockage();
    ecrireCochees(s, 'un', ['eta']);
    expect(lireCochees(s, 'deux', IDS)).toEqual([]);
  });

  it('échoue sans exception quand le stockage est indisponible', () => {
    const s = creerStockageSur(null);
    expect(ecrireCochees(s, 'voyage', ['eta'])).toBe(false);
    expect(lireCochees(s, 'voyage', IDS)).toEqual([]);
  });
});
