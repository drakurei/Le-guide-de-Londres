/**
 * Bouton « retour en haut ». Propriétaire : front-js-ts. Contrat de balisage : docs/CLIENT.md.
 * Apparaît (attribut `hidden` retiré) après un écran de défilement. Défilement animé seulement
 * si prefers-reduced-motion ne demande pas de mouvement réduit. Le focus est déplacé sur le
 * contenu principal pour que la navigation clavier reparte du haut de la page.
 */
import { comportementDefilement } from '../../lib/mouvement';

export function initRetourHaut(doc: Document = document): void {
  const lien = doc.querySelector<HTMLElement>('[data-retour-haut]');
  if (!lien) return;
  const element: HTMLElement = lien;

  element.hidden = true;
  let planifie = false;

  function actualiser(): void {
    planifie = false;
    const seuil = Math.max(window.innerHeight, 400);
    const doitEtreVisible = window.scrollY > seuil;
    if (element.hidden === doitEtreVisible) element.hidden = !doitEtreVisible;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (planifie) return;
      planifie = true;
      window.requestAnimationFrame(actualiser);
    },
    { passive: true },
  );

  element.addEventListener('click', (e) => {
    e.preventDefault();
    const principal = doc.getElementById('contenu');
    principal?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: comportementDefilement(window) });
  });

  actualiser();
}
