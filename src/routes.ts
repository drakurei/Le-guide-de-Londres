/**
 * Table des routes : source unique des URLs du site.
 * Propriétaire : referent-code. CONTRAT GELÉ (S0) : toute modification passe par le référent.
 *
 * Règles :
 * - slugs en minuscules, sans accent, barre finale ; une route = un fichier `dist/<fichier>` ;
 * - `contenu` est relatif au dossier `contenu/` (null = page sans fichier de contenu) ;
 * - `parent` sert au fil d'Ariane et aux liens « Dans ce chapitre » ;
 * - `essentielle` : le build de production échoue si cette page n'est pas publiable ;
 * - `indexable: false` : toujours `noindex` et hors sitemap (404 par exemple).
 */

export type Gabarit = 'accueil' | 'rubrique' | 'mentions-legales' | 'introuvable';

export interface Route {
  readonly id: string;
  readonly chemin: string;
  readonly fichier: string;
  readonly gabarit: Gabarit;
  readonly contenu: string | null;
  readonly parent: string | null;
  readonly etape: 1 | 2 | 3;
  readonly essentielle: boolean;
  readonly indexable: boolean;
}

export const ROUTES = [
  { id: 'accueil', chemin: '/', fichier: 'index.html', gabarit: 'accueil', contenu: 'pages/accueil.json', parent: null, etape: 1, essentielle: true, indexable: true },
  { id: 'preparer-son-voyage', chemin: '/preparer-son-voyage/', fichier: 'preparer-son-voyage/index.html', gabarit: 'rubrique', contenu: 'pages/preparer-son-voyage.json', parent: 'accueil', etape: 1, essentielle: false, indexable: true },
  { id: 'eta-londres', chemin: '/preparer-son-voyage/eta-londres/', fichier: 'preparer-son-voyage/eta-londres/index.html', gabarit: 'rubrique', contenu: 'pages/eta-londres.json', parent: 'preparer-son-voyage', etape: 1, essentielle: false, indexable: true },
  { id: 'passeport-identite', chemin: '/preparer-son-voyage/passeport-identite/', fichier: 'preparer-son-voyage/passeport-identite/index.html', gabarit: 'rubrique', contenu: 'pages/passeport-identite.json', parent: 'preparer-son-voyage', etape: 1, essentielle: false, indexable: true },
  { id: 'quand-partir', chemin: '/preparer-son-voyage/quand-partir/', fichier: 'preparer-son-voyage/quand-partir/index.html', gabarit: 'rubrique', contenu: 'pages/quand-partir.json', parent: 'preparer-son-voyage', etape: 1, essentielle: false, indexable: true },
  { id: 'transports', chemin: '/transports/', fichier: 'transports/index.html', gabarit: 'rubrique', contenu: 'pages/transports.json', parent: 'accueil', etape: 1, essentielle: false, indexable: true },
  { id: 'oyster-ou-sans-contact', chemin: '/transports/oyster-ou-sans-contact/', fichier: 'transports/oyster-ou-sans-contact/index.html', gabarit: 'rubrique', contenu: 'pages/oyster-ou-sans-contact.json', parent: 'transports', etape: 1, essentielle: false, indexable: true },
  { id: 'aeroports-vers-le-centre', chemin: '/transports/aeroports-vers-le-centre/', fichier: 'transports/aeroports-vers-le-centre/index.html', gabarit: 'rubrique', contenu: 'pages/aeroports-vers-le-centre.json', parent: 'transports', etape: 1, essentielle: false, indexable: true },
  { id: 'mentions-legales', chemin: '/mentions-legales/', fichier: 'mentions-legales/index.html', gabarit: 'mentions-legales', contenu: 'pages/mentions-legales.json', parent: 'accueil', etape: 1, essentielle: true, indexable: true },
  { id: 'introuvable', chemin: '/404.html', fichier: '404.html', gabarit: 'introuvable', contenu: null, parent: null, etape: 1, essentielle: true, indexable: false },
] as const satisfies readonly Route[];

export type IdRoute = (typeof ROUTES)[number]['id'];

/** Ancre des crédits photos (décision de Jonathan : sous les mentions légales). */
export const ANCRE_CREDITS = 'credits-photos';

const parId = new Map<string, Route>(ROUTES.map((r) => [r.id, r]));
const parChemin = new Map<string, Route>(ROUTES.map((r) => [r.chemin, r]));

export function estIdRoute(id: string): id is IdRoute {
  return parId.has(id);
}

export function routeParId(id: IdRoute): Route {
  const route = parId.get(id);
  if (!route) throw new Error(`Route inconnue : ${id}`);
  return route;
}

/** Trouve la route d'un chemin d'URL (`/transports/`, `/index.html` → accueil). */
export function routeParChemin(chemin: string): Route | undefined {
  const propre = chemin.replace(/index\.html$/, '');
  return parChemin.get(propre === '' ? '/' : propre);
}

/** Ancêtres d'une route, de l'accueil jusqu'à elle (incluse) : sert au fil d'Ariane. */
export function ancetres(id: IdRoute): Route[] {
  const chaine: Route[] = [];
  let courante: Route | undefined = routeParId(id);
  while (courante) {
    chaine.unshift(courante);
    courante = courante.parent ? parId.get(courante.parent) : undefined;
  }
  return chaine;
}

export function enfants(id: IdRoute): Route[] {
  return ROUTES.filter((r) => r.parent === id && id !== 'accueil');
}
