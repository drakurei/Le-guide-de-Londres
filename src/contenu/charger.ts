/**
 * Lecture, validation et préparation des contenus (`contenu/*.json`).
 * Propriétaire : referent-code. Seuls ce module et les pages lisent les données ;
 * les composants reçoivent des props typées.
 *
 * Modes :
 * - dev        : tout est affiché, données « à vérifier » signalées ;
 * - apercu     : idem dev, dans `dist/` ; toujours noindex + robots.txt bloquant ;
 * - production : données « a-verifier » et encadrés « a-confirmer » retirés, encadré « exemple »
 *                ou SEO « provisoire » = échec ; page sans contenu publiable non générée ;
 *                échec si une page essentielle (accueil, mentions légales) n'est pas publiable.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { ROUTES, ANCRE_CREDITS, estIdRoute, type IdRoute, type Route } from '../routes';
import * as S from './schemas';
import type { Bloc, Checklist, Media, Page, Section, Seo, Site } from './types';

export type Mode = 'dev' | 'apercu' | 'production';

export class ErreurContenu extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ErreurContenu';
  }
}

export interface PageChargee {
  route: Route;
  /** null pour les routes sans fichier de contenu (404). */
  page: Page | null;
  publiable: boolean;
  raisons: string[];
}

export interface SiteCharge {
  mode: Mode;
  site: Site;
  seo: Seo;
  medias: Media[];
  mediasParId: Map<string, Media>;
  checklist: Checklist;
  pages: Map<IdRoute, PageChargee>;
  /** true seulement en production avec un domaine renseigné. */
  indexable: boolean;
  /** Lignes du rapport de contenu (exclusions, avertissements). */
  rapport: string[];
}

const DOSSIER_CONTENU = 'contenu';

function lireJson(relatif: string): unknown {
  const chemin = join(process.cwd(), DOSSIER_CONTENU, relatif);
  if (!existsSync(chemin)) throw new ErreurContenu(`contenu/${relatif} : fichier introuvable`);
  try {
    return JSON.parse(readFileSync(chemin, 'utf8'));
  } catch (e) {
    throw new ErreurContenu(`contenu/${relatif} : JSON invalide (${(e as Error).message})`);
  }
}

function valider<T extends z.ZodType>(schema: T, donnees: unknown, relatif: string): z.output<T> {
  const r = schema.safeParse(donnees);
  if (!r.success) {
    const details = r.error.issues
      .map((i) => `  - ${i.path.length ? i.path.join('.') : '(racine)'} : ${i.message}`)
      .join('\n');
    throw new ErreurContenu(`contenu/${relatif} : contenu invalide\n${details}`);
  }
  return r.data;
}

function charger<T extends z.ZodType>(schema: T, relatif: string): z.output<T> {
  return valider(schema, lireJson(relatif), relatif);
}

/** Une cible de lien interne est un id de route, éventuellement suivi de #ancre. */
function routeDeCible(cible: string): string {
  return cible.split('#')[0] ?? '';
}

// ---------------------------------------------------------------- filtrage production

function estAVerifier(b: object): boolean {
  return (b as { verification?: { statut?: string } }).verification?.statut === 'a-verifier';
}

function filtrerBlocs(blocs: Bloc[], ou: string, erreurs: string[], rapport: string[]): Bloc[] {
  const sortie: Bloc[] = [];
  for (const bloc of blocs) {
    if (bloc.type === 'encadre' && bloc.variante === 'exemple') {
      erreurs.push(`${ou} : encadré « exemple » interdit en production`);
      continue;
    }
    if (estAVerifier(bloc) || (bloc.type === 'encadre' && bloc.variante === 'a-confirmer')) {
      rapport.push(`exclu (à vérifier) : ${ou} › bloc ${bloc.type}`);
      continue;
    }
    if (bloc.type === 'encadre') {
      const internes = bloc.blocs.filter((b) => !estAVerifier(b));
      if (internes.length === 0) {
        rapport.push(`exclu (vide après vérification) : ${ou} › encadré`);
        continue;
      }
      sortie.push({ ...bloc, blocs: internes });
      continue;
    }
    sortie.push(bloc);
  }
  return sortie;
}

function filtrerSections(sections: Section[], fichier: string, erreurs: string[], rapport: string[]): Section[] {
  return sections
    .map((s) => ({ ...s, blocs: filtrerBlocs(s.blocs, `${fichier} › ${s.id}`, erreurs, rapport) }))
    .filter((s) => {
      if (s.blocs.length === 0) rapport.push(`section retirée (aucun contenu publiable) : ${fichier} › ${s.id}`);
      return s.blocs.length > 0;
    });
}

