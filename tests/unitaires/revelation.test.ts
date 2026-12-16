import { describe, expect, it } from 'vitest';
import { doitRevelerAuDefilement, etatEntete, gereAnimationTimeline } from '../../src/lib/revelation';

const mouvementOk = { matchMedia: () => ({ matches: false }) };
const mouvementReduit = { matchMedia: () => ({ matches: true }) };

describe('gereAnimationTimeline', () => {
  it('interroge CSS.supports avec animation-timeline', () => {
    let appel: string[] = [];
    const ok = gereAnimationTimeline({
      supporte: (p, v) => {
        appel = [p, v];
        return true;
      },
    });
    expect(ok).toBe(true);
    expect(appel[0]).toBe('animation-timeline');
  });

  it('retourne faux si la détection échoue ou est absente', () => {
    expect(
      gereAnimationTimeline({
        supporte: () => {
          throw new Error('x');
        },
      }),
    ).toBe(false);
    expect(gereAnimationTimeline({})).toBe(false);
  });
});

describe('doitRevelerAuDefilement', () => {
  it('actif seulement sans animation-timeline et sans mouvement réduit', () => {
    expect(doitRevelerAuDefilement(mouvementOk, { supporte: () => false })).toBe(true);
    expect(doitRevelerAuDefilement(mouvementOk, { supporte: () => true })).toBe(false);
    expect(doitRevelerAuDefilement(mouvementReduit, { supporte: () => false })).toBe(false);
  });

  it('reste prudent si la préférence est illisible', () => {
    expect(doitRevelerAuDefilement({}, { supporte: () => false })).toBe(false);
  });
});

describe('etatEntete', () => {
  it('haut tant que la sentinelle est visible, défilé sinon', () => {
    expect(etatEntete(true)).toBe('haut');
    expect(etatEntete(false)).toBe('defile');
  });
});
