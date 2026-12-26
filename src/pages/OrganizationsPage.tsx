import { useState } from 'react'
import { ArrowLeft, ArrowRight, Building2, Info, MapPin, PenLine, Plus, Search, Send, X } from 'lucide-react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { OpportunityCards } from '../components/OpportunityCards'
import { DemoNotice, EmptyState, PageIntro } from '../components/ui'
import { VerificationBadge, VerificationLegend } from '../components/Verification'
import { ORGANIZATION_TYPES, VERIFICATION_STATES, displayedVerification, filterOrganizations, organizationTypeLabel, publicationsForOrganization, validateOrganizationProfile, type Organization } from '../organizations.js'
import { BACKEND_CONNECTED } from '../services/backendContracts'
import type { DemoOrganization } from '../data/demoAdmin'
import type { Opportunity } from '../data/demoContent'

export type MyOrganization = Organization & { requestPrepared?: boolean }

type CardProps = { saved: number[]; onOpen: (id: number) => void; onToggleSaved: (id: number) => void }
type Props = CardProps & {
  organizations: DemoOrganization[]
  listings: Opportunity[]
  provinces: string[]
  selectedId: number | null
  onSelect: (id: number | null) => void
  mine: MyOrganization | null
  onSaveMine: (org: MyOrganization) => void
  onPrepareRequest: () => void
  startEditing?: boolean
}

function OrganizationForm({ initial, provinces, onSave, onCancel }: { initial: MyOrganization | null; provinces: string[]; onSave: (org: MyOrganization) => void; onCancel: () => void }) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const err = (key: string) => errors[key] && <span id={`org-${key}-error`} className="field-error">{errors[key]}</span>
  const aria = (key: string) => ({ 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `org-${key}-error` : undefined })
  return (
    <form className="publish-form org-form" noValidate onSubmit={(e) => {
      e.preventDefault()
      const result = validateOrganizationProfile(Object.fromEntries(new FormData(e.currentTarget).entries()), provinces)
      setErrors(result.errors as Record<string, string>)
      if (!result.organization) { e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return }
      onSave(result.organization)
    }}>
      <label htmlFor="org-name">Nom de la structure<input id="org-name" name="name" maxLength={80} defaultValue={initial?.name} {...aria('name')} /></label>{err('name')}
      <label htmlFor="org-type">Type de structure<select id="org-type" name="type" defaultValue={initial?.type ?? ''} {...aria('type')}><option value="">Choisir</option>{ORGANIZATION_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></label>{err('type')}
      <label htmlFor="org-description">Description<textarea id="org-description" name="description" rows={3} maxLength={600} defaultValue={initial?.description} placeholder="Activités, public concerné, ce que vous publiez sur NEXORA (30 caractères minimum)." {...aria('description')} /></label>{err('description')}
      <label htmlFor="org-province">Province<select id="org-province" name="province" defaultValue={initial?.province ?? ''} {...aria('province')}><option value="">Choisir une province</option>{provinces.map((p) => <option key={p} value={p}>{p}</option>)}</select></label>{err('province')}
      <label htmlFor="org-city">Ville<input id="org-city" name="city" maxLength={60} defaultValue={initial?.city} {...aria('city')} /></label>{err('city')}
      <label htmlFor="org-domain">Domaine d’activité<input id="org-domain" name="domain" maxLength={80} defaultValue={initial?.domain} placeholder="Ex. Enseignement supérieur, BTP, santé…" {...aria('domain')} /></label>{err('domain')}
      <label htmlFor="org-public">Informations publiques (facultatif)<input id="org-public" name="publicInfo" maxLength={300} defaultValue={initial?.publicInfo} placeholder="Horaires, période d’inscription…" {...aria('publicInfo')} /></label>{err('publicInfo')}
      <p className="publish-form-hint">N’indiquez aucun numéro de téléphone ni coordonnée privée : ils seraient refusés. Le statut de vérification ne se choisit pas ici.</p>
      <div className="profile-form-actions"><button type="submit" className="search-submit modal-ok">Enregistrer dans l’aperçu <ArrowRight size={16} aria-hidden="true" /></button><button type="button" className="advanced-filter" onClick={onCancel}>Annuler</button></div>
    </form>
  )
}

