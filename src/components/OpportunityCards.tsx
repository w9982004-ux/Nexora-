import { VerificationBadge } from './Verification'
import type { Organization } from '../organizations.js'
import { ArrowRight, Bookmark, Building2, CalendarClock, Clock3, MapPin, School, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Opportunity } from '../data/demoContent'
import { getPublicationType } from '../publicationTypes.js'
import { effectiveStatus, getStatusLabel } from '../publicationStatus.js'
import { DemoNotice, EmptyState, formatDate } from './ui'

type CardProps = {
  items: Opportunity[]
  saved: number[]
  onOpen: (id: number) => void
  onToggleSaved: (id: number) => void
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
}

export function TypeTag({ item }: { item: Opportunity }) {
  return <span className={`type-tag kind-${getPublicationType(item.kind)?.category ?? 'emploi'}`}>{getPublicationType(item.kind)?.label ?? item.type}</span>
}

export function StatusTags({ item }: { item: Opportunity }) {
  const status = effectiveStatus(item)
  return <>
    {item.localDraft ? <span className="demo-label own-label">TON ANNONCE · NON ENREGISTRÉE</span> : item.verificationStatus === 'verified' ? <span className="demo-label">SOURCE VÉRIFIÉE</span> : <span className="demo-label">EXEMPLE FICTIF</span>}
    {status !== 'publie' && <span className={`status-tag status-${status}`}>{getStatusLabel(status)}</span>}
  </>
}

function SaveButton({ item, saved, onToggleSaved, className = '' }: { item: Opportunity; saved: number[]; onToggleSaved: (id: number) => void; className?: string }) {
  const isSaved = saved.includes(item.id)
  return <button type="button" className={`save-btn ${className} ${isSaved ? 'is-saved' : ''}`} onClick={() => onToggleSaved(item.id)} aria-pressed={isSaved} aria-label={`${isSaved ? 'Retirer des favoris' : 'Ajouter aux favoris'} : ${item.title}`}><Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" /></button>
}

export function OpportunityCards({ items, saved, onOpen, onToggleSaved, emptyTitle = 'Aucun résultat pour le moment', emptyDescription = 'Essaie un autre mot-clé ou une autre catégorie.', emptyAction }: CardProps) {
  if (items.length === 0) return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
  return (
    <section className="opportunity-list" aria-label="Annonces">
      {items.map((item) => (
        <article className="opportunity-card" key={item.id}>
          <div className={`org-avatar ${item.tone}`} aria-hidden="true">{item.initials}</div>
          <div className="opportunity-body">
            <div className="card-meta"><TypeTag item={item} />{item.direction === 'search' && <span className="direction-tag">Je recherche</span>}<StatusTags item={item} /><span className="posted"><Clock3 size={12} aria-hidden="true" /> {formatDate(item.publishedAt)}</span></div>
            <h3><button type="button" className="card-title-link" onClick={() => onOpen(item.id)}>{item.title}</button></h3>
            <div className="org-name"><Building2 size={14} aria-hidden="true" /> {item.organization}</div>
            <p>{item.description}</p>
            <div className="card-footer"><span className="location-text"><MapPin size={13} aria-hidden="true" /> {item.location}</span><span className="opportunity-tag">{item.tag}</span>{item.deadline && <span className="location-text"><CalendarClock size={13} aria-hidden="true" /> Jusqu’au {formatDate(item.deadline)}</span>}</div>
            <button type="button" className="detail-link" onClick={() => onOpen(item.id)} aria-label={`Voir les détails : ${item.title}`}>Voir les détails <ArrowRight size={15} aria-hidden="true" /></button>
          </div>
          <SaveButton item={item} saved={saved} onToggleSaved={onToggleSaved} />
        </article>
      ))}
    </section>
  )
}

const contactHeading: Record<string, string> = {
  emploi: 'Comment postuler ?', stage: 'Comment postuler ?', bourse: 'Comment candidater ?', formation: 'Comment s’inscrire ?', universitaire: 'Comment participer ?', evenement: 'Comment participer ?',
}

