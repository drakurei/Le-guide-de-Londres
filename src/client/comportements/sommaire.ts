/**
 * Sommaire : met en évidence la section en cours de lecture. Propriétaire : front-js-ts.
 * Contrat de balisage : docs/CLIENT.md. Lien actif : `aria-current="location"` + `data-actif`.
 * IntersectionObserver ; sans lui, repli sur l'ancre de l'URL (clic ou hashchange).
 */
import { choisirActif, idDepuisAncre } from '../../lib/sommaire';

export function initSommaire(doc: Document = document): void {
  const nav = doc.querySelector<HTMLElement>('[data-sommaire]');
  if (!nav) return;

  const liens = new Map<string, HTMLAnchorElement>();
  const sections = new Map<string, HTMLElement>();
  nav.querySelectorAll<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
    const id = idDepuisAncre(a.getAttribute('href'));
    if (!id) return;
    const cible = doc.getElementById(id);
    if (!cible) return;
    liens.set(id, a);
    sections.set(id, cible);
  });
  if (liens.size === 0) return;

  const ordre = Array.from(sections.keys()).sort((a, b) => {
    const ea = sections.get(a);
    const eb = sections.get(b);
    if (!ea || !eb) return 0;
    return ea.compareDocumentPosition(eb) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });

  let actif: string | null = null;

  function marquer(id: string | null): void {
    if (id === actif) return;
    actif = id;
    liens.forEach((a, cle) => {
      if (cle === id) {
        a.setAttribute('aria-current', 'location');
        a.dataset.actif = 'true';
      } else {
        a.removeAttribute('aria-current');
        delete a.dataset.actif;
      }
    });
  }

  if (typeof IntersectionObserver === 'undefined') {
    const depuisUrl = (): void => {
      const id = idDepuisAncre(window.location.hash);
      if (id && liens.has(id)) marquer(id);
    };
    depuisUrl();
    window.addEventListener('hashchange', depuisUrl);
    return;
  }

  const visibles = new Set<string>();
  const observateur = new IntersectionObserver(
    (entrees) => {
      for (const e of entrees) {
        const id = e.target.id;
        if (e.isIntersecting) visibles.add(id);
        else visibles.delete(id);
      }
      marquer(choisirActif(ordre, visibles, actif));
    },
    // Zone de lecture : bande située dans le haut de l'écran.
    { rootMargin: '-10% 0px -55% 0px', threshold: 0 },
  );
  sections.forEach((el) => observateur.observe(el));
}
