/**
 * Gabarit « accueil » : couverture, mot d'ouverture (lettrine, note de marge), puis des pages plein écran à la
 * composition propre (chapitre photo sur plaque papier, chapitre typographique nuit, interlude photo), sommaire final
 * en table des matières (si au moins deux entrées solides), checklist sur fond nuit, « À paraître ».
 * Alternance des fonds : nuit (couverture), papier, photo, nuit, photo, papier, nuit, papier.
 * Propriétaire : front-html-css.
 * Chaque section est rendue d'après son `id` (contenu/pages/accueil.json) ; une section inconnue
 * retombe sur la section numérotée générique.
 */
import type { PageAccueil, Section } from '../contenu/types';
import type { ContextePage } from '../serveur/contexte';
import { AParaitre } from '../composants/accueil/AParaitre';
import { Chapitres } from '../composants/accueil/Chapitres';
import { Couverture } from '../composants/accueil/Couverture';
import { IndexRubrique } from '../composants/accueil/IndexRubrique';
import { Interlude } from '../composants/accueil/Interlude';
import { Blocs, SectionNumerotee } from '../composants/blocs/Blocs';
import { Checklist } from '../composants/commun/Checklist';
import { Gabarit } from '../composants/mise-en-page/Gabarit';

function Ouverture({ ctx, section }: { ctx: ContextePage; section: Section }) {
  const marge = section.blocs.filter((b) => b.type === 'encadre');
  const corps = section.blocs.filter((b) => b.type !== 'encadre');
  return (
    <section id={section.id} className="ouverture" aria-labelledby={`titre-${section.id}`}>
      <h2 id={`titre-${section.id}`} className="visuellement-masque">
        {section.titre}
      </h2>
      <div className="ouverture-corps apparition">
        <Blocs ctx={ctx} blocs={corps} lettrine />
      </div>
      {marge.length > 0 && (
        <div className="ouverture-marge apparition">
          <Blocs ctx={ctx} blocs={marge} />
        </div>
      )}
    </section>
  );
}

function SectionChecklist({ ctx, section }: { ctx: ContextePage; section: Section }) {
  const texte = section.blocs.filter((b) => b.type !== 'checklist');
  return (
    <section id={section.id} className="bloc-checklist" aria-labelledby={`titre-${section.id}`}>
      <div className="bloc-checklist-interne">
        <div className="bloc-checklist-intro">
          <h2 id={`titre-${section.id}`}>{section.titre}</h2>
          <Blocs ctx={ctx} blocs={texte} />
        </div>
        <Checklist ctx={ctx} />
      </div>
    </section>
  );
}

export function Accueil({ ctx, page }: { ctx: ContextePage; page: PageAccueil }) {
  const aParaitre = page.sections.find((s) => s.id === 'a-paraitre');
  return (
    <Gabarit ctx={ctx}>
      <Couverture ctx={ctx} page={page} />
      {page.sections.map((s, i) => {
        switch (s.id) {
          case 'ouverture':
            return <Ouverture key={s.id} ctx={ctx} section={s} />;
          case 'sommaire':
            return <Chapitres key={s.id} ctx={ctx} section={s} />;
          case 'interlude':
            return <Interlude key={s.id} ctx={ctx} section={s} />;
          case 'index-transports':
            return <IndexRubrique key={s.id} ctx={ctx} section={s} />;
          case 'checklist':
            return <SectionChecklist key={s.id} ctx={ctx} section={s} />;
          case 'a-paraitre':
            return null;
          default:
            return <SectionNumerotee key={s.id} ctx={ctx} section={s} numero={i + 1} />;
        }
      })}
      <AParaitre ctx={ctx} section={aParaitre} />
    </Gabarit>
  );
}
