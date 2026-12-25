import { ArrowLeft, Eye, PenLine, Plus, Send, Trash2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { OpportunityDetail, StatusTags, TypeTag } from '../components/OpportunityCards'
import { DemoNotice, EmptyState, PageIntro, formatDate } from '../components/ui'
import { toListing, type LocalPublication } from '../localPublications.js'
import { PUBLICATION_STATUSES } from '../publicationStatus.js'

type Props = {
  publications: LocalPublication[]
  onCreate: () => void
  onEdit: (id: number) => void
  onSubmit: (id: number) => void
  onWithdraw: (id: number) => void
  onDelete: (id: number) => void
  onBrowse: (page: string) => void
}

export function MyPublicationsPage({ publications, onCreate, onEdit, onSubmit, onWithdraw, onDelete, onBrowse }: Props) {
  const [previewId, setPreviewId] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const preview = publications.find((item) => item.id === previewId)

  if (preview) {
    return <>
      <OpportunityDetail item={toListing(preview)} saved={[]} onToggleSaved={() => undefined} onBack={() => setPreviewId(null)} onBrowse={onBrowse} hideSave />
      <button type="button" className="back-link" onClick={() => setPreviewId(null)}><ArrowLeft size={16} aria-hidden="true" /> Retour à mes annonces</button>
    </>
  }

  return (
    <section aria-label="Mes annonces">
      <PageIntro icon={<PenLine size={22} />} eyebrow="MON ESPACE" title="Mes annonces" description="Prépare, modifie, soumets ou supprime tes annonces. Une annonce soumise est vérifiée avant d’être visible." />
      <DemoNotice text="Démonstration : tes annonces existent seulement dans cette session et disparaîtront au rechargement de la page. Aucune annonce n’est réellement envoyée, vérifiée ni publiée." />
      <details className="status-legend">
        <summary>Que signifient les statuts ?</summary>
        <dl>{PUBLICATION_STATUSES.map((status) => <div key={status.id}><dt><span className={`status-tag status-${status.id}`}>{status.label}</span></dt><dd>{status.description}</dd></div>)}</dl>
        <p>Les statuts « Publié » et « Refusé » seront attribués par l’équipe de modération une fois le service en ligne. Dans cette démonstration, une annonce soumise reste « En attente ».</p>
      </details>
      <div className="section-heading"><div><h2>{publications.length} annonce{publications.length > 1 ? 's' : ''}</h2></div><button type="button" className="search-submit" onClick={onCreate}><Plus size={16} aria-hidden="true" /> Nouvelle annonce</button></div>
      {publications.length === 0 ? (
        <EmptyState title="Tu n’as pas encore préparé d’annonce" description="Choisis un type (emploi, stage, bourse, vente, location, événement…) et remplis les champs proposés." action={<button type="button" className="search-submit" onClick={onCreate}><Plus size={16} aria-hidden="true" /> Préparer une annonce</button>} />
      ) : (
        <ul className="my-publications">
          {publications.map((publication) => {
            const listing = toListing(publication)
            const editable = publication.status === 'brouillon' || publication.status === 'refuse'
            return (
              <li className="my-publication" key={publication.id}>
                <div className="card-meta"><TypeTag item={listing} /><StatusTags item={listing} /></div>
                <h3>{listing.title}</h3>
                <p className="my-publication-meta">{listing.location} · Modifiée le {formatDate(publication.updatedAt.slice(0, 10))}{listing.deadline ? ` · Échéance : ${formatDate(listing.deadline)}` : ''}</p>
                {confirmDelete === publication.id ? (
                  <div className="confirm-row" role="alertdialog" aria-labelledby={`confirm-${publication.id}`}>
                    <span id={`confirm-${publication.id}`}>Supprimer définitivement cette annonce ?</span>
                    <button type="button" className="advanced-filter danger" onClick={() => { onDelete(publication.id); setConfirmDelete(null) }}>Oui, supprimer</button>
                    <button type="button" className="advanced-filter" onClick={() => setConfirmDelete(null)}>Annuler</button>
                  </div>
                ) : (
                  <div className="my-publication-actions">
                    <button type="button" className="advanced-filter" onClick={() => setPreviewId(publication.id)}><Eye size={15} aria-hidden="true" /> Aperçu</button>
                    {editable && <button type="button" className="advanced-filter" onClick={() => onEdit(publication.id)}><PenLine size={15} aria-hidden="true" /> Modifier</button>}
                    {publication.status === 'brouillon' && <button type="button" className="advanced-filter" onClick={() => onSubmit(publication.id)}><Send size={15} aria-hidden="true" /> Soumettre</button>}
                    {publication.status === 'en_attente' && <button type="button" className="advanced-filter" onClick={() => onWithdraw(publication.id)}><Undo2 size={15} aria-hidden="true" /> Retirer la soumission</button>}
                    <button type="button" className="advanced-filter danger" onClick={() => setConfirmDelete(publication.id)}><Trash2 size={15} aria-hidden="true" /> Supprimer</button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
