/**
 * Point d'entrée client, chargé sur toutes les pages (type="module", donc différé).
 * Propriétaire : front-js-ts.
 * Étape 1 : pas de React côté client. Budget : 8 Ko compressés. Aucun réseau, aucune analytique.
 * Contrat : le contenu reste complet et utilisable sans ce script (amélioration progressive).
 * Balisage attendu : docs/CLIENT.md.
 */
import { initChecklists } from './comportements/checklist';
import { initMenu } from './comportements/menu';
import { initRetourHaut } from './comportements/retour-haut';
import { initSommaire } from './comportements/sommaire';
import { initApparition, initEntete, initMots } from './comportements/defilement';

document.documentElement.classList.add('js');

// Chaque comportement est isolé : l'échec de l'un n'empêche pas les autres.
// initMots en premier : le CSS ne masque les mots qu'avant `.est-compose`.
for (const init of [initMots, initEntete, initMenu, initChecklists, initRetourHaut, initSommaire, initApparition]) {
  try {
    init();
  } catch (erreur) {
    console.warn('Comportement non initialisé', erreur);
  }
}
