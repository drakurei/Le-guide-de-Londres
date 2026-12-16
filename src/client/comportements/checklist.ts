/**
 * Checklist interactive. Propriétaire : front-js-ts. Contrat de balisage : docs/CLIENT.md.
 * Les cases sont de vraies cases à cocher, utilisables sans JavaScript. Ici : mémorisation dans
 * localStorage (si disponible, sans cookie), compteur « x sur y » (région aria-live polie)
 * et bouton « Tout décocher ».
 */
import { ecrireCochees, libelleCompteur, lireCochees } from '../../lib/checklist';
import { creerStockageSur, stockageLocal, type StockageSur } from '../../lib/stockage';

export function initChecklists(racine: ParentNode = document): void {
  const stockage = creerStockageSur(stockageLocal());
  racine.querySelectorAll<HTMLElement>('[data-checklist]').forEach((c) => initUne(c, stockage));
}

function initUne(conteneur: HTMLElement, stockage: StockageSur): void {
  const id = conteneur.dataset.checklist;
  if (!id) return;

  const cases = Array.from(conteneur.querySelectorAll<HTMLInputElement>('input[type="checkbox"][data-case]')).filter(
    (c) => (c.dataset.case ?? '') !== '',
  );
  if (cases.length === 0) return;
  const ids = cases.map((c) => c.dataset.case ?? '');

  const compteur = conteneur.querySelector<HTMLElement>('[data-checklist-compteur]');
  const reinit = conteneur.querySelector<HTMLButtonElement>('[data-checklist-reinit]');
  const sansMemoire = conteneur.querySelector<HTMLElement>('[data-checklist-sans-memoire]');

  if (compteur && !compteur.hasAttribute('aria-live') && !compteur.closest('[aria-live]')) {
    compteur.setAttribute('aria-live', 'polite');
  }

  // Le stockage fait foi quand il est disponible (écrase aussi la restauration de formulaire du navigateur).
  if (stockage.disponible) {
    const cochees = new Set(lireCochees(stockage, id, ids));
    cases.forEach((c) => {
      c.checked = cochees.has(c.dataset.case ?? '');
    });
  } else if (sansMemoire) {
    sansMemoire.hidden = false;
  }

  function mettreAJourCompteur(): void {
    if (!compteur) return;
    const n = cases.filter((c) => c.checked).length;
    compteur.textContent = libelleCompteur(n, cases.length);
  }

  function memoriser(): void {
    const cochees = cases.filter((c) => c.checked).map((c) => c.dataset.case ?? '');
    const ok = ecrireCochees(stockage, id as string, cochees);
    if (!ok && stockage.disponible && sansMemoire) sansMemoire.hidden = false;
  }

  mettreAJourCompteur();

  conteneur.addEventListener('change', (e) => {
    if (!(e.target instanceof HTMLInputElement) || !cases.includes(e.target)) return;
    memoriser();
    mettreAJourCompteur();
  });

  if (reinit) {
    reinit.hidden = false;
    reinit.addEventListener('click', () => {
      cases.forEach((c) => {
        c.checked = false;
      });
      memoriser();
      mettreAJourCompteur();
    });
  }
}
