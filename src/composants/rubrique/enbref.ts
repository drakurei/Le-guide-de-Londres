/**
 * Synthèse « En bref » d'une page de rubrique, calculée à partir du contenu réellement rendu (aucun fait ajouté) :
 * durée de lecture, statut de vérification, sources citées. Fonction pure. Propriétaire : front-html-css.
 */
import type { Bloc, PageRubrique, Section } from '../../contenu/types';
import { domaine } from '../commun/dates';

export interface SyntheseRubrique {
  /** Minutes de lecture, arrondies à l'entier supérieur (200 mots par minute), 1 au minimum. */
  minutes: number;
  /** Au moins une donnée de la page porte une vérification « verifie » (source et date). */
  aDonneeVerifiee: boolean;
  /** Domaines des sources citées (verification, liens d'encadré, source de tableau), sans doublon. */
  sources: string[];
}

const MOTS_PAR_MINUTE = 200;

function textesDe(bloc: Bloc): string[] {
  switch (bloc.type) {
    case 'paragraphe':
      return [bloc.texte];
    case 'liste':
      return bloc.elements;
    case 'encadre':
      return bloc.blocs.flatMap(textesDe);
    case 'mini-grille':
      return bloc.elements.flatMap((e) => [e.titre, e.texte]);
    case 'tableau':
      return [bloc.legende, ...bloc.entetes, ...bloc.lignes.flat()];
    default:
      return [];
  }
}

function urlsDe(bloc: Bloc): string[] {
  const urls: string[] = [];
  if ('verification' in bloc && bloc.verification?.source) urls.push(bloc.verification.source);
  if (bloc.type === 'encadre') urls.push(...(bloc.liens ?? []).map((l) => l.url));
  if (bloc.type === 'tableau' && bloc.source) urls.push(bloc.source.url);
  return urls;
}

export function syntheseRubrique(page: PageRubrique, sections: Section[]): SyntheseRubrique {
  const blocs = sections.flatMap((s) => s.blocs);
  const mots = [page.chapo ?? '', ...sections.flatMap((s) => [s.titre, s.resume ?? '']), ...blocs.flatMap(textesDe)]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const sources = [...new Set(blocs.flatMap(urlsDe).map(domaine))];
  const aDonneeVerifiee = blocs.some(
    (b) => ('verification' in b && b.verification?.statut === 'verifie') || (b.type === 'encadre' && b.blocs.some((x) => 'verification' in x && x.verification?.statut === 'verifie')),
  );
  return { minutes: Math.max(1, Math.ceil(mots / MOTS_PAR_MINUTE)), aDonneeVerifiee, sources };
}
