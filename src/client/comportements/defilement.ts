/**
 * Effets liés au défilement et à l'entrée. Propriétaire : front-js-ts. Contrat : docs/CLIENT.md §5 à §7.
 * Aucun écouteur de défilement : uniquement des IntersectionObserver. Le contenu reste visible sans JS.
 */
import { prefereMouvementReduit } from '../../lib/mouvement';
import { doitRevelerAuDefilement, etatEntete } from '../../lib/revelation';

/** Repli d'apparition : pose .est-visible (seulement sans animation-timeline et sans mouvement réduit). */
export function initApparition(doc: Document = document): void {
  if (!doitRevelerAuDefilement()) return;
  const cibles = doc.querySelectorAll<HTMLElement>('.apparition, .apparition-image');
  if (cibles.length === 0) return;
  if (typeof IntersectionObserver === 'undefined') {
    cibles.forEach((el) => el.classList.add('est-visible'));
    return;
  }
  const observateur = new IntersectionObserver(
    (entrees) => {
      for (const e of entrees) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('est-visible');
        observateur.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0 },
  );
  cibles.forEach((el) => observateur.observe(el));
}

/** En-tête collant : data-etat="haut|defile" sur `[data-menu]`, piloté par une sentinelle. */
export function initEntete(doc: Document = document): void {
  const entete = doc.querySelector<HTMLElement>('.entete, [data-menu]');
  if (!entete) return;
  const cible: HTMLElement = entete;
  cible.dataset.etat = 'haut';
  if (typeof IntersectionObserver === 'undefined') return;

  let sentinelle = doc.querySelector<HTMLElement>('[data-entete-sentinelle]');
  if (!sentinelle) {
    // Repli : sentinelle créée ici (propriétés CSSOM, compatibles avec la CSP).
    sentinelle = doc.createElement('div');
    sentinelle.setAttribute('aria-hidden', 'true');
    sentinelle.dataset.enteteSentinelle = '';
    sentinelle.style.position = 'absolute';
    sentinelle.style.top = '0';
    sentinelle.style.left = '0';
    sentinelle.style.width = '1px';
    sentinelle.style.height = '120px';
    sentinelle.style.pointerEvents = 'none';
    doc.body.prepend(sentinelle);
  }
  new IntersectionObserver((entrees) => {
    const derniere = entrees[entrees.length - 1];
    if (derniere) cible.dataset.etat = etatEntete(derniere.isIntersecting);
  }).observe(sentinelle);
}

/** Titre composé : les mots sont déjà séparés par le serveur ; on ne fait que déclencher la classe. */
export function initMots(doc: Document = document): void {
  const titres = doc.querySelectorAll<HTMLElement>('[data-mots]');
  if (titres.length === 0) return;
  const declencher = (): void => titres.forEach((t) => t.classList.add('est-compose'));
  if (prefereMouvementReduit()) declencher();
  else window.requestAnimationFrame(() => window.requestAnimationFrame(declencher));
}
