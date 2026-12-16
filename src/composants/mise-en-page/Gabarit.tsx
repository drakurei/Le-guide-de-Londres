/**
 * Mise en page commune : lien d'évitement, en-tête collant, contenu principal, pied de page éditorial (colophon).
 * Propriétaire : front-html-css. Classes sémantiques uniquement ; aucun attribut style.
 *
 * Contrat de balisage de front-js-ts : docs/CLIENT.md. Menu burger (sous 1100 px) : le bouton est `hidden`
 * dans le HTML (le script le montre) ; sans script la navigation reste affichée. Le script pose
 * `aria-expanded` sur le bouton et `data-ouvert="true|false"` sur le panneau `[data-menu-panneau]`,
 * et `data-etat="haut|defile"` sur l'en-tête, d'après une sentinelle `[data-entete-sentinelle]` posée ici.
 * Contrat de design-ui (docs/DESIGN-JETONS.md) : `.entete` unique et identique sur toutes les pages (nom de transition
 * de vue : l'en-tête reste en place), `.ligne-lecture` dernier enfant de `.entete`.
 */
import type { ReactNode } from 'react';
import { ANCRE_CREDITS } from '../../routes';
import { hrefInterne, type ContextePage } from '../../serveur/contexte';
import { hrefSommaire } from '../commun/contenu';
import { IconeHaut, IconeMenu } from '../commun/Icones';

/**
 * Colophon : seuls des faits vérifiés dans le dépôt (polices de src/styles/polices.css et public/fonts, photos de
 * contenu/medias.json). Aucune personne nommée, aucune date inventée. Texte à faire valider par Jonathan.
 */
const COLOPHON =
  'Composé en Newsreader et Hanken Grotesk, deux polices libres (licence SIL OFL). Photographies de Wikimedia Commons sous licences libres : les auteurs et les licences sont détaillés dans les crédits.';

function LienNav({ ctx, cible, libelle, anime = false }: { ctx: ContextePage; cible: string; libelle: string; anime?: boolean }) {
  const href = hrefInterne(ctx, cible);
  if (!href) return <span className="nav-texte">{libelle}</span>;
  const courant = ctx.route.id === cible || ctx.route.parent === cible;
  return (
    <a
      className={anime ? 'souligne-anime' : undefined}
      href={href}
      aria-current={ctx.route.id === cible ? 'page' : courant ? 'true' : undefined}
    >
      {libelle}
    </a>
  );
}

/** Nom de la marque : « Londres, » en romain, la suite en italique (virgule en or sur fond sombre). */
function NomMarque({ nom }: { nom: string }) {
  const [premier, ...reste] = nom.split(', ');
  const suite = reste.join(', ');
  if (!suite) return <>{nom}</>;
  return (
    <>
      {premier}
      <span className="marque-virgule">,</span> <em>{suite}</em>
    </>
  );
}

export function Entete({ ctx }: { ctx: ContextePage }) {
  const sommaire = hrefSommaire(ctx);
  return (
    <header className="entete" data-menu>
      <div className="entete-interne">
        <a className="marque" href={hrefInterne(ctx, 'accueil') ?? '/'}>
          <NomMarque nom={ctx.site.site.nom} />
        </a>
        <button type="button" className="menu-bouton" aria-controls="menu-principal" aria-expanded="false" data-menu-bouton hidden>
          <IconeMenu />
          <span>Menu</span>
        </button>
        <nav className="nav" id="menu-principal" data-menu-panneau aria-label="Navigation principale">
          <ul>
            {sommaire && (
              <li>
                <a className="souligne-anime" href={sommaire}>
                  Sommaire
                </a>
              </li>
            )}
            {ctx.site.site.navigation.map((n) => (
              <li key={n.route}>
                <LienNav ctx={ctx} cible={n.route} libelle={n.libelle} anime />
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <span className="ligne-lecture" aria-hidden="true"></span>
    </header>
  );
}

export function PiedDePage({ ctx }: { ctx: ContextePage }) {
  const { site } = ctx.site;
  const mentions = hrefInterne(ctx, 'mentions-legales');
  const contact = hrefInterne(ctx, 'mentions-legales#contact');
  return (
    <footer className="pied">
      <div className="pied-interne">
        <p className="pied-nom">
          <NomMarque nom={site.nom} />
        </p>
        <div className="pied-colophon">
          <p className="pied-phrase">{site.pied.phrase}</p>
          <p className="pied-texte">{COLOPHON}</p>
        </div>
        <nav className="pied-bloc pied-chapitres" aria-labelledby="pied-chapitres">
          <p className="pied-titre" id="pied-chapitres">
            Chapitres
          </p>
          <ul>
            {site.navigation.map((n) => (
              <li key={n.route}>
                <LienNav ctx={ctx} cible={n.route} libelle={n.libelle} />
              </li>
            ))}
          </ul>
        </nav>
        {site.aParaitre.length > 0 && (
          <div className="pied-bloc pied-a-paraitre">
            <p className="pied-titre">Prochains numéros</p>
            <ul>
              {site.aParaitre.map((a) => (
                <li key={a.libelle}>{a.libelle}</li>
              ))}
            </ul>
          </div>
        )}
        {mentions && (
          <nav className="pied-bloc pied-infos" aria-labelledby="pied-infos">
            <p className="pied-titre" id="pied-infos">
              Informations
            </p>
            <ul>
              <li>
                <a href={mentions}>Mentions légales</a>
              </li>
              <li>
                <a href={`${mentions}#${ANCRE_CREDITS}`}>Crédits photos</a>
              </li>
              {contact && (
                <li>
                  <a href={contact}>Contact</a>
                </li>
              )}
            </ul>
          </nav>
        )}
      </div>
      <div className="colophon">
        <p>
          © {new Date().getFullYear()} {site.nom}
        </p>
        <a className="pied-haut" href="#contenu">
          Revenir en haut de la page
        </a>
      </div>
    </footer>
  );
}

export function Gabarit({ ctx, children }: { ctx: ContextePage; children: ReactNode }) {
  return (
    <>
      <a className="saut" href="#contenu">
        Aller au contenu
      </a>
      <div className="entete-sentinelle" aria-hidden="true" data-entete-sentinelle></div>
      <Entete ctx={ctx} />
      <main id="contenu" tabIndex={-1}>
        {children}
      </main>
      <PiedDePage ctx={ctx} />
      <a className="retour-haut" href="#contenu" data-retour-haut hidden>
        <IconeHaut />
        <span>Haut de page</span>
      </a>
    </>
  );
}