export function OpportunityDetail({ item, saved, onToggleSaved, onBack, onBrowse, onContact, hideSave = false, organization = null, onOpenOrganization }: { organization?: { id: number; verification: Organization['verification'] } | null; onOpenOrganization?: (id: number) => void; item: Opportunity; saved: number[]; onToggleSaved: (id: number) => void; onBack: () => void; onBrowse: (page: string) => void; onContact?: (item: Opportunity) => void; hideSave?: boolean }) {
  const type = getPublicationType(item.kind)
  const isStudy = item.category === 'etudes'
  const status = effectiveStatus(item)
  const list = (title: string, entries: string[]) => entries.length > 0 && <section className="detail-section"><h2>{title}</h2><ul>{entries.map((entry) => <li key={entry}>{entry}</li>)}</ul></section>
  return (
    <section className="opportunity-detail" aria-labelledby="detail-title">
      <button type="button" className="back-link" onClick={onBack}><ArrowRight size={16} className="back-arrow" aria-hidden="true" /> Retour aux annonces</button>
      <div className="detail-heading">
        <div className={`org-avatar ${item.tone}`} aria-hidden="true">{item.initials}</div>
        <div className="detail-heading-copy">
          <div className="card-meta"><TypeTag item={item} />{item.direction === 'search' && <span className="direction-tag">Je recherche</span>}<StatusTags item={item} /><span className="posted"><Clock3 size={12} aria-hidden="true" /> {item.localDraft ? 'Préparée le' : 'Publié le'} {formatDate(item.publishedAt)}</span></div>
          <h1 id="detail-title">{item.title}</h1>
          <div className="org-name"><Building2 size={14} aria-hidden="true" /> {organization && onOpenOrganization ? <button type="button" className="inline-link org-link" onClick={() => onOpenOrganization(organization.id)}>{item.organization}</button> : item.organization}{organization && <VerificationBadge org={organization} />}</div>
          <div className="detail-location"><MapPin size={14} aria-hidden="true" /> {item.location}</div>
          {item.institution && <div className="detail-location"><School size={14} aria-hidden="true" /> {item.institution}</div>}
        </div>
        {!hideSave && <SaveButton item={item} saved={saved} onToggleSaved={onToggleSaved} className="detail-save" />}
      </div>
      <div className="detail-layout">
        <div className="detail-main">
          <section className="detail-section"><h2>À propos de cette annonce</h2><p>{item.description}</p></section>
          {status === 'expire' && <p className="draft-banner" role="note">L’échéance de cette annonce est passée ({formatDate(item.deadline ?? '')}). Elle reste consultable mais n’accepte plus de demande.</p>}
          {item.localDraft && <p className="draft-banner" role="note">Aperçu de ton annonce ({getStatusLabel(status)}). Elle n’est visible que par toi dans cette session et disparaîtra au rechargement de la page.</p>}
          {list(isStudy ? 'Ce que le programme propose' : item.category === 'emploi' ? 'Missions et activités' : 'Points clés', item.details.highlights)}
          {list('Public visé ou critères', item.details.profile)}
          {list('Conditions et informations utiles', item.details.conditions)}
          {item.extraInfo && <section className="detail-section"><h2>Conditions et informations complémentaires</h2><p className="pre-line">{item.extraInfo}</p></section>}
        </div>
        <aside className="detail-aside" aria-label="Informations pratiques">
          <div className="detail-facts">
            <h2>Informations pratiques</h2>
            <div><span>Type</span><strong>{type?.label ?? item.type}{item.direction === 'search' ? ' · Je recherche' : ' · Je propose'}</strong></div>
            {Object.entries(item.fields ?? {}).map(([label, value]) => <div key={label}><span>{label}</span><strong>{/^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : value}</strong></div>)}
            {item.details.duration && <div><span>Durée / période</span><strong>{item.details.duration}</strong></div>}
            {item.details.benefits && <div><span>Rémunération, prix ou avantages</span><strong>{item.details.benefits}</strong></div>}
            <div><span>Date limite</span><strong>{item.deadline ? formatDate(item.deadline) : 'Non précisée'}{status === 'expire' ? ' (passée)' : ''}</strong></div>
            <div><span>Statut</span><strong>{getStatusLabel(status)}</strong></div>
          </div>
          <div className="detail-apply"><h2>{contactHeading[item.kind] ?? 'Comment prendre contact ?'}</h2><p>{item.details.application}</p>{onContact && !item.localDraft && (status === 'expire' ? <p className="detail-closed">Cette annonce est expirée : il n’est plus possible de candidater ni de contacter l’annonceur.</p> : <button type="button" className="search-submit detail-contact" onClick={() => onContact(item)}>{['emploi', 'stage', 'bourse', 'formation', 'universitaire'].includes(item.kind) ? 'Préparer ma candidature (démo)' : 'Contacter l’annonceur (démo)'}</button>)}{onContact && !item.localDraft && status !== 'expire' && <small className="detail-contact-note">Ouvre une conversation dans la messagerie NEXORA. Rien n’est transmis dans cette démonstration.</small>}<span className="detail-safety"><ShieldCheck size={15} aria-hidden="true" /> Vérifie toujours l’identité du publieur avant de transmettre des informations personnelles ou de payer quoi que ce soit. Aucun frais ne doit être demandé pour accéder à un emploi.</span></div>
          {type && <button type="button" className="advanced-filter detail-more" onClick={() => onBrowse(type.page)}>Voir d’autres annonces : {type.page} <ArrowRight size={14} aria-hidden="true" /></button>}
        </aside>
      </div>
      {!item.localDraft && <DemoNotice text="Cette fiche est un exemple fictif destiné à montrer les informations que NEXORA affichera. Elle ne constitue pas une offre réelle et ne permet pas de candidater : aucune demande n’est transmise." />}
    </section>
  )
}
