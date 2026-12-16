/**
 * Contrôle SEO automatique du dossier dist/ (HTML pré-rendu). Propriétaire : seo.
 * Aucune dépendance, aucun accès réseau, ne modifie rien.
 *
 * Usage (depuis la racine du projet, après `npm run build` ou `npm run build:production`) :
 *   node scripts/verifier-seo.mjs                      contrôle de dist/ (aperçu)
 *   node scripts/verifier-seo.mjs --production         + statuts SEO « provisoire » refusés, pages absentes tolérées
 *   node scripts/verifier-seo.mjs --exiger-indexable   + le site doit être ouvert à l'indexation (urlBase renseigné)
 *   node scripts/verifier-seo.mjs --dist autre-dossier --seo autre/seo.json
 *   node scripts/verifier-seo.mjs --details            affiche aussi les contrôles réussis par page
 *
 * Code de sortie : 0 = aucune erreur (les avertissements n'échouent pas), 1 = au moins une erreur.
 *
 * Le mode d'indexation est déduit de dist/robots.txt : `Disallow: /` = site non indexable
 * (toutes les pages doivent porter noindex, pas de sitemap, pas de canonical) ; `Allow: /` =
 * site indexable (canonical, sitemap et JSON-LD attendus, noindex interdit hors 404).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';

// ------------------------------------------------------------------ arguments

const args = process.argv.slice(2);
const option = (nom) => {
  const i = args.indexOf(nom);
  return i >= 0 ? args[i + 1] : undefined;
};
const PRODUCTION = args.includes('--production');
const EXIGER_INDEXABLE = args.includes('--exiger-indexable');
const DETAILS = args.includes('--details');
const DIST = resolve(option('--dist') ?? 'dist');
const CHEMIN_SEO = resolve(option('--seo') ?? join('contenu', 'seo.json'));

// ------------------------------------------------------------------ seuils (indicatifs, voir docs/SEO.md)

const TITRE_MIN = 25;
const TITRE_MAX = 60;
const DESC_MIN = 70;
const DESC_MAX = 160;
/** Formules interdites dans title et description (garde-fous anti-IA, correction de l'accueil). */
const FORMULES_INTERDITES = [
  'toutes les clés',
  'incontournable',
  'magique',
  'expérience unique',
  'plongez',
  'inoubliable',
  'maquette',
  'lorem',
  'à vérifier',
];

// ------------------------------------------------------------------ utilitaires

const resultats = []; // { page, niveau: 'erreur' | 'avert' | 'ok', message }
const comptes = new Map(); // page -> nombre de contrôles
function noter(page, niveau, message) {
  resultats.push({ page, niveau, message });
}
function controle(page, ok, messageEchec, niveauEchec = 'erreur', messageOk = null) {
  comptes.set(page, (comptes.get(page) ?? 0) + 1);
  if (ok) {
    if (messageOk) noter(page, 'ok', messageOk);
  } else {
    noter(page, niveauEchec, messageEchec);
  }
  return ok;
}

function decoder(t) {
  return t
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}
function texte(htmlFragment) {
  return decoder(htmlFragment.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
}

const RE_BALISE = /<([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>=`]+))?)*)\s*\/?>/g;
const RE_ATTR = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=`]+)))?/g;
function attributs(brut) {
  const a = {};
  for (const m of brut.matchAll(RE_ATTR)) a[m[1].toLowerCase()] = decoder(m[2] ?? m[3] ?? m[4] ?? '');
  return a;
}
function balises(html, nom) {
  const sortie = [];
  for (const m of html.matchAll(RE_BALISE)) {
    if (m[1].toLowerCase() === nom) sortie.push({ attrs: attributs(m[2]), index: m.index, brut: m[0] });
  }
  return sortie;
}

function listerHtml(dossier) {
  const sortie = [];
  const parcourir = (d) => {
    for (const nom of readdirSync(d)) {
      const chemin = join(d, nom);
      if (statSync(chemin).isDirectory()) {
        if (nom === '.vite' || nom === 'assets') continue;
        parcourir(chemin);
      } else if (nom.endsWith('.html')) sortie.push(chemin);
    }
  };
  parcourir(dossier);
  return sortie;
}

/** `dist/transports/index.html` → `/transports/` ; `dist/404.html` → `/404.html`. */
function urlDeFichier(chemin) {
  const rel = relative(DIST, chemin).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}
