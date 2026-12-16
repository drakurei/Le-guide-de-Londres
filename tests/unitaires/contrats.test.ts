/**
 * Tests des contrats du socle (routes, contenus, rendu). Propriétaire : referent-code.
 */
import { describe, expect, it } from 'vitest';
import { ROUTES, ancetres, routeParChemin } from '../../src/routes';
import { chargerSite } from '../../src/contenu/charger';
import { rendre, routesAGenerer } from '../../src/serveur/entree-serveur';

describe('routes', () => {
  it('chemins et fichiers uniques, barre finale', () => {
    expect(new Set(ROUTES.map((r) => r.chemin)).size).toBe(ROUTES.length);
    expect(new Set(ROUTES.map((r) => r.fichier)).size).toBe(ROUTES.length);
    for (const r of ROUTES) if (r.id !== 'introuvable') expect(r.chemin).toMatch(/^\/([a-z0-9-]+\/)*$/);
  });
  it('résolution des chemins et fil d’Ariane', () => {
    expect(routeParChemin('/')?.id).toBe('accueil');
    expect(routeParChemin('/transports/index.html')?.id).toBe('transports');
    expect(ancetres('eta-londres').map((r) => r.id)).toEqual(['accueil', 'preparer-son-voyage', 'eta-londres']);
  });
});

describe('contenus et rendu en aperçu', () => {
  const site = chargerSite('apercu');
  it('toutes les routes sont générées, sans indexation', () => {
    expect(routesAGenerer(site)).toHaveLength(ROUTES.length);
    expect(site.indexable).toBe(false);
  });
  it('chaque page : un seul h1, lang fr, noindex, aucun attribut style', () => {
    for (const r of ROUTES) {
      const html = rendre(site, r.id, { css: ['/a.css'], js: ['/a.js'] });
      expect(html.startsWith('<!doctype html>')).toBe(true);
      expect(html).toContain('<html lang="fr"');
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
      expect(html).toContain('noindex');
      expect(html).not.toMatch(/\sstyle="/);
      expect(html).toContain('Content-Security-Policy');
    }
  });
});

describe('production', () => {
  it('refuse de publier tant que l’accueil et les mentions légales ne sont pas prêts', () => {
    expect(() => chargerSite('production')).toThrow(/page essentielle non publiable/);
  });
});
