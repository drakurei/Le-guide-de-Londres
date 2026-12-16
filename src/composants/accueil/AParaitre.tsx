/**
 * « À paraître » : typographique, texte simple en italique atténué, jamais de pastille ni de lien mort.
 * Les libellés viennent de contenu/site.json. Propriétaire : front-html-css.
 */
import type { Section } from '../../contenu/types';
import type { ContextePage } from '../../serveur/contexte';
import { texteRiche } from '../../lib/texte-riche';

export function AParaitre({ ctx, section }: { ctx: ContextePage; section?: Section }) {
  const liste = ctx.site.site.aParaitre;
  if (liste.length === 0) return null;
  const chapo = section?.blocs.find((b) => b.type === 'paragraphe');
  return (
    <section id={section?.id ?? 'a-paraitre'} className="a-paraitre apparition" aria-labelledby="titre-a-paraitre">
      <h2 id="titre-a-paraitre">{section?.titre ?? 'À paraître'}</h2>
      {chapo && chapo.type === 'paragraphe' && <p className="chapo">{texteRiche(chapo.texte)}</p>}
      <ul className="a-paraitre-liste">
        {liste.map((a) => (
          <li key={a.libelle}>{a.libelle}</li>
        ))}
      </ul>
    </section>
  );
}
