/**
 * Menu mobile (bouton + panneau). Propriétaire : front-js-ts. Contrat de balisage : docs/CLIENT.md.
 * Sans JavaScript, la navigation reste visible : le bouton est `hidden` dans le HTML et
 * n'apparaît qu'ici. Clavier : Entrée/Espace sur le bouton, Échap pour fermer (focus rendu
 * au bouton), Tab piégé entre le bouton et les liens du panneau, clic extérieur ferme.
 */

const FOCUSABLES = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initMenu(racine: ParentNode = document): void {
  const trouveConteneur = racine.querySelector<HTMLElement>('[data-menu]');
  const trouveBouton = trouveConteneur?.querySelector<HTMLButtonElement>('[data-menu-bouton]');
  const trouvePanneau = trouveConteneur?.querySelector<HTMLElement>('[data-menu-panneau]');
  if (!trouveConteneur || !trouveBouton || !trouvePanneau) return;
  // Constantes typées sans null : les fonctions déclarées plus bas ne conservent pas le rétrécissement de type.
  const conteneur: HTMLElement = trouveConteneur;
  const bouton: HTMLButtonElement = trouveBouton;
  const panneau: HTMLElement = trouvePanneau;

  bouton.hidden = false;
  bouton.setAttribute('aria-expanded', 'false');
  panneau.dataset.ouvert = 'false';

  const ouvert = (): boolean => bouton.getAttribute('aria-expanded') === 'true';
  /** Le bouton est affiché seulement en présentation mobile (la feuille de style en décide). */
  const modeMobile = (): boolean => getComputedStyle(bouton).display !== 'none';

  const focusables = (): HTMLElement[] => [
    bouton,
    ...Array.from(panneau.querySelectorAll<HTMLElement>(FOCUSABLES)).filter((e) => !e.hidden),
  ];

  function definir(etat: boolean): void {
    bouton.setAttribute('aria-expanded', String(etat));
    panneau.dataset.ouvert = String(etat);
    if (etat) {
      document.addEventListener('keydown', surClavier);
      document.addEventListener('click', surClic);
    } else {
      document.removeEventListener('keydown', surClavier);
      document.removeEventListener('click', surClic);
    }
  }

  function fermer(rendreLeFocus: boolean): void {
    if (!ouvert()) return;
    definir(false);
    if (rendreLeFocus) bouton.focus();
  }

  function surClavier(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      e.preventDefault();
      fermer(true);
      return;
    }
    if (e.key !== 'Tab') return;
    const liste = focusables();
    const premier = liste[0];
    const dernier = liste[liste.length - 1];
    if (!premier || !dernier) return;
    const actif = document.activeElement;
    if (e.shiftKey && actif === premier) {
      e.preventDefault();
      dernier.focus();
    } else if (!e.shiftKey && actif === dernier) {
      e.preventDefault();
      premier.focus();
    }
  }

  function surClic(e: MouseEvent): void {
    const cible = e.target;
    if (cible instanceof Node && !conteneur.contains(cible)) fermer(false);
  }

  bouton.addEventListener('click', () => {
    if (ouvert()) fermer(false);
    else definir(true);
  });

  // Un clic sur un lien du panneau (ancre de la même page) referme le menu.
  panneau.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('a[href]')) fermer(false);
  });

  // Retour à la présentation bureau : le menu ne doit pas rester « ouvert » en mémoire.
  window.addEventListener('resize', () => {
    if (ouvert() && !modeMobile()) fermer(false);
  });
}
