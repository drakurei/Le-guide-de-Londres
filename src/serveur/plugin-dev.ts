/**
 * Plugin Vite de développement : rend chaque route à la demande (comme le pré-rendu),
 * redirige les chemins sans barre finale, sert la 404, recharge le navigateur quand
 * un contenu ou un module rendu côté serveur change.
 * Propriétaire : referent-code.
 */
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

type ModuleRendu = typeof import('./entree-serveur');

const ENTREE = '/src/serveur/entree-serveur.tsx';
const RESSOURCES_DEV = { css: ['/src/styles/principal.css'], js: ['/src/client/principal.ts'] };

function echapper(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renduDev(): Plugin {
  return {
    name: 'londres:rendu-dev',
    apply: 'serve',
    configureServer(server) {
      server.watcher.add(resolve('contenu'));
      server.watcher.on('change', (fichier) => {
        const f = fichier.replace(/\\/g, '/');
        if (/\/contenu\/.+\.json$/.test(f) || /\/src\/(routes\.ts|serveur\/|pages\/|composants\/|contenu\/|lib\/)/.test(f)) {
          server.ws.send({ type: 'full-reload' });
        }
      });

      // Middleware placé après ceux de Vite (fichiers sources, public/).
      return () => {
        server.middlewares.use(async (req, res, next) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') return next();
          const url = new URL(req.url ?? '/', 'http://localhost');
          const chemin = decodeURIComponent(url.pathname);
          const aExtension = /\.[a-z0-9]+$/i.test(chemin);
          if (aExtension && chemin !== '/404.html' && !chemin.endsWith('/index.html')) return next();

          try {
            const mod = (await server.ssrLoadModule(ENTREE)) as ModuleRendu;
            if (!aExtension && !chemin.endsWith('/') && mod.routeParChemin(`${chemin}/`)) {
              res.statusCode = 301;
              res.setHeader('Location', `${chemin}/${url.search}`);
              return res.end();
            }
            const route = mod.routeParChemin(chemin) ?? mod.routeParId('introuvable');
            const site = mod.preparer('dev');
            const brut = mod.rendre(site, route.id as Parameters<ModuleRendu['rendre']>[1], RESSOURCES_DEV);
            const html = await server.transformIndexHtml(url.pathname, brut);
            res.statusCode = route.id === 'introuvable' && chemin !== '/404.html' ? 404 : 200;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(html);
          } catch (e) {
            const err = e as Error;
            server.ssrFixStacktrace(err);
            server.config.logger.error(err.stack ?? err.message);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(
              `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Erreur de rendu</title>` +
                `<h1>Erreur de rendu</h1><pre>${echapper(err.message)}</pre></html>`,
            );
          }
        });
      };
    },
  };
}