/** URL interne → fichier attendu dans dist/, ou null. */
function fichierDeUrl(chemin) {
  if (chemin.endsWith('/')) return join(DIST, chemin, 'index.html');
  return join(DIST, chemin);
}

// ------------------------------------------------------------------ lecture des entrées

if (!existsSync(DIST)) {
  console.error(`ERREUR : dossier introuvable : ${DIST}\nLance d'abord « npm run build » (ou « npm run build:production »).`);
  process.exit(1);
}
if (!existsSync(CHEMIN_SEO)) {
  console.error(`ERREUR : fichier SEO introuvable : ${CHEMIN_SEO}`);
  process.exit(1);
}
let seo;
try {
  seo = JSON.parse(readFileSync(CHEMIN_SEO, 'utf8'));
} catch (e) {
  console.error(`ERREUR : ${CHEMIN_SEO} n'est pas un JSON valide (${e.message})`);
  process.exit(1);
}

const GLOBAL = 'site entier';
const robotsChemin = join(DIST, 'robots.txt');
const sitemapChemin = join(DIST, 'sitemap.xml');
const robots = existsSync(robotsChemin) ? readFileSync(robotsChemin, 'utf8') : null;
const sitemapPresent = existsSync(sitemapChemin);

controle(GLOBAL, robots !== null, 'dist/robots.txt absent');
const robotsBloquant = robots !== null && /^\s*Disallow:\s*\/\s*$/m.test(robots);
const robotsOuvert = robots !== null && !robotsBloquant && /^\s*Allow:\s*\/\s*$/m.test(robots);
controle(GLOBAL, robotsBloquant || robotsOuvert, 'dist/robots.txt : ni « Disallow: / » ni « Allow: / » reconnu');
const SITE_INDEXABLE = robotsOuvert;

if (EXIGER_INDEXABLE) {
  controle(GLOBAL, SITE_INDEXABLE, 'le site devrait être indexable (--exiger-indexable) mais robots.txt est bloquant : renseigner urlBase dans contenu/site.json et construire en production');
}

// sitemap
const urlsSitemap = new Map(); // loc -> lastmod|null
if (SITE_INDEXABLE) {
  controle(GLOBAL, /^\s*Sitemap:\s*https:\/\/\S+\/sitemap\.xml\s*$/m.test(robots), 'robots.txt ouvert sans ligne « Sitemap: https://…/sitemap.xml »');
  if (controle(GLOBAL, sitemapPresent, 'sitemap.xml absent alors que le site est indexable')) {
    const xml = readFileSync(sitemapChemin, 'utf8');
    controle(GLOBAL, xml.includes('http://www.sitemaps.org/schemas/sitemap/0.9'), 'sitemap.xml : espace de noms absent');
    for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = /<loc>([\s\S]*?)<\/loc>/.exec(m[1]);
      const lm = /<lastmod>([\s\S]*?)<\/lastmod>/.exec(m[1]);
      if (loc) urlsSitemap.set(decoder(loc[1].trim()), lm ? lm[1].trim() : null);
    }
    controle(GLOBAL, urlsSitemap.size > 0, 'sitemap.xml ne contient aucune URL');
    for (const [loc, lm] of urlsSitemap) {
      controle(GLOBAL, /^https:\/\//.test(loc), `sitemap.xml : URL non HTTPS : ${loc}`);
      controle(GLOBAL, !/\.html$/.test(loc), `sitemap.xml : URL en .html : ${loc}`);
      if (lm !== null) controle(GLOBAL, /^\d{4}-\d{2}-\d{2}$/.test(lm), `sitemap.xml : lastmod invalide pour ${loc} : ${lm}`);
    }
  }
} else {
  controle(GLOBAL, !sitemapPresent, 'sitemap.xml présent dans dist/ alors que le site est non indexable');
}

// ------------------------------------------------------------------ pages

const fichiers = listerHtml(DIST);
const pages = new Map(); // url -> { fichier, html, head, body, ids:Set }
for (const f of fichiers) {
  const url = urlDeFichier(f);
  const html = readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const iFin = html.search(/<\/head>/i);
  const head = iFin >= 0 ? html.slice(0, iFin) : '';
  const body = iFin >= 0 ? html.slice(iFin) : html;
  const ids = new Set();
  for (const m of html.matchAll(/\sid\s*=\s*"([^"]*)"/g)) ids.add(m[1]);
  pages.set(url, { fichier: f, html, head, body, ids });
}

