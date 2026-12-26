import { useState } from 'react'
import { BarChart3, Ban, Check, Clock3, Flag, History, Lock, ShieldCheck, UsersRound, X } from 'lucide-react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DemoNotice, EmptyState, PageIntro, formatDate } from '../components/ui'
import { VerificationBadge } from '../components/Verification'
import { formatTime } from './PersonalPages'
import { MODERATION_ACTIONS, REASON_LIMITS, attemptHistoryEntry, moderationStats, requestModerationAction, validateModerationDecision, type ModerationActionId, type ModerationHistoryEntry } from '../moderation.js'
import { organizationTypeLabel } from '../organizations.js'
import { effectiveStatus, getStatusLabel } from '../publicationStatus.js'
import { getPublicationType } from '../publicationTypes.js'
import { BACKEND_CONNECTED } from '../services/backendContracts'
import { demoModerationQueue, demoReports, demoUsers, type DemoOrganization } from '../data/demoAdmin'
import type { LocalPublication } from '../localPublications.js'
import type { Opportunity } from '../data/demoContent'

type Tab = 'apercu' | 'attente' | 'approuvees' | 'refusees' | 'signalements' | 'utilisateurs' | 'verifications' | 'historique'
type Row = { id: number; title: string; kind: string; organization: string; location: string; date: string; status: string; summary: string; flags: string[]; refusalReason?: string; source: 'demo' | 'session' }
type Pending = { action: ModerationActionId; targetId: number; targetLabel: string }

type Props = {
  listings: Opportunity[]
  localPublications: LocalPublication[]
  organizations: DemoOrganization[]
  sessionReports: { id: number; target: string; reason: string; details: string; at: string }[]
  history: ModerationHistoryEntry[]
  onAttempt: (entry: ModerationHistoryEntry, message: string) => void
}

const kindLabel = (id: string) => getPublicationType(id)?.label ?? id

