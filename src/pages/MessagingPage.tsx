import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Ban, Flag, MessageCircle, Search, Send, ShieldCheck, X } from 'lucide-react'
import { DemoNotice, EmptyState, PageIntro } from '../components/ui'
import { MAX_MESSAGE_LENGTH, REPORT_REASONS, filterConversations, groupMessagesByDay, lastMessage, sortConversations, type ChatConversation } from '../messaging.js'

type Props = {
  conversations: ChatConversation[]
  selectedId: number | null
  onSelect: (id: number | null) => void
  onSend: (id: number, text: string) => { ok: boolean; error?: string; masked?: boolean }
  onBlock: (id: number, blocked: boolean) => void
  onReport: (id: number, input: { reason: string; details: string; block: boolean }) => { ok: boolean; errors: { reason?: string; details?: string } }
  onOpenOpportunity: (id: number) => void
  goTo: (page: string) => void
}

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
const shortWhen = (iso: string) => {
  const d = new Date(iso); const now = new Date()
  return d.toDateString() === now.toDateString() ? timeOf(iso) : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

function ReportDialog({ conversation, onClose, onReport }: { conversation: ChatConversation; onClose: () => void; onReport: Props['onReport'] }) {
  const [errors, setErrors] = useState<{ reason?: string; details?: string }>({})
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.focus(); const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [onClose])
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div ref={ref} className="publish-modal" role="dialog" aria-modal="true" aria-labelledby="report-title" tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer"><X size={20} /></button>
        <div className="modal-symbol" aria-hidden="true"><Flag size={22} /></div>
        <h2 id="report-title">Signaler la conversation</h2>
        <p>Avec « {conversation.name} ». Démonstration : le signalement reste dans cette session, aucune équipe de modération ne le reçoit encore.</p>
        <form className="publish-form" noValidate onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const result = onReport(conversation.id, { reason: String(data.get('reason') ?? ''), details: String(data.get('details') ?? ''), block: data.get('block') === 'on' })
          setErrors(result.errors)
          if (result.ok) onClose()
        }}>
          <div className="form-field"><label htmlFor="report-reason">Motif *</label><select id="report-reason" name="reason" defaultValue="" aria-invalid={Boolean(errors.reason)} aria-describedby={errors.reason ? 'report-reason-error' : undefined}><option value="">Choisir un motif</option>{REPORT_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}</select>{errors.reason && <span id="report-reason-error" className="field-error">{errors.reason}</span>}</div>
          <div className="form-field"><label htmlFor="report-details">Précisions (facultatif)</label><textarea id="report-details" name="details" rows={3} maxLength={500} placeholder="Décris brièvement le problème, sans numéro de téléphone." aria-invalid={Boolean(errors.details)} aria-describedby={errors.details ? 'report-details-error' : undefined} />{errors.details && <span id="report-details-error" className="field-error">{errors.details}</span>}</div>
          <label className="check-inline"><input type="checkbox" name="block" defaultChecked /> Bloquer aussi cette personne</label>
          <div className="form-actions"><button type="button" className="advanced-filter" onClick={onClose}>Annuler</button><button type="submit" className="search-submit">Envoyer le signalement (démo)</button></div>
        </form>
      </div>
    </div>
  )
}

