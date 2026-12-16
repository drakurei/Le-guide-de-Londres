/**
 * Adapte dist/ à un hébergement sous un sous-chemin (GitHub Pages : /<nom-du-depot>/).
 *
 * Le site est pré-rendu avec des chemins absolus depuis la racine (/transports/, /assets/…).
 * Ce script ajoute le préfixe à ces chemins dans les HTML (href, src, srcSet) et dans le CSS
 * (url(/…)), sans toucher au code source du site. Il vérifie ensuite que chaque lien interne
 * mène à un fichier existant et échoue sinon.
 *
 * Usage : node .github/deploiement/sous-chemin.mjs <dossier> <préfixe>
 * Exemple : node .github/deploiement/sous-chemin.mjs dist /Le-guide-de-Londres
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const [dossier, prefixeBrut] = process.argv.slice(2);
if (!dossier || !prefixeBrut || !prefixeBrut.startsWith('/') || prefixeBrut.endsWith('/')) {
  console.error('Usage : node sous-chemin.mjs <dossier> </prefixe> (sans barre finale)');
  process.exit(2);
}
const PREFIXE = prefixeBrut;

function fichiers(racine) {
  const sortie = [];
  for (const nom of readdirSync(racine)) {
    const chemin = join(racine, nom);
    if (statSync(chemin).isDirectory()) sortie.push(...fichiers(chemin));
    else sortie.push(chemin);
  }
  return sortie;
}

/** Ajoute le préfixe à un chemin absolu depuis la racine ; laisse le reste intact. */
function prefixer(url) {
  return url.startsWith('/') && !url.startsWith('//') ? PREFIXE + url : url;
}

function reecrireHtml(texte) {
  return texte
    .replace(/(\s(?:href|src)=")(\/(?!\/)[^"]*)"/g, (_, debut, url) => `${debut}${prefixer(url)}"`)
    .replace(/(\ssrcSet=")([^"]*)"/gi, (_, debut, liste) => {
      const adaptee = liste
        .split(',')
        .map((element) => {
          const brut = element.trim();
          const espace = brut.search(/\s/);
          const url = espace === -1 ? brut : brut.slice(0, espace);
          const reste = espace === -1 ? '' : brut.slice(espace);
          return prefixer(url) + reste;
        })
        .join(', ');
      return `${debut}${adaptee}"`;
    });
}

function reecrireCss(texte) {
  return texte.replace(/url\((["']?)(\/(?!\/)[^)"']*)\1\)/g, (_, guillemet, url) => `url(${guillemet}${prefixer(url)}${guillemet})`);
}

let html = 0;
let css = 0;
for (const fichier of fichiers(dossier)) {
  if (fichier.endsWith('.html')) {
    writeFileSync(fichier, reecrireHtml(readFileSync(fichier, 'utf8')));
    html += 1;
  } else if (fichier.endsWith('.css')) {
    writeFileSync(fichier, reecrireCss(readFileSync(fichier, 'utf8')));
    css += 1;
  }
}

// Vérification : plus aucun chemin racine non préfixé, et chaque cible existe dans dossier.
const erreurs = [];
function cibleExiste(url) {
  const sansAncre = url.split('#')[0].split('?')[0];
  const local = sansAncre.slice(PREFIXE.length) || '/';
  const chemin = join(dossier, local);
  if (local.endsWith('/')) return existsSync(join(chemin, 'index.html'));
  return existsSync(chemin);
}
function verifier(fichier, urls) {
  for (const url of urls) {
    if (url.startsWith('//') || !url.startsWith('/')) continue;
    if (!url.startsWith(PREFIXE + '/')) erreurs.push(`${relative(dossier, fichier)} : chemin non préfixé ${url}`);
    else if (!cibleExiste(url)) erreurs.push(`${relative(dossier, fichier)} : cible introuvable ${url}`);
  }
}
for (const fichier of fichiers(dossier)) {
  if (fichier.endsWith('.html')) {
    const texte = readFileSync(fichier, 'utf8');
    const urls = [...texte.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
    for (const m of texte.matchAll(/\ssrcSet="([^"]*)"/gi)) {
      urls.push(...m[1].split(',').map((e) => e.trim().split(/\s+/)[0]));
    }
    verifier(fichier, urls);
  } else if (fichier.endsWith('.css')) {
    const texte = readFileSync(fichier, 'utf8');
    verifier(fichier, [...texte.matchAll(/url\(["']?(\/[^)"']*)["']?\)/g)].map((m) => m[1]));
  }
}

if (erreurs.length > 0) {
  console.error(`Échec : ${erreurs.length} problème(s) de chemin.`);
  for (const e of [...new Set(erreurs)].slice(0, 30)) console.error(' - ' + e);
  process.exit(1);
}
console.log(`Préfixe ${PREFIXE} appliqué : ${html} page(s) HTML, ${css} feuille(s) CSS. Tous les liens internes sont valides.`);
