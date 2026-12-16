/**
 * Point d'entrée du rendu (dev via plugin-dev.ts, build via scripts/prerendu.mjs).
 * Propriétaire : referent-code. CONTRAT GELÉ :
 *   preparer(mode)                     → SiteCharge (contenus validés ; lève ErreurContenu)
 *   routesAGenerer(site)               → routes publiées dans ce mode
 *   rendre(site, idRoute, ressources)  → document HTML complet (chaîne)
 *   donneesPlanDuSite(site)            → données pour sitemap.xml / robots.txt
 *   routeParChemin(chemin), routeParId(id)
 */
import { renderToString } from 'react-dom/server';
import { chargerSite, type Mode, type SiteCharge } from '../contenu/charger';
import { ROUTES, routeParId, type IdRoute, type Route } from '../routes';
import type { ContextePage } from './contexte';
import { Document, type Ressources } from './Document';
import { Accueil } from '../pages/Accueil';
import { Rubrique } from '../pages/Rubrique';
import { MentionsLegales } from '../pages/MentionsLegales';
import { Page404 } from '../pages/Page404';

export { routeParChemin, routeParId } from '../routes';
export { ErreurContenu } from '../contenu/charger';
export type { Mode, SiteCharge, Ressources };

export function preparer(mode: Mode): SiteCharge {
  return chargerSite(mode);
}

export function routesAGenerer(site: SiteCharge): Route[] {
  return ROUTES.filter((r) => site.pages.get(r.id)?.publiable);
}

function corps(ctx: ContextePage) {
  const charge = ctx.site.pages.get(ctx.route.id as IdRoute);
  const page = charge?.page ?? null;
  if (page?.gabarit === 'accueil') return <Accueil ctx={ctx} page={page} />;
  if (page?.gabarit === 'rubrique') return <Rubrique ctx={ctx} page={page} />;
  if (page?.gabarit === 'mentions-legales') return <MentionsLegales ctx={ctx} page={page} />;
  return <Page404 ctx={ctx} />;
}

export function rendre(site: SiteCharge, id: IdRoute, ressources: Ressources): string {
  const ctx: ContextePage = { site, route: routeParId(id) };
  const html = renderToString(
    <Document ctx={ctx} ressources={ressources}>
      {corps(ctx)}
    </Document>,
  );
  return `<!doctype html>\n${html}\n`;
}

export interface DonneesPlanDuSite {
  urlBase: string;
  indexable: boolean;
  routes: { chemin: string; lastmod: string | null }[];
}

export function donneesPlanDuSite(site: SiteCharge): DonneesPlanDuSite {
  return {
    urlBase: site.site.urlBase,
    indexable: site.indexable,
    routes: routesAGenerer(site)
      .filter((r) => r.indexable)
      .map((r) => ({ chemin: r.chemin, lastmod: site.pages.get(r.id as IdRoute)?.page?.miseAJour ?? null })),
  };
}
