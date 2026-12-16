/** Types inférés des schémas (aucune définition à la main). Propriétaire : referent-code. */
import type { z } from 'zod';
import type * as S from './schemas';

export type Verification = z.infer<typeof S.Verification>;
export type LienExterne = z.infer<typeof S.LienExterne>;
export type Bloc = z.infer<typeof S.Bloc>;
export type BlocEncadre = z.infer<typeof S.BlocEncadre>;
export type Section = z.infer<typeof S.Section>;
export type Page = z.infer<typeof S.Page>;
export type PageAccueil = z.infer<typeof S.PageAccueil>;
export type PageRubrique = z.infer<typeof S.PageRubrique>;
export type PageMentionsLegales = z.infer<typeof S.PageMentionsLegales>;
export type Site = z.infer<typeof S.Site>;
export type EntreeSeo = z.infer<typeof S.EntreeSeo>;
export type Seo = z.infer<typeof S.Seo>;
export type Media = z.infer<typeof S.Media>;
export type Checklist = z.infer<typeof S.Checklist>;
export type Categorie = z.infer<typeof S.Categorie>;
export type Quartier = z.infer<typeof S.Quartier>;
export type Adresse = z.infer<typeof S.Adresse>;
export type Attraction = z.infer<typeof S.Attraction>;
export type Itineraire = z.infer<typeof S.Itineraire>;
export type Budget = z.infer<typeof S.Budget>;
export type Conseil = z.infer<typeof S.Conseil>;
