/**
 * Pré-rendu statique : écrit dist/<route>/index.html et dist/404.html à partir du bundle SSR.
 * Propriétaire : referent-code.
 *
 * Usage : node scripts/prerendu.mjs              → mode « apercu » (toutes les routes, noindex)
 *         node scripts/prerendu.mjs --production → mode « production » (données à vérifier exclues)
 * Prérequis : `vite build` (dist/ + manifeste) puis `vite build --ssr … --outDir dist-ssr`.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { genererPlanDuSite } from './plan-du-site.mjs';

const mode = process.argv.includes('--production') ? 'production' : 'apercu';
const DIST = resolve('dist');
const DIST_SSR = resolve('dist-ssr');

function echec(message) {
  console.error(`\n[prerendu] ÉCHEC (${mode})\n${message}\n`);
  process.exit(1);
}

const cheminManifeste = join(DIST, '.vite', 'manifest.json');
if (!existsSync(cheminManifeste)) echec('Manifeste client introuvable : lance d’abord `vite build`.');
const manifeste = JSON.parse(readFileSync(cheminManifeste, 'utf8'));

function entree(cle) {
  const e = manifeste[cle];
  if (!e) echec(`Entrée « ${cle} » absente du manifeste client.`);
  return e;
}

const styles = entree('src/styles/principal.css');
const script = entree('src/client/principal.ts');
const ressources = {
  css: [styles.file, ...(script.css ?? [])].map((f) => `/${f}`),
  js: [`/${script.file}`],
};

const cheminServeur = join(DIST_SSR, 'entree-serveur.js');
if (!existsSync(cheminServeur)) echec('Bundle SSR introuvable : lance d’abord `vite build --ssr src/serveur/entree-serveur.tsx --outDir dist-ssr`.');
const serveur = await import(pathToFileURL(cheminServeur).href);

let site;
try {
  site = serveur.preparer(mode);
} catch (e) {
  echec(e instanceof Error ? e.message : String(e));
}

const routes = serveur.routesAGenerer(site);
for (const route of routes) {
  const html = serveur.rendre(site, route.id, ressources);
  const cible = join(DIST, route.fichier);
  mkdirSync(dirname(cible), { recursive: true });
  writeFileSync(cible, html, 'utf8');
  console.log(`[prerendu] ${route.chemin.padEnd(44)} → dist/${route.fichier}`);
}

genererPlanDuSite({ dist: DIST, ...serveur.donneesPlanDuSite(site) });

const rapport = [
  `Rapport de contenu, mode ${mode}, ${new Date().toISOString()}`,
  `Pages générées : ${routes.length}`,
  ...site.rapport,
].join('\n');
writeFileSync(join(DIST_SSR, 'rapport-contenu.txt'), `${rapport}\n`, 'utf8');
console.log(`\n[prerendu] ${routes.length} page(s) écrites (mode ${mode}). Rapport : dist-ssr/rapport-contenu.txt`);
for (const ligne of site.rapport) console.log(`  - ${ligne}`);
