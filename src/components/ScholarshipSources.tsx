import { ExternalLink, ShieldCheck } from 'lucide-react'

const sources = [
  {
    title: 'Portail officiel CONABE — session affichée 2026',
    organization: 'Commission nationale d’octroi des bourses · MINESURSI',
    status: 'Le portail affiche une session 2026 comme ouverte, mais ses dates d’ouverture et de clôture sont encore indiquées « à communiquer ». Consulte régulièrement le portail et confirme les conditions avant toute démarche.',
    url: 'https://bourses.minesursi.gouv.cd/',
    label: 'Consulter le portail CONABE',
  },
  {
    title: 'Bourse ESURSI 2026 — deuxième cohorte',
    organization: 'Ministère de l’Enseignement supérieur, universitaire, recherche scientifique et innovations',
    status: 'Attention : l’appel destiné aux doctorants indiquait une période de candidature du 25 novembre au 10 décembre 2026. Cette échéance est passée ; cette cohorte ne doit pas être présentée comme une candidature actuellement ouverte.',
    url: 'https://minesursi.gouv.cd/images/Note_circulaire_2e__me_cohorte_fe1ed398be9cd194.pdf',
    label: 'Consulter la note circulaire officielle',
  },
  {
    title: 'Bourse MEIG — gouvernance européenne et internationale',
    organization: 'CONABE · MINESURSI · Université de Genève',
    status: 'Le ministère annonce une formation débutant en septembre 2027. Les échéances publiées sont les 15 novembre 2026, 20 décembre 2026 et 15 février 2027 : les deux premières sont passées. Vérifie les critères et les modalités sur le site du programme avant de préparer un dossier.',
    url: 'https://principal.minesursi.gouv.cd/article/esursi-appel-a-candidatures-pour-les-bourses-de-master-en-gouvernance-europeenne-et-373',
    label: 'Lire l’appel officiel et ses conditions',
  },
  {
    title: 'Informations générales du ministère sur les bourses',
    organization: 'Ministère de l’Enseignement supérieur, universitaire, recherche scientifique et innovations',
    status: 'Le ministère présente les bourses de solidarité nationale et d’excellence ainsi que les bourses de coopération bilatérale et multilatérale. Les conditions et les dates dépendent de chaque appel.',
    url: 'https://minesursi.gouv.cd/service/bourses-etudes',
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
      <p>Les informations ci-dessous proviennent de pages et de communiqués institutionnels. Certaines échéances sont déjà passées : vérifie toujours le statut et les conditions sur la source officielle avant toute démarche.</p>
      <div className="opportunity-list">
        {sources.map((source) => (
          <article className="opportunity-card" key={source.url}>
            <div className="opportunity-body">
              <span className="type-tag kind-etudes">SOURCE INSTITUTIONNELLE</span>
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