export function OrganizationsPage({ organizations, listings, provinces, selectedId, onSelect, mine, onSaveMine, onPrepareRequest, startEditing = false, ...cardProps }: Props) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [verification, setVerification] = useState('')
  const [editing, setEditing] = useState(startEditing)
  const [confirmRequest, setConfirmRequest] = useState(false)
  const options = { backendConnected: BACKEND_CONNECTED }
  const selected = organizations.find((org) => org.id === selectedId)

  if (selected) {
    const related = publicationsForOrganization(selected, listings)
    return (
      <section className="org-profile" aria-labelledby="org-title">
        <button type="button" className="back-link" onClick={() => onSelect(null)}><ArrowLeft size={16} aria-hidden="true" /> Retour aux organisations</button>
        <div className="org-profile-head">
          <div className={`org-avatar ${selected.tone}`} aria-hidden="true">{selected.initials}</div>
          <div>
            <div className="card-meta"><span className="type-tag">{organizationTypeLabel(selected.type)}</span><span className="demo-label">EXEMPLE FICTIF</span><VerificationBadge org={selected} /></div>
            <h1 id="org-title">{selected.name}</h1>
            <p className="admin-meta"><MapPin size={13} aria-hidden="true" /> {selected.city}, {selected.province}, RDC · {selected.domain}</p>
          </div>
        </div>
        <div className="detail-section"><h2>Présentation</h2><p>{selected.description}</p></div>
        <div className="detail-section"><h2>Informations publiques</h2><p>{selected.publicInfo || 'Aucune information publique fournie.'}</p><p className="admin-note">Les coordonnées privées ne sont jamais affichées. Pour contacter la structure, passe par une de ses annonces.</p></div>
        <div className="detail-section"><h2>Vérification</h2><p>{VERIFICATION_STATES.find((s) => s.id === displayedVerification(selected, options))?.description}</p>{selected.verification.reviewNote && <p className="admin-reason">{selected.verification.reviewNote}</p>}</div>
        <h2 className="admin-section-title">Publications associées ({related.length})</h2>
        <OpportunityCards items={related} {...cardProps} emptyTitle="Aucune publication associée" emptyDescription="Cette structure n’a pas encore d’annonce visible." />
        <DemoNotice text="Profil inventé pour tester l’interface : cette structure n’existe pas et aucun lien avec une vraie organisation n’est affirmé." />
      </section>
    )
  }

  const visible = filterOrganizations(organizations, { query, type, verification }, options)
  return (
    <PageIntro eyebrow="UNIVERSITÉS, ENTREPRISES, ASSOCIATIONS" title="Organisations" description="Profils publics des structures qui publient sur NEXORA, avec leur statut de vérification." icon={<Building2 size={22} />}>
      <section className="my-org" aria-labelledby="my-org-title">
        <div className="section-heading"><div><div className="eyebrow muted">COMPTE ORGANISATIONNEL</div><h2 id="my-org-title">Mon organisation</h2><p>Un compte organisationnel publie au nom d’une structure. Il reste distinct de ton compte personnel.</p></div></div>
        {editing ? <OrganizationForm initial={mine} provinces={provinces} onSave={(org) => { onSaveMine({ ...org, requestPrepared: mine?.requestPrepared && org.name === mine.name ? true : false }); setEditing(false) }} onCancel={() => setEditing(false)} />
          : mine ? <article className="admin-item">
            <div className="card-meta"><span className="type-tag">{organizationTypeLabel(mine.type)}</span><span className="demo-label own-label">CETTE SESSION · NON ENREGISTRÉ</span><VerificationBadge org={mine} /></div>
            <h3>{mine.name}</h3><p className="admin-meta">{mine.city}, {mine.province} · {mine.domain}</p><p>{mine.description}</p>{mine.publicInfo && <p>{mine.publicInfo}</p>}
            {mine.requestPrepared && <p className="form-feedback" role="status">Demande de vérification préparée mais <strong>non transmise</strong> : aucun serveur ne peut la recevoir. Le statut reste « Non vérifié ».</p>}
            <div className="admin-actions"><button type="button" className="advanced-filter" onClick={() => setEditing(true)}><PenLine size={15} aria-hidden="true" /> Modifier</button>{!mine.requestPrepared && <button type="button" className="advanced-filter" onClick={() => setConfirmRequest(true)}><Send size={15} aria-hidden="true" /> Demander la vérification</button>}</div>
          </article>
          : <EmptyState title="Aucun profil d’organisation" description="Tu représentes une université, une entreprise, une association, une organisation ou un établissement de formation ? Prépare son profil public." action={<button type="button" className="search-submit" onClick={() => setEditing(true)}><Plus size={16} aria-hidden="true" /> Préparer un profil d’organisation</button>} />}
      </section>

      <div className="section-heading"><div><div className="eyebrow muted">ANNUAIRE</div><h2>Structures</h2></div><span className="demo-label">DONNÉES FICTIVES</span></div>
      <VerificationLegend />
      <div className="student-filter-panel org-filters">
        <label className="student-search-field"><Search size={16} aria-hidden="true" /><span className="sr-only">Rechercher une organisation</span><input id="org-query" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nom, domaine, ville…" /></label>
        <label className="sr-only" htmlFor="org-filter-type">Type de structure</label>
        <select id="org-filter-type" value={type} onChange={(e) => setType(e.target.value)}><option value="">Tous les types</option>{ORGANIZATION_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
        <label className="sr-only" htmlFor="org-filter-verification">Statut de vérification</label>
        <select id="org-filter-verification" value={verification} onChange={(e) => setVerification(e.target.value)}><option value="">Tous les statuts</option>{VERIFICATION_STATES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
        <button type="button" className="advanced-filter" disabled={!query && !type && !verification} onClick={() => { setQuery(''); setType(''); setVerification('') }}><X size={15} aria-hidden="true" /> Réinitialiser</button>
      </div>
      <p className="student-result-count" aria-live="polite">{visible.length} structure{visible.length > 1 ? 's' : ''} fictive{visible.length > 1 ? 's' : ''}</p>
      {visible.length > 0 ? <div className="org-grid">{visible.map((org) => (
        <article className="university-card org-card" key={org.id}>
          <div className={`org-avatar ${org.tone}`} aria-hidden="true">{org.initials}</div>
          <div className="university-card-body">
            <div className="card-meta"><span className="type-tag">{organizationTypeLabel(org.type)}</span><VerificationBadge org={org} /></div>
            <h3><button type="button" className="card-title-link" onClick={() => onSelect(org.id)}>{org.name}</button></h3>
            <p className="admin-meta"><MapPin size={12} aria-hidden="true" /> {org.city}, {org.province} · {org.domain}</p>
            <p>{org.description}</p>
            <span className="admin-meta">{publicationsForOrganization(org, listings).length} publication(s) associée(s)</span>
          </div>
        </article>))}</div>
        : <EmptyState title="Aucune structure trouvée" description="Essaie un autre mot-clé, type ou statut. Aucune structure n’est « Vérifiée » dans cet aperçu." />}
      <DemoNotice text="Toutes les structures de cet annuaire sont inventées. Aucune n’est vérifiée : le badge « Vérifié » n’apparaîtra qu’après une validation réelle par l’équipe NEXORA, depuis un serveur." />

      {confirmRequest && <ConfirmDialog title="Demander la vérification" confirmLabel="Préparer la demande" onCancel={() => setConfirmRequest(false)} onConfirm={() => { onPrepareRequest(); setConfirmRequest(false) }}>
        <p>L’équipe NEXORA vérifiera l’existence de « {mine?.name} » et ton lien avec la structure. Des justificatifs seront demandés par un canal sécurisé.</p>
        <p className="admin-note"><Info size={13} aria-hidden="true" /> Aperçu : la demande ne sera pas transmise et le statut restera « Non vérifié ».</p>
      </ConfirmDialog>}
    </PageIntro>
  )
}
