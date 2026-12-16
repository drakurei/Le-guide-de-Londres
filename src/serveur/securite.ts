/**
 * Politique de sécurité du contenu (CSP) posée par balise <meta> dans chaque page de `dist/`.
 * Propriétaire : securite (squelette S0 posé par referent-code).
 *
 * - Aucun script ni style en ligne : tout vient de fichiers du site.
 * - Pas de tuiles OpenStreetMap avant l'étape 2 (ajout de https://tile.openstreetmap.org à img-src à ce moment-là).
 * - frame-ancestors, HSTS, etc. ne fonctionnent qu'en en-têtes HTTP : à poser chez l'hébergeur.
 * - En dev, la CSP n'est pas posée (le serveur Vite injecte un script en ligne pour le rechargement).
 */
export function politiqueCsp(): string {
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}