// ---------------------------------------------------------------- chargement

export function chargerSite(mode: Mode): SiteCharge {
  const rapport: string[] = [];
  const erreurs: string[] = [];

  const site = charger(S.Site, 'site.json');
  const seo = charger(S.Seo, 'seo.json');
  const medias = charger(S.Medias, 'medias.json');
  const checklist = charger(S.Checklist, 'checklist.json');
  const mediasParId = new Map(medias.map((m) => [m.id, m]));

  if (mediasParId.size !== medias.length) erreurs.push('contenu/medias.json : identifiant de photo en double');

  const verifierRoute = (cible: string, ou: string) => {
    if (!estIdRoute(routeDeCible(cible))) erreurs.push(`${ou} : route inconnue « ${cible} » (voir src/routes.ts)`);
  };
  const verifierMedia = (id: string | undefined, ou: string) => {
    if (id && !mediasParId.has(id)) erreurs.push(`${ou} : photo inconnue « ${id} » (voir contenu/medias.json)`);
  };

  site.navigation.forEach((n, i) => verifierRoute(n.route, `contenu/site.json › navigation.${i}`));

  const pages = new Map<IdRoute, PageChargee>();
  for (const route of ROUTES) {
    if (!seo[route.id]) erreurs.push(`contenu/seo.json : entrée manquante pour la route « ${route.id} »`);
    else if (mode === 'production' && seo[route.id]?.statut === 'provisoire') {
      erreurs.push(`contenu/seo.json › ${route.id} : statut « provisoire » refusé en production`);
    }

    if (route.contenu === null) {
      pages.set(route.id, { route, page: null, publiable: true, raisons: [] });
      continue;
    }

    const fichier = `contenu/${route.contenu}`;
    let page = charger(S.Page, route.contenu);
    if (page.gabarit !== route.gabarit) {
      erreurs.push(`${fichier} : gabarit « ${page.gabarit} » alors que la route attend « ${route.gabarit} »`);
    }

    // Références croisées
    const ids = new Set<string>();
    for (const s of page.sections) {
      if (ids.has(s.id)) erreurs.push(`${fichier} › ${s.id} : ancre de section en double`);
      ids.add(s.id);
      if (route.gabarit === 'mentions-legales' && s.id === ANCRE_CREDITS) {
        erreurs.push(`${fichier} › ${s.id} : ancre réservée aux crédits photos générés automatiquement`);
      }
      s.blocs.forEach((b, i) => {
        const ou = `${fichier} › ${s.id}.blocs.${i}`;
        if (b.type === 'photo') verifierMedia(b.media, ou);
        if (b.type === 'appel') verifierRoute(b.route, ou);
      });
    }
    if (page.gabarit === 'accueil') verifierMedia(page.photoCouverture, `${fichier} › photoCouverture`);
    if (page.gabarit === 'rubrique') {
      verifierMedia(page.photoEntete, `${fichier} › photoEntete`);
      if (page.suite) verifierRoute(page.suite.route, `${fichier} › suite`);
    }

    // Publication
    const raisons: string[] = [];
    let publiable = true;
    if (mode === 'production') {
      if (page.statut !== 'pret') raisons.push('statut « brouillon »');
      const sections = filtrerSections(page.sections, fichier, erreurs, rapport);
      page = { ...page, sections };
      if (page.gabarit !== 'accueil' && sections.length === 0) raisons.push('aucune section publiable');
      publiable = raisons.length === 0;
      if (!publiable) {
        rapport.push(`page non générée : ${route.chemin} (${raisons.join(', ')})`);
        if (route.essentielle) erreurs.push(`${fichier} : page essentielle non publiable (${raisons.join(', ')})`);
      }
    }
    pages.set(route.id, { route, page, publiable, raisons });
  }

  if (erreurs.length > 0) {
    throw new ErreurContenu(`Contenus refusés (${erreurs.length}) :\n- ${erreurs.join('\n- ')}`);
  }

  const indexable = mode === 'production' && site.urlBase !== '';
  if (!indexable) rapport.push(`noindex sur tout le site (mode ${mode}${site.urlBase === '' ? ', urlBase vide' : ''})`);

  return { mode, site, seo, medias, mediasParId, checklist, pages, indexable, rapport };
}

/** Une route est-elle publiée (donc liable) dans ce rendu ? */
export function estPubliee(site: SiteCharge, id: string): boolean {
  return estIdRoute(id) && (site.pages.get(id)?.publiable ?? false);
}