export function AdminPage({ listings, localPublications, organizations, sessionReports, history, onAttempt }: Props) {
  const [tab, setTab] = useState<Tab>('apercu')
  const [pending, setPending] = useState<Pending | null>(null)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [lastResult, setLastResult] = useState('')

  const rows: Row[] = [
    ...localPublications.filter((p) => p.status !== 'brouillon').map((p) => ({ id: 1000 + p.id, title: p.value.title, kind: p.value.kind, organization: p.value.organization, location: [p.value.city, p.value.province].filter(Boolean).join(', ') || 'RDC', date: p.updatedAt.slice(0, 10), status: p.status, summary: p.value.description.slice(0, 160), flags: [], source: 'session' as const })),
    ...demoModerationQueue.map((item) => ({ id: item.id, title: item.title, kind: item.kind, organization: item.organization, location: item.location, date: item.submittedAt, status: item.status, summary: item.summary, flags: item.flags, refusalReason: item.refusalReason, source: 'demo' as const })),
    ...listings.map((item) => ({ id: item.id, title: item.title, kind: item.kind, organization: item.organization, location: item.location, date: item.publishedAt, status: effectiveStatus(item), summary: item.description, flags: [], source: 'demo' as const })),
  ]
  const reports = [
    ...sessionReports.map((r) => ({ ...r, targetKind: 'conversation' as const, state: 'ouvert' as const, source: 'session' as const })),
    ...demoReports.map((r) => ({ ...r, source: 'demo' as const })),
  ]
  const stats = moderationStats({ publications: rows, reports, users: demoUsers, organizations })
  const byStatus = (ids: string[]) => rows.filter((row) => ids.includes(row.status))
  const verifications = organizations.filter((org) => org.verification.status === 'en_attente' || org.verification.status === 'refuse')

  const TABS: { id: Tab; label: string; count?: number }[] = [
    { id: 'apercu', label: 'Tableau de bord' },
    { id: 'attente', label: 'En attente', count: stats.pending },
    { id: 'approuvees', label: 'Approuvées', count: stats.approved },
    { id: 'refusees', label: 'Refusées', count: stats.refused },
    { id: 'signalements', label: 'Signalements', count: stats.openReports },
    { id: 'utilisateurs', label: 'Utilisateurs', count: stats.users },
    { id: 'verifications', label: 'Vérifications', count: stats.verificationsPending },
    { id: 'historique', label: 'Historique' },
  ]

  const ask = (action: ModerationActionId, targetId: number, targetLabel: string) => { setPending({ action, targetId, targetLabel }); setReason(''); setReasonError('') }
  const confirm = () => {
    if (!pending) return
    const check = validateModerationDecision({ action: pending.action, targetId: pending.targetId, reason })
    if (!check.ok || !check.decision) { setReasonError(check.errors.reason ?? check.errors.action ?? 'Décision invalide.'); return }
    const result = requestModerationAction(check.decision, { backendConnected: BACKEND_CONNECTED })
    onAttempt(attemptHistoryEntry(check.decision, pending.targetLabel), result.message)
    setLastResult(`${MODERATION_ACTIONS[pending.action].label} — « ${pending.targetLabel} » : ${result.message}`)
    setPending(null)
  }

  const sourceLabel = (source: 'demo' | 'session') => source === 'session' ? <span className="demo-label own-label">SOUMISE DANS CETTE SESSION</span> : <span className="demo-label">EXEMPLE FICTIF</span>

  const publicationList = (list: Row[], emptyTitle: string, actions: boolean) => list.length === 0
    ? <EmptyState title={emptyTitle} description="Aucun élément dans cette liste pour le moment." />
    : <ul className="admin-list">{list.map((row) => (
      <li className="admin-item" key={`${row.source}-${row.id}`}>
        <div className="card-meta"><span className="type-tag">{kindLabel(row.kind)}</span>{sourceLabel(row.source)}<span className={`status-tag status-${row.status}`}>{getStatusLabel(row.status)}</span>{row.flags.map((flag) => <span key={flag} className="risk-flag"><Flag size={12} aria-hidden="true" /> {flag}</span>)}</div>
        <h3>{row.title}</h3>
        <p className="admin-meta">{row.organization} · {row.location} · {formatDate(row.date)}</p>
        <p>{row.summary}</p>
        {row.refusalReason && <p className="admin-reason"><strong>Motif du refus :</strong> {row.refusalReason}</p>}
        {actions && <div className="admin-actions">
          <button type="button" className="advanced-filter" onClick={() => ask('approuver', row.id, row.title)}><Check size={15} aria-hidden="true" /> Approuver</button>
          <button type="button" className="advanced-filter danger" onClick={() => ask('refuser', row.id, row.title)}><X size={15} aria-hidden="true" /> Refuser</button>
        </div>}
      </li>))}</ul>

  const spec = pending ? MODERATION_ACTIONS[pending.action] : null

  return (
    <PageIntro eyebrow="GESTION DE LA PLATEFORME · APERÇU" title="Administration" description="Modération des annonces, signalements, comptes et vérification des organisations." icon={<ShieldCheck size={22} />}>
      <div className="admin-access" role="note">
        <Lock size={18} aria-hidden="true" />
        <div><strong>Aperçu sans aucun privilège</strong><p>Cette page montre l’interface prévue pour l’équipe de modération. Aucun rôle administrateur n’existe dans le navigateur : en version réelle, elle ne sera accessible qu’aux comptes dont le rôle est vérifié par le serveur, et chaque décision sera exécutée et journalisée côté serveur. Ici, les boutons demandent confirmation mais <strong>n’exécutent rien</strong>.</p></div>
      </div>
      <div className="filter-row chip-scroller admin-tabs" role="group" aria-label="Sections de l’administration">
        {TABS.map((item) => <button type="button" key={item.id} className={`filter-chip ${tab === item.id ? 'selected' : ''}`} aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>{item.label}{item.count !== undefined ? ` (${item.count})` : ''}</button>)}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{lastResult}</p>
      {lastResult && <div className="form-feedback admin-result" aria-hidden="true">{lastResult}</div>}

      {tab === 'apercu' && <section aria-labelledby="admin-stats-title">
        <h2 id="admin-stats-title" className="admin-section-title"><BarChart3 size={18} aria-hidden="true" /> Statistiques de base</h2>
        <div className="admin-stats">
          {[['En attente', stats.pending, 'attente'], ['Approuvées', stats.approved, 'approuvees'], ['Refusées', stats.refused, 'refusees'], ['Signalements ouverts', stats.openReports, 'signalements'], ['Comptes', stats.users, 'utilisateurs'], ['Comptes suspendus', stats.suspended, 'utilisateurs'], ['Vérifications en attente', stats.verificationsPending, 'verifications']].map(([label, value, target]) => <button type="button" key={String(label)} className="admin-stat" onClick={() => setTab(target as Tab)}><strong>{value}</strong><span>{label}</span></button>)}
        </div>
        <p className="admin-note">Chiffres calculés sur les exemples fictifs et sur les annonces soumises dans cette session. Ils ne reflètent aucune activité réelle.</p>
      </section>}
      {tab === 'attente' && <section aria-label="Publications en attente">{publicationList(byStatus(['en_attente']), 'Aucune publication en attente', true)}</section>}
      {tab === 'approuvees' && <section aria-label="Publications approuvées">{publicationList(byStatus(['publie', 'expire']), 'Aucune publication approuvée', false)}</section>}
      {tab === 'refusees' && <section aria-label="Publications refusées">{publicationList(byStatus(['refuse']), 'Aucune publication refusée', false)}</section>}
      {tab === 'signalements' && <section aria-label="Signalements">{reports.length === 0 ? <EmptyState title="Aucun signalement" description="Les signalements d’annonces et de conversations apparaîtront ici." /> : <ul className="admin-list">{reports.map((r) => (
        <li className="admin-item" key={`${r.source}-${r.id}`}>
          <div className="card-meta"><span className="type-tag">{r.targetKind === 'annonce' ? 'Annonce' : r.targetKind === 'profil' ? 'Profil' : 'Conversation'}</span>{r.source === 'session' ? <span className="demo-label own-label">TON SIGNALEMENT · CETTE SESSION</span> : <span className="demo-label">EXEMPLE FICTIF</span>}<span className={`status-tag ${r.state === 'ouvert' ? 'status-en_attente' : 'status-brouillon'}`}>{r.state === 'ouvert' ? 'Ouvert' : r.state === 'classe' ? 'Classé sans suite' : 'Traité'}</span></div>
          <h3>{r.target}</h3><p className="admin-meta">Motif : {r.reason} · {formatDate(r.at.slice(0, 10))}</p>{r.details && <p>{r.details}</p>}
          {r.state === 'ouvert' && <div className="admin-actions"><button type="button" className="advanced-filter danger" onClick={() => ask('retirer', r.id, r.target)}><Ban size={15} aria-hidden="true" /> Retirer le contenu</button><button type="button" className="advanced-filter" onClick={() => ask('classer', r.id, r.target)}>Classer sans suite</button></div>}
        </li>))}</ul>}</section>}
      {tab === 'utilisateurs' && <section aria-label="Gestion des utilisateurs"><p className="admin-note"><UsersRound size={15} aria-hidden="true" /> Les adresses e-mail et numéros ne sont jamais affichés ici. Seul un pseudonyme, le type de compte et la province apparaissent.</p><div className="admin-table-wrap"><table className="admin-table"><caption className="sr-only">Comptes fictifs</caption><thead><tr><th scope="col">Compte</th><th scope="col">Type</th><th scope="col">Province</th><th scope="col">Annonces</th><th scope="col">Signalements</th><th scope="col">État</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead><tbody>{demoUsers.map((u) => <tr key={u.id}><th scope="row">{u.pseudonym}<span className="demo-label">FICTIF</span></th><td>{u.accountKind === 'organisation' ? 'Organisationnel' : 'Personnel'}</td><td>{u.province}</td><td>{u.publications}</td><td>{u.reports}</td><td><span className={`status-tag ${u.state === 'suspendu' ? 'status-refuse' : 'status-publie'}`}>{u.state === 'suspendu' ? 'Suspendu' : 'Actif'}</span></td><td>{u.state === 'actif' && <button type="button" className="advanced-filter danger" onClick={() => ask('suspendre', u.id, u.pseudonym)}>Suspendre</button>}</td></tr>)}</tbody></table></div></section>}
      {tab === 'verifications' && <section aria-label="Vérification des organisations">{verifications.length === 0 ? <EmptyState title="Aucune demande de vérification" description="Les demandes des organisations et établissements apparaîtront ici." /> : <ul className="admin-list">{verifications.map((org) => (
        <li className="admin-item" key={org.id}>
          <div className="card-meta"><span className="type-tag">{organizationTypeLabel(org.type)}</span><span className="demo-label">EXEMPLE FICTIF</span><VerificationBadge org={org} /></div>
          <h3>{org.name}</h3><p className="admin-meta">{org.city}, {org.province} · {org.domain}{org.verification.requestedAt ? ` · demande du ${formatDate(org.verification.requestedAt)}` : ''}</p>
          {org.verification.reviewNote && <p className="admin-reason"><strong>Motif :</strong> {org.verification.reviewNote}</p>}
          <p className="admin-note">À contrôler par l’équipe : existence légale, lien entre le compte et la structure, cohérence des informations publiques. Les justificatifs seront transmis par un canal sécurisé côté serveur, pas dans cet aperçu.</p>
          {org.verification.status === 'en_attente' && <div className="admin-actions"><button type="button" className="advanced-filter" onClick={() => ask('verifier', org.id, org.name)}><ShieldCheck size={15} aria-hidden="true" /> Confirmer la vérification</button><button type="button" className="advanced-filter danger" onClick={() => ask('refuser_verification', org.id, org.name)}><X size={15} aria-hidden="true" /> Refuser</button></div>}
        </li>))}</ul>}</section>}
      {tab === 'historique' && <section aria-label="Historique des actions">{history.length === 0 ? <EmptyState title="Aucune action" description="Les décisions de modération apparaîtront ici." /> : <ol className="admin-history">{history.map((entry) => (
        <li key={entry.id}><History size={15} aria-hidden="true" /><div><strong>{entry.label}</strong> — {entry.target}{entry.reason && <span className="admin-meta"> · Motif : {entry.reason}</span>}<span className="admin-meta">{formatTime(entry.at)} · {entry.demo ? 'Exemple fictif' : <><Clock3 size={12} aria-hidden="true" /> Tentative non exécutée (aucun serveur)</>}</span></div></li>))}</ol>}</section>}

      <DemoNotice text="Toutes les annonces, comptes, signalements, structures et entrées d’historique de cette page sont fictifs, sauf les éléments marqués « cette session ». Aucune décision n’est appliquée." />

      {pending && spec && <ConfirmDialog
        title={spec.label}
        confirmLabel={`Confirmer : ${spec.label.toLocaleLowerCase('fr')}`}
        danger={spec.needsReason}
        onCancel={() => setPending(null)}
        onConfirm={confirm}
        extra={spec.needsReason ? <div className="form-field confirm-reason"><label htmlFor="moderation-reason">Motif (obligatoire, {REASON_LIMITS[0]} à {REASON_LIMITS[1]} caractères)</label><textarea id="moderation-reason" rows={3} maxLength={REASON_LIMITS[1]} value={reason} onChange={(e) => { setReason(e.target.value); setReasonError('') }} aria-invalid={Boolean(reasonError)} aria-describedby={reasonError ? 'moderation-reason-error' : undefined} />{reasonError && <span id="moderation-reason-error" className="field-error">{reasonError}</span>}</div> : reasonError ? <span className="field-error">{reasonError}</span> : null}
      >
        <p><strong>« {pending.targetLabel} »</strong></p>
        <p>{spec.confirm}</p>
        <p className="admin-note">Aperçu : la décision sera vérifiée puis notée dans l’historique comme tentative, mais rien ne sera exécuté sans serveur.</p>
      </ConfirmDialog>}
    </PageIntro>
  )
}
