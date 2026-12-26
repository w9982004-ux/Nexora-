import { ExternalLink, ShieldCheck } from 'lucide-react'

const sources = [
  {
    title: 'Portail officiel CONABE — bourses en RDC',
    organization: 'Commission nationale d’octroi des bourses · MINESURSI',
    status: 'Le portail officiel signale une session 2026 avec candidatures ouvertes. Les dates d’ouverture et de clôture sont indiquées « à communiquer » : vérifie le portail avant toute démarche.',
    url: 'https://bourses.minesursi.gouv.cd/',
    label: 'Consulter le portail CONABE',
  },
  {
    title: 'Informations du ministère sur les bourses',
    organization: 'Ministère de l’Enseignement supérieur, universitaire, recherche scientifique et innovations',
    status: 'Le ministère présente les bourses de solidarité nationale et d’excellence ainsi que les bourses de coopération bilatérale et multilatérale. Les appels précis et leurs conditions doivent être confirmés auprès du ministère.',
    url: 'https://www.minesu.gouv.cd/index.php/fr/Infos-utiles/slider1/lib/?bourse=',
    label: 'Lire les informations du ministère',
  },
]

export function ScholarshipSources() {
  return (
    <section className="detail-section" aria-labelledby="official-scholarship-sources">
      <div className="section-heading">
        <div><div className="eyebrow muted">SOURCES INSTITUTIONNELLES</div><h2 id="official-scholarship-sources">Où consulter les bourses officielles ?</h2></div>
        <ShieldCheck size={22} aria-hidden="true" />
      </div>
      <p>Nous préférons te diriger vers les organismes officiels plutôt que d’inventer des montants, des critères ou des dates limites. Une page officielle peut être mise à jour : relis toujours les conditions avant de préparer un dossier.</p>
      <div className="opportunity-list">
        {sources.map((source) => (
          <article className="opportunity-card" key={source.url}>
            <div className="opportunity-body">
              <span className="type-tag kind-etudes">SOURCE OFFICIELLE</span>
              <h3>{source.title}</h3>
              <div className="org-name">{source.organization}</div>
              <p>{source.status}</p>
              <a className="detail-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.label} <ExternalLink size={15} aria-hidden="true" /></a>
            </div>
          </article>
        ))}
      </div>
      <p className="detail-contact-note">NEXORA ne collecte pas de frais de candidature et ne garantit pas l’obtention d’une bourse. Ne paie personne pour « réserver » une place.</p>
    </section>
  )
}
