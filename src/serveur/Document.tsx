/**
 * Squelette HTML de toutes les pages. Propriétaire : referent-code (contrat gelé).
 * Ordre de la tête : charset, CSP (hors dev), viewport, Tete (seo), CSS, scripts modules.
 */
import type { ReactNode } from 'react';
import type { ContextePage } from './contexte';
import { politiqueCsp } from './securite';
import { Tete } from './Tete';

export interface Ressources {
  /** Feuilles de style (href absolus depuis la racine du site). */
  css: string[];
  /** Scripts modules (src absolus). Chargés en différé par nature (type="module"). */
  js: string[];
}

export function Document({ ctx, ressources, children }: { ctx: ContextePage; ressources: Ressources; children: ReactNode }) {
  return (
    <html lang="fr" data-mode={ctx.site.mode}>
      <head>
        <meta charSet="utf-8" />
        {ctx.site.mode !== 'dev' && <meta httpEquiv="Content-Security-Policy" content={politiqueCsp()} />}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Tete ctx={ctx} />
        {ressources.css.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        {ressources.js.map((src) => (
          <script key={src} type="module" src={src} />
        ))}
      </head>
      <body data-gabarit={ctx.route.gabarit}>{children}</body>
    </html>
  );
}
