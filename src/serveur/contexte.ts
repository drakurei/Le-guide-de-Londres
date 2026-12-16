/**
 * Contexte passé aux pages et aux composants de mise en page. Propriétaire : referent-code (contrat gelé).
 */
import type { SiteCharge } from '../contenu/charger';
import { estPubliee } from '../contenu/charger';
import { estIdRoute, routeParId, type Route } from '../routes';

export interface ContextePage {
  site: SiteCharge;
  route: Route;
}

/**
 * Résout une cible interne (`transports`, `transports#oyster`) en href,
 * ou null si la route n'est pas publiée dans ce rendu (le lien devient alors du texte).
 */
export function hrefInterne(ctx: ContextePage, cible: string): string | null {
  const [id = '', ancre] = cible.split('#');
  if (!estIdRoute(id) || !estPubliee(ctx.site, id)) return null;
  return routeParId(id).chemin + (ancre ? `#${ancre}` : '');
}

/** URL absolue si le domaine est connu, sinon null. */
export function urlAbsolue(ctx: ContextePage, chemin: string): string | null {
  return ctx.site.site.urlBase ? ctx.site.site.urlBase + chemin : null;
}
