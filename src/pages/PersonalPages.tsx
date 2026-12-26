import { useState } from 'react'
import { ArrowRight, Bell, Bookmark, CheckCheck, Compass, History, LayoutDashboard, MessageCircle, PenLine, Plus, Trash2, UserRound, ClipboardList } from 'lucide-react'
import { DemoNotice, EmptyState, PageIntro } from '../components/ui'
import { NOTIFICATION_TYPES, filterNotifications, type AppNotification } from '../notifications.js'
import { getStatusLabel } from '../publicationStatus.js'
import { profileCompleteness, type SimpleProfile } from '../simpleProfile.js'
import type { LocalPublication } from '../localPublications.js'
import type { ActivityEntry } from '../activity.js'
import type { Opportunity } from '../data/demoContent'
import { getLocalApplications } from '../applications.js'
import type { ChatConversation } from '../messaging.js'

const typeLabel = (id: string) => NOTIFICATION_TYPES.find((item) => item.id === id)?.label ?? 'Informations'

export function formatTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

function NotificationItem({ item, onOpen, onToggleRead, onRemove }: { item: AppNotification; onOpen: (item: AppNotification) => void; onToggleRead: (id: number, read: boolean) => void; onRemove?: (id: number) => void }) {
  return (
    <li className={`notification-row${item.read ? ' is-read' : ''}`}>
      <button type="button" className="notification-main" onClick={() => onOpen(item)}>
        {!item.read && <span className="unread-dot" aria-hidden="true" />}
        <span><span className={`notification-type type-${item.type}`}>{typeLabel(item.type)}</span><span className="notification-text">{item.text}</span><span className="notification-time">{formatTime(item.createdAt)} · {item.read ? 'Lue' : 'Non lue'}</span></span>
      </button>
      <div className="notification-actions">
        <button type="button" className="advanced-filter" onClick={() => onToggleRead(item.id, !item.read)} aria-label={item.read ? `Marquer comme non lue : ${item.text}` : `Marquer comme lue : ${item.text}`}>{item.read ? 'Marquer non lue' : 'Marquer lue'}</button>
        {onRemove && <button type="button" className="icon-btn" onClick={() => onRemove(item.id)} aria-label={`Supprimer la notification : ${item.text}`}><Trash2 size={16} aria-hidden="true" /></button>}
      </div>
    </li>
  )
}

export function NotificationsPage({ notifications, onOpen, onToggleRead, onMarkAll, onRemove }: { notifications: AppNotification[]; onOpen: (item: AppNotification) => void; onToggleRead: (id: number, read: boolean) => void; onMarkAll: () => void; onRemove: (id: number) => void }) {
  const [type, setType] = useState('')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const visible = filterNotifications(notifications, { type, unreadOnly })
  const unread = notifications.filter((item) => !item.read).length
  const applications = getLocalApplications(conversations)
  return (
    <PageIntro eyebrow="MON ESPACE" title="Notifications" description="Réponses, messages, activité de tes annonces, changements de statut et alertes importantes." icon={<Bell size={22} />}>
      <div className="notification-filters" role="group" aria-label="Filtrer les notifications">
        <select aria-label="Type de notification" value={type} onChange={(e) => setType(e.target.value)}><option value="">Tous les types</option>{NOTIFICATION_TYPES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
        <label className="check-inline"><input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} /> Non lues seulement</label>
        <button type="button" className="advanced-filter" onClick={onMarkAll} disabled={unread === 0}><CheckCheck size={15} aria-hidden="true" /> Tout marquer comme lu</button>
      </div>
      <p className="results-count" aria-live="polite">{unread} non lue{unread > 1 ? 's' : ''} sur {notifications.length}</p>
      {visible.length === 0
        ? <EmptyState title={notifications.length === 0 ? 'Aucune notification' : 'Aucune notification pour ce filtre'} description={notifications.length === 0 ? 'Tes notifications apparaîtront ici quand tu utiliseras NEXORA.' : 'Change le type ou décoche « Non lues seulement ».'} />
        : <ul className="notification-list">{visible.map((item) => <NotificationItem key={item.id} item={item} onOpen={onOpen} onToggleRead={onToggleRead} onRemove={onRemove} />)}</ul>}
      <DemoNotice text="Notifications de démonstration créées par tes actions dans cette session. Aucune n’est envoyée par SMS, e-mail ou notification push, et elles disparaissent au rechargement." />
    </PageIntro>
  )
}

