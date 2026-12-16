import { describe, expect, it } from 'vitest';
import { comportementDefilement, prefereMouvementReduit, REQUETE_MOUVEMENT_REDUIT } from '../../src/lib/mouvement';
import { choisirActif, idDepuisAncre } from '../../src/lib/sommaire';

describe('prefereMouvementReduit', () => {
  it('lit la requête prefers-reduced-motion', () => {
    let requete = '';
    const f = {
      matchMedia: (q: string) => {
        requete = q;
        return { matches: true };
      },
    };
    expect(prefereMouvementReduit(f)).toBe(true);
    expect(requete).toBe(REQUETE_MOUVEMENT_REDUIT);
    expect(comportementDefilement(f)).toBe('auto');
  });

  it('autorise le défilement doux sans préférence de mouvement réduit', () => {
    const f = { matchMedia: () => ({ matches: false }) };
    expect(prefereMouvementReduit(f)).toBe(false);
    expect(comportementDefilement(f)).toBe('smooth');
  });

  it('reste prudent si la préférence est illisible', () => {
    expect(prefereMouvementReduit({})).toBe(true);
    expect(
      prefereMouvementReduit({
        matchMedia: () => {
          throw new Error('x');
        },
      }),
    ).toBe(true);
  });
});

describe('choisirActif', () => {
  const ordre = ['documents', 'eta', 'meteo'];

  it('prend la première section visible dans l’ordre du document', () => {
    expect(choisirActif(ordre, new Set(['meteo', 'eta']), null)).toBe('eta');
  });
  it('conserve la section précédente si aucune n’est visible', () => {
    expect(choisirActif(ordre, new Set(), 'eta')).toBe('eta');
  });
  it('renvoie null sans visible ni précédent valide', () => {
    expect(choisirActif(ordre, new Set(), null)).toBeNull();
    expect(choisirActif(ordre, new Set(), 'inconnue')).toBeNull();
  });
});

describe('idDepuisAncre', () => {
  it('extrait l’identifiant', () => {
    expect(idDepuisAncre('#meteo')).toBe('meteo');
    expect(idDepuisAncre('/transports/#oyster')).toBe('oyster');
    expect(idDepuisAncre('#caf%C3%A9')).toBe('café');
  });
  it('renvoie null sans ancre exploitable', () => {
    expect(idDepuisAncre(null)).toBeNull();
    expect(idDepuisAncre('/transports/')).toBeNull();
    expect(idDepuisAncre('#')).toBeNull();
  });
});
