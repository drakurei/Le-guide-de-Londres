/// <reference types="vitest/config" />
/**
 * Configuration Vite (dev, build client, build SSR, aperçu) et Vitest.
 * Propriétaire : referent-code.
 *
 * - dev     : appType "custom", pages rendues à la demande par src/serveur/plugin-dev.ts ;
 * - build   : entrées client = CSS principal + script principal, manifeste lu par le pré-rendu ;
 * - preview : sert dist/ comme un hébergeur statique (appType "mpa", 404.html).
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { renduDev } from './src/serveur/plugin-dev';

export default defineConfig(({ command, isPreview }) => ({
  appType: command === 'serve' && !isPreview ? 'custom' : 'mpa',
  plugins: [react(), tailwindcss(), ...(process.env.VITEST ? [] : [renduDev()])],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    manifest: true,
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        principal: 'src/client/principal.ts',
        styles: 'src/styles/principal.css',
      },
    },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    environment: 'node',
  },
}));
