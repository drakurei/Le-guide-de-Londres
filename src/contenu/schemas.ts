/**
 * Schémas Zod des contenus : CONTRAT DES DONNÉES (gelé en S0).
 * Propriétaire : referent-code. Les spécialistes demandent toute évolution au référent.
 *
 * Règle « ne jamais inventer » : toute donnée factuelle (tarif, horaire, règle d'entrée,
 * adresse, taux de change) porte un objet `verification`. En production, les données
 * `a-verifier` sont exclues ; en aperçu et en dev, elles s'affichent avec une mention.
 */
import { z } from 'zod';

// ---------------------------------------------------------------- briques

export const DateIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date au format AAAA-MM-JJ attendue');
export const UrlHttps = z.string().regex(/^https:\/\/[^\s"<>]+$/, 'URL commençant par https:// attendue');
export const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'identifiant en minuscules, chiffres et tirets attendu');
export const Texte = z.string().trim().min(1, 'texte vide');
/** Texte enrichi limité : **gras**, *italique*, [libellé](https://… | /chemin/ | #ancre). Jamais de HTML. */
export const TexteRiche = Texte.refine((t) => !/<[a-z/!]/i.test(t), 'le HTML est interdit dans le texte (utiliser **gras**, *italique*, [lien](url))');

export const Verification = z
  .object({
    statut: z.enum(['verifie', 'a-verifier']),
    source: UrlHttps.optional(),
    date: DateIso.optional(),
    par: Texte.optional(),
    note: Texte.optional(),
  })
  .superRefine((v, ctx) => {
    if (v.statut === 'verifie' && (!v.source || !v.date)) {
      ctx.addIssue({ code: 'custom', message: 'une donnée « verifie » exige une source (https) et une date' });
    }
  });

export const LienExterne = z.object({ libelle: Texte, url: UrlHttps });

// ---------------------------------------------------------------- blocs de contenu

const champsVerif = { verification: Verification.optional() };

export const BlocParagraphe = z.object({ type: z.literal('paragraphe'), texte: TexteRiche, ...champsVerif });
export const BlocListe = z.object({ type: z.literal('liste'), ordonnee: z.boolean().optional(), elements: z.array(TexteRiche).min(1), ...champsVerif });
export const BlocEncadre = z.object({
  type: z.literal('encadre'),
  /** officiel = source officielle vérifiée ; a-confirmer = variante sans date ; exemple = interdit en production. */
  variante: z.enum(['officiel', 'a-confirmer', 'conseil', 'exemple']),
  etiquette: Texte.optional(),
  blocs: z.array(z.discriminatedUnion('type', [BlocParagraphe, BlocListe])).min(1),
  liens: z.array(LienExterne).optional(),
  ...champsVerif,
});
export const BlocMiniGrille = z.object({
  type: z.literal('mini-grille'),
  elements: z.array(z.object({ titre: Texte, texte: TexteRiche })).min(1),
  ...champsVerif,
});
export const BlocTableau = z.object({
  type: z.literal('tableau'),
  legende: Texte,
  entetes: z.array(Texte).min(1),
  lignes: z.array(z.array(z.string())).min(1),
  source: LienExterne.optional(),
  /** Obligatoire : un tableau porte toujours des données factuelles. */
  verification: Verification,
});
export const BlocPhoto = z.object({ type: z.literal('photo'), media: Slug, legende: Texte.optional() });
export const BlocChecklist = z.object({ type: z.literal('checklist') });
export const BlocAppel = z.object({ type: z.literal('appel'), libelle: Texte, route: Texte });

export const Bloc = z.discriminatedUnion('type', [
  BlocParagraphe,
  BlocListe,
  BlocEncadre,
  BlocMiniGrille,
  BlocTableau,
  BlocPhoto,
  BlocChecklist,
  BlocAppel,
]);

export const Section = z.object({
  /** Ancre stable (ex. `oyster`) : ne jamais la changer après publication. */
  id: Slug,
  titre: Texte,
  resume: TexteRiche.optional(),
  blocs: z.array(Bloc),
});

// ---------------------------------------------------------------- pages

/** brouillon = jamais publié en production ; pret = publiable si du contenu vérifié subsiste. */
const StatutPage = z.enum(['brouillon', 'pret']);

const champsPage = {
  statut: StatutPage,
  titre: Texte,
  chapo: TexteRiche.optional(),
  /** Date de dernière vérification affichée (= dateModified JSON-LD = lastmod du sitemap). */
  miseAJour: DateIso.optional(),
  sections: z.array(Section),
};

export const PageAccueil = z.object({
  gabarit: z.literal('accueil'),
  etiquette: Texte.optional(),
  photoCouverture: Slug.optional(),
  ...champsPage,
});

export const PageRubrique = z.object({
  gabarit: z.literal('rubrique'),
  surtitre: Texte.optional(),
  photoEntete: Slug.optional(),
  suite: z.object({ libelle: Texte, route: Texte }).optional(),
  ...champsPage,
});

export const PageMentionsLegales = z.object({
  gabarit: z.literal('mentions-legales'),
  ...champsPage,
});

export const Page = z.discriminatedUnion('gabarit', [PageAccueil, PageRubrique, PageMentionsLegales]);

// ---------------------------------------------------------------- fichiers transverses

export const Site = z.object({
  nom: Texte,
  /** Domaine sans barre finale (https://exemple.fr). Vide = domaine inconnu → noindex partout. */
  urlBase: z.union([z.literal(''), z.string().regex(/^https:\/\/[a-z0-9.-]+$/, 'urlBase : https://domaine sans barre finale')]),
  navigation: z.array(z.object({ route: Texte, libelle: Texte })).min(1),
  aParaitre: z.array(z.object({ libelle: Texte, etape: z.union([z.literal(2), z.literal(3)]) })),
  pied: z.object({ phrase: Texte }),
});

export const EntreeSeo = z.object({
  /** provisoire = à valider par seo ; refusé en production. */
  statut: z.enum(['provisoire', 'valide']),
  title: Texte,
  description: Texte,
  ogType: z.enum(['website', 'article']).optional(),
});
export const Seo = z.record(z.string(), EntreeSeo);

export const Media = z.object({
  id: Slug,
  /** Nom du fichier dans `medias/originaux/`. */
  fichier: z.string().regex(/^[a-z0-9-]+\.(jpg|jpeg|png|webp)$/, 'nom de fichier en minuscules attendu'),
  alt: z.string(),
  decorative: z.boolean().optional(),
  titre: Texte,
  auteur: Texte,
  licence: Texte,
  licenceUrl: UrlHttps,
  sourceUrl: UrlHttps,
  modifications: Texte.optional(),
  verification: Verification,
}).refine((m) => m.decorative === true || m.alt.trim().length > 0, 'alt obligatoire sauf image déclarée decorative: true');
export const Medias = z.array(Media);

export const Checklist = z.object({
  groupes: z.array(
    z.object({
      id: Slug,
      titre: Texte,
      elements: z.array(z.object({ id: Slug, libelle: TexteRiche, ...champsVerif })),
    }),
  ),
});

// ---------------------------------------------------------------- étapes 2 et 3 (prévus, vides au départ)

const Coordonnees = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) });