// Pages attendues : une par entrée de seo.json (canonical null = 404).
const attendues = Object.entries(seo).map(([id, e]) => ({ id, entree: e, url: e.canonical ?? '/404.html' }));
for (const url of pages.keys()) {
  const connue = attendues.some((a) => a.url === url);
  controle(url, connue, `page générée sans entrée dans contenu/seo.json : ${url}`);
  controle(url, url === '/404.html' || !url.endsWith('.html'), `URL en .html publiée : ${url} (seule /404.html est admise)`);
}
for (const a of attendues) {
  const presente = pages.has(a.url);
  controle(
    a.id,
    presente,
    `page attendue non générée : ${a.url} (dist/${a.url === '/404.html' ? '404.html' : a.url.slice(1) + 'index.html'})`,
    PRODUCTION ? 'avert' : 'erreur',
  );
  if (PRODUCTION) {
    controle(a.id, a.entree.statut !== 'provisoire', 'statut SEO « provisoire » : à lever dans contenu/seo.json une fois la page publiable');
  }
}

const titresVus = new Map();
const descriptionsVues = new Map();
const liensEntrants = new Map(); // url -> Set(urls sources)

for (const a of attendues) {
  const p = pages.get(a.url);
  if (!p) continue;
  const nom = a.url;
  const est404 = a.url === '/404.html';
  const attendIndex = SITE_INDEXABLE && !est404;

  // ---- langue
  const htmlTag = balises(p.html, 'html')[0];
  controle(nom, htmlTag?.attrs.lang === 'fr', `<html lang="fr"> attendu (trouvé : ${htmlTag?.attrs.lang ?? 'aucun'})`);
  controle(nom, !/hreflang\s*=/.test(p.head), 'hreflang présent : inutile (une seule langue)');

  // ---- title
  const titres = [...p.head.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/g)];
  let titre = '';
  if (controle(nom, titres.length === 1, `${titres.length} balise(s) <title> (une seule attendue)`)) {
    titre = texte(titres[0][1]);
    controle(nom, titre.length > 0, '<title> vide');
    controle(nom, titre === a.entree.title, `<title> différent de contenu/seo.json : « ${titre} » au lieu de « ${a.entree.title} »`);
    if (!est404) {
      controle(nom, titre.length >= TITRE_MIN && titre.length <= TITRE_MAX, `<title> de ${titre.length} caractères (visé : ${TITRE_MIN} à ${TITRE_MAX}) : « ${titre} »`, 'avert');
      if (titresVus.has(titre)) controle(nom, false, `<title> identique à celui de ${titresVus.get(titre)}`);
      else titresVus.set(titre, nom);
    }
  }

  // ---- metas
  const metas = balises(p.head, 'meta');
  const meta = (cle, valeur) => metas.find((m) => m.attrs[cle] === valeur)?.attrs.content;
  const nbDescriptions = metas.filter((m) => m.attrs.name === 'description').length;
  const description = meta('name', 'description') ?? '';
  if (controle(nom, nbDescriptions === 1, `${nbDescriptions} meta description (une seule attendue)`)) {
    controle(nom, description === a.entree.description, 'meta description différente de contenu/seo.json');
    if (!est404) {
      controle(nom, description.length >= DESC_MIN && description.length <= DESC_MAX, `meta description de ${description.length} caractères (visé : ${DESC_MIN} à ${DESC_MAX})`, 'avert');
      if (descriptionsVues.has(description)) controle(nom, false, `meta description identique à celle de ${descriptionsVues.get(description)}`);
      else descriptionsVues.set(description, nom);
    }
  }
  const brut = `${titre} ${description}`.toLowerCase();
  for (const f of FORMULES_INTERDITES) {
    controle(nom, !brut.includes(f), `formule à éviter dans title/description : « ${f} »`);
  }
  controle(nom, !/!/.test(`${titre}${description}`), 'point d’exclamation dans title/description');

  // ---- robots
  const robotsMeta = (meta('name', 'robots') ?? '').toLowerCase();
  const noindex = robotsMeta.includes('noindex');
  controle(nom, robotsMeta !== '', 'meta robots absente');
  if (est404) controle(nom, noindex, '404 : « noindex » obligatoire');
  else if (SITE_INDEXABLE) controle(nom, !noindex, 'page publique en noindex alors que le site est indexable');
  else controle(nom, noindex, 'site non indexable : « noindex » attendu sur toutes les pages');

  // ---- canonical
  const canoniques = balises(p.head, 'link').filter((l) => (l.attrs.rel ?? '').toLowerCase() === 'canonical');
  if (attendIndex) {
    if (controle(nom, canoniques.length === 1, `${canoniques.length} canonical (un seul attendu)`)) {
      const href = canoniques[0].attrs.href ?? '';
      controle(nom, /^https:\/\/[^/\s]+/.test(href), `canonical non absolu en HTTPS : ${href}`);
      controle(nom, !/\.html$/.test(href) && href.endsWith('/'), `canonical doit finir par « / » et sans .html : ${href}`);
      controle(nom, href.endsWith(a.url), `canonical (${href}) ne correspond pas à l'URL de la page (${a.url})`);
      controle(nom, meta('property', 'og:url') === href, 'og:url différent du canonical');
      if (urlsSitemap.size > 0) {
        controle(nom, urlsSitemap.has(href), `URL canonique absente du sitemap.xml : ${href}`);
      }
    }
  } else {
    controle(nom, canoniques.length === 0, 'canonical présent sur une page noindex (signaux contradictoires)');
  }
  if (est404 && urlsSitemap.size > 0) {
    controle(nom, ![...urlsSitemap.keys()].some((u) => u.endsWith('404.html')), 'la 404 ne doit pas figurer dans le sitemap');
  }

  // ---- Open Graph et Twitter
  controle(nom, meta('property', 'og:site_name') !== undefined, 'og:site_name absent');
  controle(nom, meta('property', 'og:locale') === 'fr_FR', 'og:locale « fr_FR » attendu');
  controle(nom, meta('property', 'og:type') === (a.entree.ogType ?? 'website'), `og:type différent de seo.json (${meta('property', 'og:type') ?? 'absent'})`);
  controle(nom, meta('property', 'og:title') === a.entree.ogTitle, `og:title différent de seo.json (« ${meta('property', 'og:title') ?? 'absent'} »)`);
  controle(nom, meta('property', 'og:description') === a.entree.ogDescription, 'og:description différente de seo.json');
  controle(nom, meta('name', 'twitter:card') !== undefined, 'twitter:card absent');
  controle(nom, meta('name', 'twitter:title') === a.entree.ogTitle, 'twitter:title différent de og:title');
  const ogImage = meta('property', 'og:image');
  if (ogImage !== undefined) {
    controle(nom, /^https:\/\//.test(ogImage), `og:image non absolue en HTTPS : ${ogImage}`);
    controle(nom, (meta('property', 'og:image:alt') ?? '') !== '', 'og:image sans og:image:alt');
  } else {
    controle(nom, true, '', 'avert');
  }

  // ---- titres h1..h6
  const enTetes = [...p.body.replace(/<script[\s\S]*?<\/script>/gi, '').matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ niveau: Number(m[1]), texte: texte(m[2]) }));
  const h1 = enTetes.filter((h) => h.niveau === 1);
  if (controle(nom, h1.length === 1, `${h1.length} balise(s) <h1> (une seule attendue)`)) {
    controle(nom, h1[0].texte.length > 0, '<h1> vide');
    controle(nom, h1[0].texte === a.entree.h1, `<h1> différent de seo.json : « ${h1[0].texte} » au lieu de « ${a.entree.h1} »`);
  }
  let precedent = 0;
  let saut = null;
  for (const h of enTetes) {
    if (h.niveau > precedent + 1 && saut === null) saut = `h${precedent || '(aucun)'} puis h${h.niveau} : « ${h.texte} »`;
    if (h.texte === '') noter(nom, 'erreur', `titre h${h.niveau} vide`);
    precedent = h.niveau;
  }
  controle(nom, saut === null, `saut de niveau de titre : ${saut}`);
  controle(nom, enTetes.length === 0 || enTetes[0].niveau === 1, 'le premier titre de la page doit être le h1');

  // ---- images
  for (const m of balises(p.body, 'img')) {
    const src = m.attrs.src ?? '(sans src)';
    controle(nom, 'alt' in m.attrs, `<img> sans attribut alt : ${src}`);
    controle(nom, !/\.(jpe?g|png|webp|avif)$/i.test(m.attrs.alt ?? ''), `alt qui ressemble à un nom de fichier : ${src}`, 'avert');
    controle(nom, m.attrs.width !== undefined && m.attrs.height !== undefined, `<img> sans width/height (décalage de mise en page) : ${src}`, 'avert');
  }

  // ---- JSON-LD
  const blocs = [...p.html.matchAll(/<script\s+[^>]*type\s*=\s*"application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const noeuds = [];
  for (const [i, b] of blocs.entries()) {
    try {
      noeuds.push(JSON.parse(b[1]));
    } catch (e) {
      controle(nom, false, `JSON-LD n°${i + 1} invalide : ${e.message}`);
    }
  }
  const types = noeuds.map((n) => n['@type']);
  for (const n of noeuds) {
    controle(nom, n['@context'] === 'https://schema.org', 'JSON-LD : @context « https://schema.org » attendu');
    controle(nom, !['FAQPage', 'Organization', 'Person', 'LocalBusiness', 'Restaurant'].includes(n['@type']), `JSON-LD ${n['@type']} interdit à ce stade (contenu visible ou entité éditrice absents)`);
    controle(nom, !JSON.stringify(n).includes('aggregateRating'), 'JSON-LD : aggregateRating interdit (aucun avis collecté)');
    const urlsLd = JSON.stringify(n).match(/https?:\/\/[^"]+/g) ?? [];
    for (const u of urlsLd) {
      if (u.startsWith('https://schema.org')) continue;
      controle(nom, /^https:\/\//.test(u) && !/\.html$/.test(u), `JSON-LD : URL non HTTPS ou en .html : ${u}`);
    }
  }
  const filVisible = [...(/<nav[^>]*class="fil"[^>]*>([\s\S]*?)<\/nav>/.exec(p.body)?.[1] ?? '').matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => texte(m[1]));
  const tempsVisible = /<time\b[^>]*datetime="([^"]+)"/.exec(p.body)?.[1] ?? null;
  if (attendIndex) {
    if (a.url === '/') controle(nom, types.includes('WebSite'), 'JSON-LD WebSite attendu sur l’accueil');
    if (filVisible.length > 0) {
      const fil = noeuds.find((n) => n['@type'] === 'BreadcrumbList');
      if (controle(nom, fil !== undefined, 'JSON-LD BreadcrumbList attendu (fil d’Ariane visible)') && fil) {
        const noms = (fil.itemListElement ?? []).map((e) => e.name);
        controle(nom, JSON.stringify(noms) === JSON.stringify(filVisible), `BreadcrumbList différent du fil d’Ariane visible : ${JSON.stringify(noms)} contre ${JSON.stringify(filVisible)}`);
        const positions = (fil.itemListElement ?? []).map((e) => e.position);
        controle(nom, positions.every((x, i) => x === i + 1), 'BreadcrumbList : positions non consécutives');
      }
    } else {
      controle(nom, !types.includes('BreadcrumbList'), 'BreadcrumbList présent sans fil d’Ariane visible');
    }
    const article = noeuds.find((n) => n['@type'] === 'Article');
    if (article) {
      controle(nom, tempsVisible !== null && article.dateModified === tempsVisible, `Article.dateModified (${article.dateModified}) différent de la date visible (${tempsVisible ?? 'aucune'})`);
      controle(nom, article.headline === h1[0]?.texte, 'Article.headline différent du h1');
    }
    // lastmod du sitemap = date visible
    const loc = [...urlsSitemap.keys()].find((u) => u.endsWith(a.url));
    if (loc && tempsVisible) controle(nom, urlsSitemap.get(loc) === tempsVisible, `lastmod du sitemap (${urlsSitemap.get(loc) ?? 'absent'}) différent de la date visible (${tempsVisible})`);
  } else {
    controle(nom, noeuds.length === 0, 'JSON-LD présent sur une page noindex (sans URL absolue fiable)');
  }

  // ---- liens
  for (const m of balises(p.body, 'a')) {
    const href = m.attrs.href;
    if (href === undefined) continue;
    if (/^(mailto:|tel:|javascript:)/i.test(href)) continue;
    if (/^https?:\/\//i.test(href)) {
      if (m.attrs.target === '_blank') controle(nom, /noopener/.test(m.attrs.rel ?? ''), `lien externe en target="_blank" sans rel="noopener" : ${href}`, 'avert');
      continue;
    }
    if (href.startsWith('//')) continue;
    const [sansAncre, ancre] = href.split('#');
    const [chemin] = sansAncre.split('?');
    const cible = chemin === '' ? a.url : chemin.startsWith('/') ? chemin : new URL(chemin, `https://x${a.url}`).pathname;
    controle(nom, !/\.html(#|$)/.test(href) || cible === '/404.html', `lien interne en .html : ${href}`);
    const dossierSansBarre = !cible.endsWith('/') && !/\.[a-z0-9]+$/i.test(cible);
    controle(nom, !dossierSansBarre, `lien interne sans « / » final : ${href}`, 'avert');
    const fichierCible = fichierDeUrl(cible);
    const existe = existsSync(fichierCible) && statSync(fichierCible).isFile();
    if (!controle(nom, existe, `lien interne cassé (404) : ${href}`)) continue;
    if (cible !== a.url) {
      if (!liensEntrants.has(cible)) liensEntrants.set(cible, new Set());
      liensEntrants.get(cible).add(a.url);
    }
    if (ancre) {
      const pageCible = pages.get(cible);
      if (pageCible) controle(nom, pageCible.ids.has(decodeURIComponent(ancre)), `ancre introuvable : ${href}`);
    }
  }
}

// ---- pages orphelines (hors accueil et 404)
for (const a of attendues) {
  if (a.url === '/' || a.url === '/404.html' || !pages.has(a.url)) continue;
  controle(a.url, (liensEntrants.get(a.url)?.size ?? 0) > 0, 'page orpheline : aucun lien interne ne pointe vers elle', PRODUCTION ? 'avert' : 'erreur');
}

// ------------------------------------------------------------------ sortie lisible

const erreurs = resultats.filter((r) => r.niveau === 'erreur');
const avertissements = resultats.filter((r) => r.niveau === 'avert');
const modeTexte = SITE_INDEXABLE ? 'site indexable (robots.txt ouvert)' : 'site non indexable (robots.txt bloquant : aperçu, ou production sans urlBase)';

console.log('Contrôle SEO de dist/');
console.log(`Dossier : ${DIST}`);
console.log(`Mode : ${modeTexte}${PRODUCTION ? ', exigences de production' : ''}`);
console.log(`Pages analysées : ${[...pages.keys()].filter((u) => attendues.some((a) => a.url === u)).length} sur ${attendues.length} attendues\n`);

const ordre = [GLOBAL, ...attendues.map((a) => a.url), ...attendues.map((a) => a.id)];
const vus = new Set();
for (const cle of [...ordre, ...comptes.keys()]) {
  if (vus.has(cle) || !comptes.has(cle)) continue;
  vus.add(cle);
  const lignes = resultats.filter((r) => r.page === cle && (r.niveau !== 'ok' || DETAILS));
  const e = resultats.filter((r) => r.page === cle && r.niveau === 'erreur').length;
  const w = resultats.filter((r) => r.page === cle && r.niveau === 'avert').length;
  const etat = e > 0 ? 'ERREUR' : w > 0 ? 'AVERTISSEMENT' : 'OK';
  console.log(`[${etat}] ${cle}  (${comptes.get(cle)} contrôles, ${e} erreur(s), ${w} avertissement(s))`);
  for (const l of lignes) {
    const marque = l.niveau === 'erreur' ? '  ERREUR :' : l.niveau === 'avert' ? '  avertissement :' : '  ok :';
    console.log(`${marque} ${l.message}`);
  }
}

console.log('\nBilan');
console.log(`  Contrôles effectués : ${[...comptes.values()].reduce((s, n) => s + n, 0)}`);
console.log(`  Erreurs : ${erreurs.length}`);
console.log(`  Avertissements : ${avertissements.length}`);
console.log('  Non contrôlé ici : redirections http/https, www, barre finale, vrai code 404, en-têtes de cache (à voir sur l’hébergement) ; validation externe du JSON-LD ; aperçus de partage.');
if (erreurs.length > 0) {
  console.log('\nRésultat : ÉCHEC. Corriger les erreurs ci-dessus puis relancer.');
  process.exit(1);
}
console.log('\nRésultat : réussite (aucune erreur).');