export function MessagingPage({ conversations, selectedId, onSelect, onSend, onBlock, onReport, onOpenOpportunity, goTo }: Props) {
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState('')
  const [confirmBlock, setConfirmBlock] = useState(false)
  const [reporting, setReporting] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const sorted = sortConversations(conversations)
  const visible = filterConversations(sorted, query)
  const current = conversations.find((c) => c.id === selectedId) ?? null
  useEffect(() => { setDraft(''); setNotice(''); setConfirmBlock(false) }, [selectedId])
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: 'nearest' }) }, [current?.messages.length, selectedId])

  const send = () => {
    if (!current) return
    const result = onSend(current.id, draft)
    if (!result.ok) { setNotice(result.error ?? ''); return }
    setDraft('')
    setNotice(result.masked ? 'Numéro masqué : NEXORA n’affiche jamais les numéros de téléphone dans la messagerie.' : '')
  }

  return (
    <PageIntro eyebrow="ÉCHANGE EN TOUTE SIMPLICITÉ" title="Messagerie" description="Discute avec les personnes et les organisations depuis NEXORA, sans afficher ton numéro de téléphone." icon={<MessageCircle size={22} />}>
      <div className={`messaging-layout${current ? ' show-chat' : ''}`}>
        <div className="conversation-column">
          <label className="conversation-filter"><Search size={15} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une conversation" aria-label="Rechercher une conversation" /></label>
          {conversations.length === 0 ? <EmptyState title="Aucune conversation" description="Contacte une personne depuis une annonce ou la liste des étudiants pour commencer." action={<button type="button" className="search-submit" onClick={() => goTo('Découvrir')}>Découvrir les annonces</button>} />
            : visible.length === 0 ? <EmptyState title="Aucune conversation trouvée" description="Essaie un autre nom ou mot-clé." action={<button type="button" className="advanced-filter" onClick={() => setQuery('')}>Effacer la recherche</button>} />
            : <ul className="conversation-list" aria-label="Conversations">{visible.map((item) => { const last = lastMessage(item); return (
              <li key={item.id}><button type="button" className={`conversation-item ${current?.id === item.id ? 'chosen' : ''}`} aria-current={current?.id === item.id ? 'true' : undefined} onClick={() => onSelect(item.id)}>
                <div className={`org-avatar ${item.tone}`} aria-hidden="true">{item.initials}</div>
                <div><strong>{item.name}</strong><p>{item.blocked ? 'Personne bloquée' : last ? `${last.author === 'me' ? 'Toi : ' : ''}${last.text}` : 'Aucun message pour l’instant'}</p>{item.context && <span className="conversation-context">{item.context.intent === 'candidature' ? 'Candidature' : 'Demande de contact'} · {item.context.title}</span>}</div>
                <small>{last ? shortWhen(last.at) : ''}{item.report && <span className="conversation-flag"> · Signalée</span>}</small>
              </button></li>) })}</ul>}
        </div>
        <div className="chat-panel">
          {!current ? <div className="chat-empty"><EmptyState title="Choisis une conversation" description="Sélectionne une conversation dans la liste pour lire les messages." /></div> : <>
            <div className="chat-header">
              <button type="button" className="icon-btn chat-back" onClick={() => onSelect(null)} aria-label="Retour aux conversations"><ArrowLeft size={18} aria-hidden="true" /></button>
              <div className={`org-avatar ${current.tone}`} aria-hidden="true">{current.initials}</div>
              <div className="chat-title"><strong>{current.name}</strong><span>Conversation de démonstration · numéros masqués</span></div>
              <div className="chat-tools">
                <button type="button" className="advanced-filter" onClick={() => (current.blocked ? onBlock(current.id, false) : setConfirmBlock(true))}><Ban size={14} aria-hidden="true" /> {current.blocked ? 'Débloquer' : 'Bloquer'}</button>
                <button type="button" className="advanced-filter" onClick={() => setReporting(true)} disabled={Boolean(current.report)}><Flag size={14} aria-hidden="true" /> {current.report ? 'Signalée' : 'Signaler'}</button>
              </div>
            </div>
            {confirmBlock && <div className="chat-banner" role="alertdialog" aria-labelledby="block-q"><p id="block-q">Bloquer {current.name} ? Tu ne pourras plus lui écrire et, quand la messagerie sera réelle, cette personne ne pourra plus te contacter.</p><div><button type="button" className="advanced-filter" onClick={() => setConfirmBlock(false)}>Annuler</button><button type="button" className="search-submit danger" onClick={() => { onBlock(current.id, true); setConfirmBlock(false) }}>Bloquer</button></div></div>}
            {current.report && <p className="chat-banner info" role="status"><Flag size={14} aria-hidden="true" /> Signalée ({current.report.reason}). Le signalement reste dans cette session : aucune équipe ne le reçoit encore.</p>}
            {current.context && <p className="chat-banner context">À propos de l’annonce : <button type="button" className="inline-link" onClick={() => onOpenOpportunity(current.context!.opportunityId)}>{current.context.title}</button></p>}
            <div className="chat-content" role="log" aria-live="polite" aria-relevant="additions" aria-label={`Messages avec ${current.name}`}>
              {current.messages.length === 0 && <p className="chat-disclaimer">Aucun message pour l’instant. Écris le premier.</p>}
              {groupMessagesByDay(current.messages).map((group) => (
                <div className="chat-day" key={group.key}>
                  <p className="chat-day-label"><span>{group.label}</span></p>
                  {group.messages.map((m) => m.author === 'system'
                    ? <p className="chat-system" key={m.id}>{m.text}</p>
                    : <div className={`chat-bubble ${m.author === 'me' ? 'sent' : 'received'}`} key={m.id}><span>{m.text}</span><time dateTime={m.at}>{timeOf(m.at)}{m.author === 'me' ? ' · aperçu local, non envoyé' : ''}</time></div>)}
                </div>
              ))}
              <div ref={endRef} />
            </div>
            {notice && <p className="phone-warning" role="status"><ShieldCheck size={14} aria-hidden="true" /> {notice}</p>}
            {current.blocked
              ? <p className="chat-blocked" role="status"><Ban size={14} aria-hidden="true" /> Tu as bloqué cette personne. <button type="button" className="inline-link" onClick={() => onBlock(current.id, false)}>Débloquer</button></p>
              : <form className="chat-compose" onSubmit={(e) => { e.preventDefault(); send() }}>
                  <input value={draft} maxLength={MAX_MESSAGE_LENGTH} onChange={(e) => setDraft(e.target.value)} placeholder="Écris un message de démonstration…" aria-label={`Écrire à ${current.name} (${MAX_MESSAGE_LENGTH} caractères maximum)`} />
                  <button type="submit" aria-label="Ajouter le message à l’aperçu" disabled={!draft.trim()}><Send size={17} aria-hidden="true" /></button>
                </form>}
          </>}
        </div>
      </div>
      <DemoNotice text="Messagerie de démonstration : tes messages restent dans cette page et ne sont envoyés à personne. Les états « envoyé », « reçu » et « lu » ne sont pas affichés car aucun serveur ne les fournit encore. Les réponses ne peuvent pas arriver tant que la messagerie n’est pas connectée." />
      {current && reporting && <ReportDialog conversation={current} onClose={() => setReporting(false)} onReport={onReport} />}
    </PageIntro>
  )
}
