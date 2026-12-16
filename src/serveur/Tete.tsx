/**
 * Balises de tête propres à la page : title, description, robots, canonical, Open Graph,
 * Twitter Cards et JSON-LD (WebSite, BreadcrumbList, Article). Propriétaire : seo.
 *
 * Contrat : reçoit le contexte, ne lit aucun fichier, n'appelle aucun service tiers.
 * (charset, viewport, CSP et lang sont posés par Document.tsx.)
 *
 * Règles :
 * - noindex dès que le site n'est pas indexable (dev, aperçu, production sans urlBase)
 *   ou que la route ne l'est pas (404) ;
 * - canonical, og:url et JSON-LD uniquement si la page est indexable : ils exigent une URL
 *   absolue, donc un domaine connu (urlBase) ; sans domaine, aucune URL inventée ;
 * - le JSON-LD ne décrit que ce qui est visible : le fil d'Ariane (gabarit rubrique, mêmes noms
 *   que le fil visible), la date « Dernière vérification » (Article). Aucune FAQ : le schéma de
 *   contenu n'a pas de bloc FAQ visible ; Organization/Person : aucune entité éditrice décidée ;
 * - pas d'image sociale tant que design-ui n'en fournit pas : pas d'og:image, carte Twitter « summary ».
 */
import type { ContextePage } from './contexte';
import { urlAbsolue } from './contexte';
import { ancetres, type IdRoute } from '../routes';

const SUFFIXE_TITRE = ' | Londres, le guide';

/** Titre Open Graph : le title sans le suffixe de site (og:site_name le porte déjà). */
function titreSocial(titre: string): string {
  return titre.endsWith(SUFFIXE_TITRE) ? titre.slice(0, -SUFFIXE_TITRE.length) : titre;
}

/** JSON sûr dans un <script> : aucune séquence ne peut fermer la balise ni casser l'analyse. */
function jsonSur(donnees: unknown): string {
  return JSON.stringify(donnees)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

type NoeudJsonLd = Record<string, unknown>;

function construireJsonLd(ctx: ContextePage, titrePage: string, miseAJour: string | null): NoeudJsonLd[] {
  const { site, route } = ctx;
  const noeuds: NoeudJsonLd[] = [];
  const url = (chemin: string): string => urlAbsolue(ctx, chemin) ?? '';

  if (route.gabarit === 'accueil') {
    noeuds.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.site.nom,
      url: url('/'),
      inLanguage: 'fr',
    });
  }

  // Fil d'Ariane : seulement là où il est visible (gabarit rubrique), avec les mêmes intitulés.
  if (route.gabarit === 'rubrique') {
    const fil = ancetres(route.id as IdRoute);
    noeuds.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: fil.map((r, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: r.id === 'accueil' ? 'Accueil' : (site.pages.get(r.id as IdRoute)?.page?.titre ?? r.id),
        item: url(r.chemin),
      })),
    });

    // Article : seulement si la date de vérification est affichée sur la page.
    if (miseAJour) {
      noeuds.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: titrePage,
        inLanguage: 'fr',
        dateModified: miseAJour,
        mainEntityOfPage: url(route.chemin),
      });
    }
  }
  return noeuds;
}

export function Tete({ ctx }: { ctx: ContextePage }) {
  const { site, route } = ctx;
  const entree = site.seo[route.id];
  const titre = entree?.title ?? site.site.nom;
  const description = entree?.description;
  const indexable = site.indexable && route.indexable;
  const canonique = indexable ? urlAbsolue(ctx, route.chemin) : null;

  const page = site.pages.get(route.id as IdRoute)?.page ?? null;
  const miseAJour = route.gabarit === 'rubrique' ? (page?.miseAJour ?? null) : null;
  const typeOg = entree?.ogType ?? 'website';
  const titreOg = titreSocial(titre);

  const jsonLd = canonique && page ? construireJsonLd(ctx, page.titre, miseAJour) : [];

  return (
    <>
      <title>{titre}</title>
      {description && <meta name="description" content={description} />}
      <meta name="robots" content={indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow'} />
      {canonique && <link rel="canonical" href={canonique} />}
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="icon" href="/favicon.ico" sizes="48x48" />
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      <meta name="theme-color" content="#0A1428" />
      <meta property="og:site_name" content={site.site.nom} />
      <meta property="og:locale" content="fr_FR" />
      <meta property="og:type" content={typeOg} />
      <meta property="og:title" content={titreOg} />
      {description && <meta property="og:description" content={description} />}
      {canonique && <meta property="og:url" content={canonique} />}
      {typeOg === 'article' && miseAJour && <meta property="article:modified_time" content={miseAJour} />}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={titreOg} />
      {description && <meta name="twitter:description" content={description} />}
      {jsonLd.map((noeud, i) => (
        <script
          key={i}
          type="application/ld+json"
          // Seul usage autorisé de dangerouslySetInnerHTML (contrat §4) : JSON produit par le code, échappé par jsonSur.
          dangerouslySetInnerHTML={{ __html: jsonSur(noeud) }}
        />
      ))}
    </>
  );
}
