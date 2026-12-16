/**
 * sitemap.xml et robots.txt. Propriétaire : seo.
 *
 * Appelé par scripts/prerendu.mjs avec les données de `donneesPlanDuSite(site)` :
 *   { dist, urlBase, indexable, routes: [{ chemin, lastmod }] }
 *
 * - Site non indexable (dev, aperçu, ou production sans urlBase) : robots.txt bloquant
 *   (`Disallow: /`), AUCUN sitemap. Les pages portent aussi `noindex` (Tete.tsx).
 * - Site indexable (production + urlBase renseigné) : robots.txt ouvert + sitemap.xml
 *   des routes indexables publiées. `lastmod` = date « Dernière vérification » affichée
 *   sur la page (même source que le JSON-LD) ; sans date visible, pas de lastmod
 *   (jamais la date du build).
 * - Ne jamais copier un robots.txt d'un environnement vers l'autre : il est regénéré à chaque build.
 */
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/;

function echapperXml(t) {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export function genererPlanDuSite({ dist, urlBase, indexable, routes }) {
  const sitemap = join(dist, 'sitemap.xml');
  const base = (urlBase ?? '').replace(/\/+$/, '');

  // Sécurité : sans domaine, on ne publie jamais de sitemap ni de robots ouvert.
  if (!indexable || base === '') {
    writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
    if (existsSync(sitemap)) {
      console.warn('[plan-du-site] ATTENTION : un sitemap.xml existe dans dist/ alors que le site est non indexable (ne pas mettre de sitemap dans public/)');
    }
    console.log('[plan-du-site] site non indexable : robots.txt bloquant, pas de sitemap');
    return;
  }

  const lignes = [];
  for (const r of routes) {
    if (!r.chemin.startsWith('/') || r.chemin.endsWith('.html')) {
      throw new Error(`[plan-du-site] chemin inattendu dans le sitemap : ${r.chemin}`);
    }
    if (r.lastmod !== null && r.lastmod !== undefined && !DATE_ISO.test(r.lastmod)) {
      throw new Error(`[plan-du-site] date invalide pour ${r.chemin} : ${r.lastmod} (AAAA-MM-JJ attendu)`);
    }
    const lastmod = r.lastmod ? `<lastmod>${r.lastmod}</lastmod>` : '';
    lignes.push(`  <url><loc>${echapperXml(base + r.chemin)}</loc>${lastmod}</url>`);
  }

  writeFileSync(
    sitemap,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lignes.join('\n')}\n</urlset>\n`,
    'utf8',
  );
  writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`, 'utf8');
  console.log(`[plan-du-site] sitemap.xml (${routes.length} URL) et robots.txt ouvert écrits`);
}