export const Categorie = z.object({ id: Slug, libelle: Texte, ordre: z.number().int().optional() });
export const Quartier = z.object({ id: Slug, nom: Texte });

const champsLieu = {
  id: Slug,
  slug: Slug,
  nom: Texte,
  quartier: Slug,
  adresse: Texte,
  codePostal: Texte,
  coordonnees: Coordonnees,
  resume: TexteRiche,
  tags: z.array(Slug),
  siteOfficiel: UrlHttps.optional(),
  media: Slug.optional(),
  verification: Verification,
};

export const Adresse = z.object({ ...champsLieu, categorie: Slug, prix: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.null()]) });
export const Attraction = z.object({
  ...champsLieu,
  dureeConseillee: Texte.optional(),
  gratuit: z.boolean(),
  reservationConseillee: z.boolean(),
  blocs: z.array(Bloc),
});

export const Itineraire = z.object({
  slug: Slug,
  duree: z.union([z.literal(2), z.literal(3), z.literal(5)]),
  titre: Texte,
  chapo: TexteRiche,
  jours: z.array(
    z.object({
      numero: z.number().int().min(1),
      titre: Texte,
      etapes: z.array(z.object({ ref: Slug, moment: Texte, note: TexteRiche.optional(), trajetVersSuivant: TexteRiche.optional() })),
    }),
  ),
});

const Fourchette = z.object({ min: z.number().nonnegative(), max: z.number().nonnegative() });
export const Budget = z.object({
  deviseBase: z.literal('GBP'),
  tauxEurParGbp: z.object({ valeur: z.number().positive(), date: DateIso, source: UrlHttps }),
  postes: z.array(
    z.object({
      id: Slug,
      libelle: Texte,
      unite: z.enum(['par-nuit', 'par-jour', 'par-trajet', 'forfait']),
      niveaux: z.object({ econome: Fourchette, moyen: Fourchette, confort: Fourchette }),
      verification: Verification,
    }),
  ),
});

export const Conseil = z.object({ id: Slug, titre: Texte, categorie: Slug, blocs: z.array(Bloc) });