type DashboardProps = {
  profile: SimpleProfile | null
  publications: LocalPublication[]
  conversations: ChatConversation[]
  favorites: Opportunity[]
  notifications: AppNotification[]
  activity: ActivityEntry[]
  goTo: (page: string) => void
  onOpen: (id: number) => void
  onPublish: () => void
  onOpenNotification: (item: AppNotification) => void
  onToggleRead: (id: number, read: boolean) => void
}

export function DashboardPage({ profile, publications, conversations, favorites, notifications, activity, goTo, onOpen, onPublish, onOpenNotification, onToggleRead }: DashboardProps) {
  const unread = notifications.filter((item) => !item.read).length
  const counts = publications.reduce<Record<string, number>>((acc, item) => ({ ...acc, [item.status]: (acc[item.status] ?? 0) + 1 }), {})
  const completeness = profileCompleteness(profile)
  const quick = [
    { label: 'Publier une annonce', icon: Plus, action: onPublish },
    { label: 'Découvrir', icon: Compass, action: () => goTo('Découvrir') },
    { label: 'Messages', icon: MessageCircle, action: () => goTo('Messages') },
    { label: 'Mes candidatures', icon: ClipboardList, action: () => goTo('Messages') },
    { label: 'Mes annonces', icon: PenLine, action: () => goTo('Mes annonces') },
    { label: 'Favoris', icon: Bookmark, action: () => goTo('Favoris') },
    { label: 'Mon profil', icon: UserRound, action: () => goTo('Mon profil') },
  ]
  return (
    <PageIntro eyebrow="MON ESPACE" title={profile ? `Bonjour ${profile.displayName}` : 'Tableau de bord'} description="Ton profil, tes annonces, tes favoris et tes notifications en un coup d’œil." icon={<LayoutDashboard size={22} />}>
      <DemoNotice text="Tableau de bord de démonstration : tout ce qui s’affiche ici existe seulement dans cette session et disparaît au rechargement. Rien n’est sauvegardé sur un serveur." />
      <div className="dash-stats">
        <button type="button" onClick={() => goTo('Mes annonces')}><strong>{publications.length}</strong><span>Annonce{publications.length > 1 ? 's' : ''}</span></button>
        <button type="button" onClick={() => goTo('Favoris')}><strong>{favorites.length}</strong><span>Favori{favorites.length > 1 ? 's' : ''}</span></button>
        <button type="button" onClick={() => goTo('Notifications')}><strong>{unread}</strong><span>Non lue{unread > 1 ? 's' : ''}</span></button>
        <button type="button" onClick={() => goTo('Messages')}><strong>{applications.length}</strong><span>Candidature{applications.length > 1 ? 's' : ''} préparée{applications.length > 1 ? 's' : ''}</span></button>
      </div>
      <section className="dash-section" aria-labelledby="dash-quick"><h3 id="dash-quick">Accès rapides</h3><div className="dash-quick">{quick.map(({ label, icon: Icon, action }) => <button type="button" key={label} onClick={action}><Icon size={18} aria-hidden="true" /><span>{label}</span></button>)}</div></section>
      <section className="dash-section" aria-labelledby="dash-applications"><div className="dash-head"><h3 id="dash-applications"><ClipboardList size={16} aria-hidden="true" /> Mes candidatures</h3><button type="button" className="inline-link" onClick={() => goTo('Messages')}>Voir les échanges</button></div>
        {applications.length === 0 ? <EmptyState title="Aucune candidature préparée" description="Ouvre une annonce d’emploi, de stage, de bourse ou de formation pour préparer un échange." action={<button type="button" className="search-submit" onClick={() => goTo('Découvrir')}>Découvrir les annonces <ArrowRight size={16} aria-hidden="true" /></button>} />
          : <><ul className="dash-list">{applications.slice(0, 5).map((item) => <li key={item.conversationId}><span className={`status-tag ${item.status === 'a_completer' ? 'status-brouillon' : 'status-soumis'}`}>{item.status === 'a_completer' ? 'À compléter' : 'Motivation rédigée · locale'}</span><span>{item.title} · {item.organization}</span></li>)}</ul><p className="dash-meta">Suivi local uniquement : aucune candidature n’est transmise à l’organisation et aucun statut de réception n’est confirmé.</p></>}
      </section>
      <div className="dash-grid">
        <section className="dash-section" aria-labelledby="dash-profile"><div className="dash-head"><h3 id="dash-profile">Mon profil</h3><button type="button" className="inline-link" onClick={() => goTo('Mon profil')}>{profile ? 'Modifier' : 'Créer'}</button></div>
          {profile ? <div className="dash-profile"><div className="profile-avatar-small" aria-hidden="true">{profile.displayName.charAt(0).toLocaleUpperCase('fr')}</div><div><strong>{profile.displayName}</strong><p>{[profile.situation, profile.study].filter(Boolean).join(' · ')}</p><p>{profile.city}, {profile.province}</p><p className="dash-meta">Visibilité : {profile.visibility === 'public' ? 'Public' : profile.visibility === 'membres' ? 'Membres connectés' : 'Privé'} · Profil rempli à {completeness} %</p></div></div>
            : <EmptyState title="Pas encore de profil" description="Cinq informations suffisent, sans CV ni document." action={<button type="button" className="search-submit" onClick={() => goTo('Mon profil')}>Créer mon profil <ArrowRight size={16} aria-hidden="true" /></button>} />}
        </section>
        <section className="dash-section" aria-labelledby="dash-pubs"><div className="dash-head"><h3 id="dash-pubs">Mes annonces</h3><button type="button" className="inline-link" onClick={() => goTo('Mes annonces')}>Tout voir</button></div>
          {publications.length === 0 ? <EmptyState title="Aucune annonce" description="Prépare une annonce : elle reste un brouillon tant que tu ne la soumets pas." action={<button type="button" className="search-submit" onClick={onPublish}><Plus size={16} aria-hidden="true" /> Publier</button>} />
            : <><p className="dash-meta">{Object.entries(counts).map(([status, n]) => `${getStatusLabel(status)} : ${n}`).join(' · ')}</p><ul className="dash-list">{publications.slice(0, 3).map((item) => <li key={item.id}><span className={`status-tag status-${item.status}`}>{getStatusLabel(item.status)}</span><span>{item.value.title}</span></li>)}</ul></>}
        </section>
        <section className="dash-section" aria-labelledby="dash-favs"><div className="dash-head"><h3 id="dash-favs">Favoris</h3><button type="button" className="inline-link" onClick={() => goTo('Favoris')}>Tout voir</button></div>
          {favorites.length === 0 ? <EmptyState title="Aucun favori" description="Utilise le marque-page sur une annonce pour la retrouver ici." />
            : <ul className="dash-list">{favorites.slice(0, 3).map((item) => <li key={item.id}><button type="button" className="inline-link" onClick={() => onOpen(item.id)}>{item.title}</button><span className="dash-meta">{item.location}</span></li>)}</ul>}
        </section>
        <section className="dash-section" aria-labelledby="dash-notifs"><div className="dash-head"><h3 id="dash-notifs">Notifications</h3><button type="button" className="inline-link" onClick={() => goTo('Notifications')}>Tout voir</button></div>
          {notifications.length === 0 ? <EmptyState title="Aucune notification" description="Elles apparaîtront ici." />
            : <ul className="notification-list compact">{notifications.slice(0, 3).map((item) => <NotificationItem key={item.id} item={item} onOpen={onOpenNotification} onToggleRead={onToggleRead} />)}</ul>}
        </section>
      </div>
      <section className="dash-section" aria-labelledby="dash-activity"><div className="dash-head"><h3 id="dash-activity"><History size={16} aria-hidden="true" /> Activités récentes</h3></div>
        {activity.length === 0 ? <p className="dash-meta">Aucune activité pour le moment dans cette session.</p>
          : <ol className="dash-activity">{activity.slice(0, 8).map((item) => <li key={item.id}><time dateTime={item.at}>{formatTime(item.at)}</time>{item.page ? <button type="button" className="inline-link" onClick={() => goTo(item.page as string)}>{item.text}</button> : <span>{item.text}</span>}</li>)}</ol>}
      </section>
    </PageIntro>
  )
}
