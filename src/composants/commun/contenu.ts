/**
 * Ce qui est affichable : une section sans contenu réel (squelette `blocs: []`, ou simple renvoi vers une page vide)
 * n'est jamais rendue, ni listée au sommaire, ni liée. Aucune boîte « en préparation » : le vide est retiré, pas habillé.
 * Les données « à vérifier » comptent comme du contenu (elles sont filtrées avant, en production, par le chargeur).
 * Fonctions pures, sans effet de bord. Propriétaire : front-html-css.
 */
import type { Bloc, Section } from '../../contenu/types';
import type { IdRoute } from '../../routes';
import { hrefInterne, type ContextePage } from '../../serveur/contexte';

/** Un bloc compte comme contenu s'il n'est pas un simple renvoi vers une autre page. */
function estContenu(bloc: Bloc): boolean {
  return bloc.type !== 'appel';
}

export function sectionAContenu(section: Section): boolean {
  return section.blocs.some(estContenu);
}

/** La page cible a-t-elle au moins une section avec du contenu propre ? */
export function pageAContenu(ctx: ContextePage, id: string): boolean {
  const page = ctx.site.pages.get(id as IdRoute)?.page;
  return page !== null && page !== undefined && page.sections.some(sectionAContenu);
}

/**
 * Une cible interne (`transports`, `transports#metro`) est liable si la route est publiée dans ce rendu
 * ET si la page (ou la section visée) a du contenu. Sinon le lien n'est pas rendu.
 */
export function cibleAffichable(ctx: ContextePage, cible: string): boolean {
  if (hrefInterne(ctx, cible) === null) return false;
  const [id = '', ancre] = cible.split('#');
  const page = ctx.site.pages.get(id as IdRoute)?.page;
  if (!page) return false;
  if (ancre) {
    const section = page.sections.find((s) => s.id === ancre);
    if (section) return sectionAContenu(section);
  }
  return page.sections.some(sectionAContenu);
}

export function blocAffichable(ctx: ContextePage, bloc: Bloc): boolean {
  return bloc.type === 'appel' ? cibleAffichable(ctx, bloc.route) : true;
}

export function sectionAffichable(ctx: ContextePage, section: Section): boolean {
  return section.blocs.some((b) => blocAffichable(ctx, b));
}

/** Lien « Sommaire » de l'en-tête : seulement si l'accueil rend bien une section `sommaire` avec des entrées. */
export function hrefSommaire(ctx: ContextePage): string | null {
  const page = ctx.site.pages.get('accueil')?.page;
  const section = page?.sections.find((s) => s.id === 'sommaire');
  if (!section || !sectionAffichable(ctx, section)) return null;
  return hrefInterne(ctx, 'accueil#sommaire');
}
