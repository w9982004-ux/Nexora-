import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { filterStudentProfiles } from './studentDirectory.js'
import { filterOpportunityListings } from './opportunityDirectory.js'
import { OPPORTUNITY_CATEGORIES } from './opportunityTaxonomy.js'
import { filterUniversityDirectory } from './universityDirectory.js'
import { appendDemoMessage, prepareDemoMessage, toggleFavoriteIds, MAX_DEMO_MESSAGE_LENGTH } from './localInteractions.js'
import { opportunityHash } from './opportunityNavigation.js'
import { DEFAULT_PAGE, canonicalPage, pageHash, resolveHash } from './pageRoutes.js'
import { maskPhoneNumbers } from './privacy.js'
import { typesForPage } from './publicationTypes.js'
import { PROFILE_GOALS, validateSimpleProfile, type SimpleProfile } from './simpleProfile.js'
import { addNotification, countUnread, markAllNotificationsRead, type AppNotification } from './notifications.js'
import { opportunities, demoUniversities, demoStudents, demoMessages, provinces, type Conversation, type DemoStudent, type DemoUniversity } from './data/demoContent'
import { DemoNotice, EmptyState, ErrorBoundary, PageIntro } from './components/ui'
import { OpportunityCards, OpportunityDetail } from './components/OpportunityCards'
import { EMPTY_FILTERS, ListingBrowser, type ListingFilters } from './components/ListingBrowser'
import { CATEGORY_PAGES, HomePage } from './pages/HomePage'
import { ContactPage, HelpPage, PrivacyPage, TermsPage } from './pages/InfoPages'
import {
  ArrowRight, Bookmark, Building2, CalendarDays, ChevronDown, CircleHelp, Compass, GraduationCap, Handshake, Home, House, MapPin, Menu, MessageCircle,
  Search, X, Plus, Send, UserRound, LogIn, ShieldCheck, LockKeyhole, School, Bell, CheckCheck, PenLine, BriefcaseBusiness, Store, Award, Mail,
} from 'lucide-react'

const opportunityIds = opportunities.map((item) => item.id)

type NavItem = { label: string; icon: typeof Compass }
const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  { title: 'ESPACE PRINCIPAL', items: [{ label: 'Accueil', icon: House }, { label: 'Découvrir', icon: Compass }] },
  { title: 'RUBRIQUES', items: [
    { label: 'Emplois et stages', icon: BriefcaseBusiness }, { label: 'Universités et formations', icon: GraduationCap }, { label: 'Bourses', icon: Award },
    { label: 'Services et ventes', icon: Store }, { label: 'Locations', icon: Home }, { label: 'Partenariats et projets', icon: Handshake }, { label: 'Événements', icon: CalendarDays },
  ] },
  { title: 'MON ESPACE', items: [{ label: 'Messages', icon: MessageCircle }, { label: 'Favoris', icon: Bookmark }, { label: 'Mon profil', icon: UserRound }] },
  { title: 'AIDE', items: [{ label: 'Aide et FAQ', icon: CircleHelp }, { label: 'Contact', icon: Mail }] },
]

const PAGE_INTROS: Record<string, { eyebrow: string; description: string; placeholder: string }> = {
  'Emplois et stages': { eyebrow: 'TROUVE TA PROCHAINE EXPÉRIENCE', description: 'Petits boulots, emplois et stages proposés ou recherchés en RDC.', placeholder: 'Métier, compétence, organisation…' },
  Bourses: { eyebrow: 'FINANCER TES ÉTUDES', description: 'Bourses et aides aux études. Vérifie toujours l’organisateur : une vraie bourse ne demande pas de frais pour postuler.', placeholder: 'Domaine, organisateur, ville…' },
  'Services et ventes': { eyebrow: 'PROPOSER OU TROUVER', description: 'Services indépendants et produits proposés par des particuliers ou des commerçants.', placeholder: 'Service, produit, ville…' },
  Locations: { eyebrow: 'LOGEMENTS ET ÉQUIPEMENTS', description: 'Logements, équipements, véhicules et salles à louer ou recherchés.', placeholder: 'Logement, équipement, ville…' },
  'Partenariats et projets': { eyebrow: 'CONSTRUIRE ENSEMBLE', description: 'Partenariats commerciaux ou associatifs, projets étudiants, créatifs et communautaires.', placeholder: 'Projet, compétence, ville…' },
  Événements: { eyebrow: 'À NE PAS MANQUER', description: 'Ateliers, conférences, rencontres et événements où participer ou aider.', placeholder: 'Atelier, thème, ville…' },
}
const PAGE_ICONS: Record<string, ReactNode> = Object.fromEntries(CATEGORY_PAGES.map((item) => [item.page, item.icon]))

function App() {
  const [activeNav, setActiveNav] = useState(DEFAULT_PAGE)
  const [missingOpportunity, setMissingOpportunity] = useState(false)
  const [toast, setToast] = useState('')
  const [notifications, setNotifications] = useState<AppNotification[]>(() => addNotification([], { text: 'Bienvenue sur NEXORA ! Tes notifications de démonstration apparaîtront ici.', page: null }))
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profile, setProfile] = useState<SimpleProfile | null>(null)
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileErrors, setProfileErrors] = useState<Partial<Record<keyof SimpleProfile, string>>>({})
  const [phoneWarning, setPhoneWarning] = useState('')
  const [studentConversations, setStudentConversations] = useState<Conversation[]>([])
  const [filtersByPage, setFiltersByPage] = useState<Record<string, ListingFilters>>({})
  const [saved, setSaved] = useState<number[]>([])
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<number | null>(null)
  const [savedFeedback, setSavedFeedback] = useState('')
  const [showPublish, setShowPublish] = useState(false)
  const [publishFeedback, setPublishFeedback] = useState('')
  const [publishCategory, setPublishCategory] = useState('emploi')
  const [publishSubcategory, setPublishSubcategory] = useState('')
  const [publishDirection, setPublishDirection] = useState('propose')
  const [showAccount, setShowAccount] = useState(false)
  const [accountFeedback, setAccountFeedback] = useState('')
  const [accountMode, setAccountMode] = useState<'login' | 'register'>('login')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState(1)
  const [messageText, setMessageText] = useState('')
  const [sentMessages, setSentMessages] = useState<Record<number, string[]>>({})
  const [universityQuery, setUniversityQuery] = useState('')
  const [universityProvince, setUniversityProvince] = useState('')
  const [universityCity, setUniversityCity] = useState('')
  const [studentQuery, setStudentQuery] = useState('')
  const [studentProvince, setStudentProvince] = useState('')
  const [studentCity, setStudentCity] = useState('')
  const [studentInstitution, setStudentInstitution] = useState('')

  useEffect(() => {
    const syncFromUrl = () => {
      const target = resolveHash(window.location.hash, opportunityIds)
      if (target.kind === 'opportunity') {
        setSelectedOpportunityId(target.id)
        setMissingOpportunity(target.id === null)
        return
      }
      setSelectedOpportunityId(null)
      setMissingOpportunity(false)
      setActiveNav(target.kind === 'page' ? target.page : DEFAULT_PAGE)
    }
    syncFromUrl()
    window.addEventListener('popstate', syncFromUrl)
    window.addEventListener('hashchange', syncFromUrl)
    return () => {
      window.removeEventListener('popstate', syncFromUrl)
      window.removeEventListener('hashchange', syncFromUrl)
    }
  }, [])

  useEffect(() => {
    const title = selectedOpportunityId ? opportunities.find((item) => item.id === selectedOpportunityId)?.title : missingOpportunity ? 'Fiche introuvable' : activeNav
    document.title = `${title ?? 'NEXORA'} — NEXORA`
  }, [activeNav, selectedOpportunityId, missingOpportunity])

  useEffect(() => {
    if (!showPublish && !showAccount) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')
    const getFocusable = () => dialog?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? []
    ;(getFocusable()[0] ?? dialog)?.focus()
    document.body.classList.add('no-scroll')
    const handleDialogKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setShowPublish(false); setShowAccount(false); return }
      if (event.key !== 'Tab' || !dialog) return
      const focusable = Array.from(getFocusable())
      if (focusable.length === 0) { event.preventDefault(); dialog.focus(); return }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', handleDialogKeyDown)
    return () => {
      window.removeEventListener('keydown', handleDialogKeyDown)
      document.body.classList.remove('no-scroll')
      if (!document.querySelector('[role="dialog"]')) previousFocus?.focus()
    }
  }, [showPublish, showAccount])

  useEffect(() => {
    if (!mobileMenu) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const menu = document.getElementById('main-navigation')
    const getFocusable = () => Array.from(menu?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? []).filter((element) => element.getClientRects().length > 0)
    getFocusable()[0]?.focus()
    document.body.classList.add('no-scroll')
    const handleMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMobileMenu(false); return }
      if (event.key !== 'Tab' || !menu) return
      const current = getFocusable()
      if (current.length === 0) { event.preventDefault(); return }
      const first = current[0]
      const last = current[current.length - 1]
      if (event.shiftKey && (document.activeElement === first || !menu.contains(document.activeElement))) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && (document.activeElement === last || !menu.contains(document.activeElement))) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', handleMenuKeyDown)
    return () => {
      window.removeEventListener('keydown', handleMenuKeyDown)
      document.body.classList.remove('no-scroll')
      previousFocus?.focus()
    }
  }, [mobileMenu])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!notificationsOpen) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setNotificationsOpen(false) }
    const closeOnOutsideClick = (event: MouseEvent) => { if (!(event.target instanceof Element) || !event.target.closest('.notifications-wrapper')) setNotificationsOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    window.addEventListener('mousedown', closeOnOutsideClick)
    return () => { window.removeEventListener('keydown', closeOnEscape); window.removeEventListener('mousedown', closeOnOutsideClick) }
  }, [notificationsOpen])

  const visibleUniversities = useMemo(() => filterUniversityDirectory(demoUniversities, { query: universityQuery, province: universityProvince, city: universityCity }), [universityQuery, universityProvince, universityCity])
  const visibleStudyListings = useMemo(() => filterOpportunityListings(opportunities, { kinds: typesForPage('Universités et formations'), query: universityQuery, province: universityProvince, city: universityCity }), [universityQuery, universityProvince, universityCity])
  const conversations = [...studentConversations, ...demoMessages]
  const currentConversation = conversations.find((item) => item.id === selectedMessage) ?? conversations[0]
  const unreadCount = countUnread(notifications)
  const universityCities = [...new Set(demoUniversities.filter((item) => !universityProvince || item.province === universityProvince).map((item) => item.city))].sort()
  const studentCities = [...new Set(demoStudents.filter((item) => !studentProvince || item.province === studentProvince).map((item) => item.city))].sort()
  const studentInstitutions = [...new Set(demoStudents.map((item) => item.institution))].sort((a, b) => a.localeCompare(b, 'fr'))
  const visibleStudents = useMemo(() => filterStudentProfiles(demoStudents, { query: studentQuery, province: studentProvince, city: studentCity, institution: studentInstitution }), [studentQuery, studentProvince, studentCity, studentInstitution])
  const universityGroups = useMemo(() => {
    const grouped = new Map<string, DemoUniversity[]>()
    visibleUniversities.forEach((item) => { const key = `${item.province} · ${item.city}`; grouped.set(key, [...(grouped.get(key) ?? []), item]) })
    return Array.from(grouped.entries()).sort(([a], [b]) => a.localeCompare(b, 'fr'))
  }, [visibleUniversities])

  const notify = (text: string, page: string | null = null) => setNotifications((current) => addNotification(current, { text, page }))
  const toggleSaved = (id: number) => {
    const alreadySaved = saved.includes(id)
    setSaved((current) => toggleFavoriteIds(current, id))
    const opportunity = opportunities.find((item) => item.id === id)
    const feedback = alreadySaved ? `« ${opportunity?.title ?? 'Cette annonce'} » a été retirée de tes favoris.` : `« ${opportunity?.title ?? 'Cette annonce'} » a été ajoutée à tes favoris.`
    setSavedFeedback(feedback)
    setToast(feedback)
    if (!alreadySaved) notify(`Favori ajouté : ${opportunity?.title ?? 'une annonce'}.`, 'Favoris')
  }
  const baseUrl = () => `${window.location.pathname}${window.location.search}`
  const openOpportunity = (id: number) => {
    window.history.pushState({ nexoraDetail: true }, '', `${baseUrl()}${opportunityHash(id)}`)
    setSelectedOpportunityId(id)
    setMissingOpportunity(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const closeOpportunity = () => {
    if (window.history.state?.nexoraDetail) { window.history.back(); return }
    window.history.replaceState({}, '', `${baseUrl()}${pageHash(activeNav)}`)
    setSelectedOpportunityId(null)
    setMissingOpportunity(false)
  }
  const goTo = (rawPage: string) => {
    const page = canonicalPage(rawPage)
    const targetHash = pageHash(page)
    if (window.location.hash !== targetHash) window.history.pushState({}, '', `${baseUrl()}${targetHash}`)
    setSelectedOpportunityId(null)
    setMissingOpportunity(false)
    setActiveNav(page)
    setMobileMenu(false)
    setNotificationsOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const filtersFor = (page: string) => filtersByPage[page] ?? EMPTY_FILTERS
  const setFiltersFor = (page: string) => (next: ListingFilters) => setFiltersByPage((current) => ({ ...current, [page]: next }))
  const searchFromHome = (query: string, province: string) => {
    setFiltersByPage((current) => ({ ...current, Découvrir: { ...EMPTY_FILTERS, query, province } }))
    goTo('Découvrir')
  }
  const startConversation = (student: DemoStudent) => {
    const id = 1000 + student.id
    if (!studentConversations.some((item) => item.id === id)) {
      const firstName = student.name.split(' — ')[0]
      setStudentConversations((current) => [{ id, name: student.name, initials: student.initials, preview: 'Nouvelle conversation', time: 'Maintenant', tone: student.tone, messages: [`Conversation de démonstration avec ${firstName}. Échangez ici sans partager vos numéros de téléphone.`] }, ...current])
    }
    setSelectedMessage(id)
    setPhoneWarning('')
    goTo('Messages')
  }
  const sendMessage = () => {
    const prepared = prepareDemoMessage(messageText)
    if (!prepared) return
    const { text, masked } = maskPhoneNumbers(prepared)
    setSentMessages((current) => appendDemoMessage(current, currentConversation.id, text))
    setMessageText('')
    setPhoneWarning(masked ? 'Numéro masqué : NEXORA n’affiche jamais les numéros de téléphone dans la messagerie.' : '')
    notify(`Message ajouté à la conversation « ${currentConversation.name} ».`, 'Messages')
  }
  const saveProfile = (form: HTMLFormElement) => {
    const data = Object.fromEntries(new FormData(form).entries())
    const { profile: validProfile, errors } = validateSimpleProfile(data, provinces)
    setProfileErrors(errors)
    if (!validProfile) {
      const firstInvalid = Object.keys(errors)[0]
      if (firstInvalid) form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    const isUpdate = profile !== null
    setProfile(validProfile)
    setProfileEditing(false)
    setToast(isUpdate ? 'Ton profil a été mis à jour dans cet aperçu.' : 'Ton profil simple a été créé dans cet aperçu.')
    notify(isUpdate ? 'Profil mis à jour.' : `Profil créé : bienvenue ${validProfile.displayName} !`, 'Mon profil')
  }
  const openNotification = (item: AppNotification) => {
    setNotifications((current) => current.map((entry) => (entry.id === item.id ? { ...entry, read: true } : entry)))
    setNotificationsOpen(false)
    if (item.page) goTo(item.page)
  }
  const openAccount = (mode: 'login' | 'register') => { setAccountMode(mode); setAccountFeedback(''); setShowAccount(true); setMobileMenu(false) }
  const openPublish = () => { setPublishFeedback(''); setShowPublish(true); setMobileMenu(false) }
  const selectedOpportunity = opportunities.find((item) => item.id === selectedOpportunityId)
  const cardProps = { saved, onOpen: openOpportunity, onToggleSaved: toggleSaved }

  const renderDiscover = () => (
    <PageIntro eyebrow="TOUTES LES ANNONCES" title="Découvrir" description="Parcours toutes les rubriques, combine les filtres et retrouve les annonces près de chez toi." icon={<Compass size={22} />}>
      <ListingBrowser id="discover" items={opportunities} kinds={[]} filters={filtersFor('Découvrir')} onChange={setFiltersFor('Découvrir')} {...cardProps} />
      <section className="publish-banner"><div className="publish-icon" aria-hidden="true"><Plus size={23} /></div><div><strong>Tu connais une opportunité à partager ?</strong><p>Aide d’autres personnes à découvrir de nouvelles possibilités.</p></div><button type="button" onClick={openPublish}>Publier une annonce <ArrowRight size={16} aria-hidden="true" /></button></section>
      <section className="student-preview">
        <div className="section-heading"><div><div className="eyebrow muted">COMMUNAUTÉ</div><h2>Quelques profils de démonstration</h2><p>Recherche par établissement, domaine d’études ou localisation.</p></div><span className="demo-label">DONNÉES FICTIVES</span></div>
        <div className="student-filter-panel">
          <label className="student-search-field"><Search size={16} aria-hidden="true" /><span className="sr-only">Rechercher un profil</span><input type="search" value={studentQuery} onChange={(event) => setStudentQuery(event.target.value)} placeholder="Établissement, domaine, ville…" /></label>
          <label className="sr-only" htmlFor="student-province">Province des profils</label>
          <select id="student-province" value={studentProvince} onChange={(event) => { setStudentProvince(event.target.value); setStudentCity('') }}><option value="">Toutes les provinces</option>{[...new Set(demoStudents.map((student) => student.province))].sort((a, b) => a.localeCompare(b, 'fr')).map((province) => <option key={province} value={province}>{province}</option>)}</select>
          <label className="sr-only" htmlFor="student-city">Ville des profils</label>
          <select id="student-city" value={studentCity} onChange={(event) => setStudentCity(event.target.value)} disabled={studentCities.length === 0}><option value="">Toutes les villes</option>{studentCities.map((city) => <option key={city} value={city}>{city}</option>)}</select>
          <label className="sr-only" htmlFor="student-institution">Établissement des profils</label>
          <select id="student-institution" value={studentInstitution} onChange={(event) => setStudentInstitution(event.target.value)}><option value="">Tous les établissements</option>{studentInstitutions.map((institution) => <option key={institution} value={institution}>{institution}</option>)}</select>
          <button type="button" className="advanced-filter" onClick={() => { setStudentQuery(''); setStudentProvince(''); setStudentCity(''); setStudentInstitution('') }}><X size={15} aria-hidden="true" /> Réinitialiser</button>
        </div>
        <p className="student-result-count" aria-live="polite">{visibleStudents.length} profil{visibleStudents.length > 1 ? 's' : ''} fictif{visibleStudents.length > 1 ? 's' : ''}</p>
        {visibleStudents.length > 0 ? <div className="student-grid">{visibleStudents.map((student) => <article className="student-card" key={student.id}><div className={'org-avatar ' + student.tone} aria-hidden="true">{student.initials}</div><div className="student-card-body"><strong>{student.name}</strong><span><MapPin size={12} aria-hidden="true" /> {student.city}, {student.province}, RDC</span><span><School size={12} aria-hidden="true" /> {student.institution}</span><span><GraduationCap size={12} aria-hidden="true" /> {student.study}</span><p>{student.goal}</p><button type="button" className="detail-link student-message-btn" onClick={() => startConversation(student)}><MessageCircle size={14} aria-hidden="true" /> Écrire un message</button></div></article>)}</div> : <EmptyState title="Aucun profil fictif trouvé" description="Essaie un autre établissement, domaine ou lieu." />}
        <DemoNotice text="Ces profils sont inventés. Aucune vraie personne ni aucune coordonnée personnelle ne sont affichées." />
      </section>
    </PageIntro>
  )

  const renderCategoryPage = (page: string) => {
    const intro = PAGE_INTROS[page]
    return (
      <PageIntro eyebrow={intro.eyebrow} title={page} description={intro.description} icon={PAGE_ICONS[page]}>
        <ListingBrowser id={`page-${pageHash(page).slice(1)}`} items={opportunities} kinds={typesForPage(page)} filters={filtersFor(page)} onChange={setFiltersFor(page)} placeholder={intro.placeholder} {...cardProps} />
        <DemoNotice text="Les annonces visibles sont des exemples fictifs. Les annonces réelles seront ajoutées après la mise en place de la publication et de la vérification." />
      </PageIntro>
    )
  }

  const renderUniversities = () => (
    <PageIntro eyebrow="TON PARCOURS ACADÉMIQUE" title="Universités et formations" description="Établissements, formations et opportunités universitaires, filtrés par lieu." icon={<GraduationCap size={22} />}>
      <form className="search-panel compact-search" role="search" onSubmit={(e) => { e.preventDefault(); setUniversityQuery(universityQuery.trim()) }}><label className="search-field" htmlFor="university-query"><Search size={19} aria-hidden="true" /><span className="sr-only">Rechercher une université, une formation ou une ville</span><input id="university-query" type="search" value={universityQuery} onChange={(e) => setUniversityQuery(e.target.value)} placeholder="Université, formation, ville…" autoComplete="off" /></label><button className="search-submit" type="submit">Rechercher <ArrowRight size={16} aria-hidden="true" /></button></form>
      <div className="filter-bar" role="group" aria-label="Filtrer par localisation">
        <div className="geo-filter-group">
          <MapPin size={17} aria-hidden="true" />
          <label className="sr-only" htmlFor="university-province">Province</label>
          <select id="university-province" value={universityProvince} onChange={(event) => { setUniversityProvince(event.target.value); setUniversityCity('') }}><option value="">Toutes les provinces</option>{provinces.map((province) => <option key={province} value={province}>{province}</option>)}</select>
          <label className="sr-only" htmlFor="university-city">Ville</label>
          <select id="university-city" value={universityCity} onChange={(event) => setUniversityCity(event.target.value)} disabled={universityCities.length === 0}><option value="">Toutes les villes</option>{universityCities.map((city) => <option key={city} value={city}>{city}</option>)}</select>
        </div>
        <button type="button" className="advanced-filter" disabled={!universityQuery && !universityProvince && !universityCity} onClick={() => { setUniversityQuery(''); setUniversityProvince(''); setUniversityCity('') }}><X size={15} aria-hidden="true" /> Réinitialiser</button>
      </div>
      <div className="demo-data-heading"><span>ÉTABLISSEMENTS EXEMPLES</span><span className="demo-label">DONNÉES FICTIVES</span></div>
      {universityGroups.map(([location, institutions]) => <section className="university-location-group" key={location}><div className="university-group-heading"><MapPin size={15} aria-hidden="true" /><h3>{location}</h3><span>{institutions.length} établissement{institutions.length > 1 ? 's' : ''}</span></div><div className="university-grid">{institutions.map((item) => <article className="university-card" key={item.id}><div className={`org-avatar ${item.tone}`} aria-hidden="true">{item.initials}</div><div className="university-card-body"><span className="demo-label">EXEMPLE</span><h3>{item.name}</h3><div className="university-meta"><span><GraduationCap size={13} aria-hidden="true" /> {item.domain}</span></div><p>{item.description}</p></div></article>)}</div></section>)}
      {visibleUniversities.length === 0 && <EmptyState title="Aucun établissement fictif trouvé" description="Essaie une autre ville ou un autre mot-clé." />}
      <div className="section-heading scholarship-heading"><div><div className="eyebrow muted">FORMATIONS ET OPPORTUNITÉS UNIVERSITAIRES</div><h2>Formations et programmes</h2><p>Filtrés avec la même recherche et la même localisation.</p></div><button type="button" className="text-link visible-link" onClick={() => goTo('Bourses')}>Voir les bourses <ArrowRight size={16} aria-hidden="true" /></button></div>
      <OpportunityCards items={visibleStudyListings} {...cardProps} emptyTitle="Aucune formation fictive trouvée" emptyDescription="Essaie une autre recherche ou une autre province." />
      <DemoNotice text="Tous les établissements affichés ici sont inventés. Ils servent uniquement à tester l’interface : aucun partenariat ni accréditation n’est affirmé." />
    </PageIntro>
  )

  const renderPage = () => {
    if (selectedOpportunity) return <OpportunityDetail item={selectedOpportunity} saved={saved} onToggleSaved={toggleSaved} onBack={closeOpportunity} onBrowse={goTo} />
    if (missingOpportunity) return <section className="opportunity-detail"><EmptyState title="Cette fiche n’existe pas ou n’est plus disponible" description="Le lien est peut-être incorrect ou l’annonce a été retirée." action={<button type="button" className="search-submit" onClick={() => goTo('Découvrir')}>Voir les annonces <ArrowRight size={16} aria-hidden="true" /></button>} /></section>
    if (activeNav === 'Accueil') return <HomePage items={opportunities} saved={saved} goTo={goTo} onSearch={searchFromHome} onOpen={openOpportunity} onToggleSaved={toggleSaved} onPublish={openPublish} />
    if (activeNav === 'Découvrir') return renderDiscover()
    if (activeNav === 'Universités et formations') return renderUniversities()
    if (PAGE_INTROS[activeNav]) return renderCategoryPage(activeNav)
    if (activeNav === 'Messages') return (
      <PageIntro eyebrow="ÉCHANGE EN TOUTE SIMPLICITÉ" title="Messagerie" description="Discute avec les personnes et les organisations depuis NEXORA, sans afficher ton numéro de téléphone." icon={<MessageCircle size={22} />}>
        <div className="messaging-layout">
          <div className="conversation-list" role="list" aria-label="Conversations">{conversations.map((item) => <button type="button" role="listitem" key={item.id} className={`conversation-item ${currentConversation.id === item.id ? 'chosen' : ''}`} aria-current={currentConversation.id === item.id ? 'true' : undefined} onClick={() => { setSelectedMessage(item.id); setPhoneWarning('') }}><div className={`org-avatar ${item.tone}`} aria-hidden="true">{item.initials}</div><div><strong>{item.name}</strong><p>{(sentMessages[item.id] ?? []).slice(-1)[0] ?? item.preview}</p></div><small>{item.time}</small></button>)}</div>
          <div className="chat-panel"><div className="chat-header"><div className={`org-avatar ${currentConversation.tone}`} aria-hidden="true">{currentConversation.initials}</div><div><strong>{currentConversation.name}</strong><span>Conversation de démonstration · numéros de téléphone masqués</span></div></div><div className="chat-content" role="log" aria-live="polite" aria-relevant="additions">{currentConversation.messages.map((message, index) => <div className="chat-bubble received" key={`r${index}`}>{maskPhoneNumbers(message).text}</div>)}{(sentMessages[currentConversation.id] ?? []).map((message, index) => <div className="chat-bubble sent" key={`s${index}`}>{message}</div>)}<span className="chat-disclaimer">Aperçu local : les messages ne sont pas envoyés ni enregistrés sur un serveur.</span></div>{phoneWarning && <p className="phone-warning" role="status"><ShieldCheck size={14} aria-hidden="true" /> {phoneWarning}</p>}<form className="chat-compose" onSubmit={(e) => { e.preventDefault(); sendMessage() }}><input value={messageText} maxLength={MAX_DEMO_MESSAGE_LENGTH} onChange={(e) => setMessageText(e.target.value)} placeholder="Écris un message de démonstration…" aria-label="Écrire un message de démonstration (1000 caractères maximum)" /><button type="submit" aria-label="Ajouter le message à l’aperçu" disabled={!messageText.trim()}><Send size={17} aria-hidden="true" /></button></form></div>
        </div>
        <DemoNotice text="La messagerie est uniquement une maquette interactive. Elle devra être reliée à un système sécurisé avant tout échange réel." />
      </PageIntro>
    )
    if (activeNav === 'Favoris') return <PageIntro eyebrow="TES ANNONCES ENREGISTRÉES" title="Mes favoris" description={`${saved.length} annonce${saved.length > 1 ? 's' : ''} enregistrée${saved.length > 1 ? 's' : ''} dans cet aperçu.`} icon={<Bookmark size={22} />}><OpportunityCards items={opportunities.filter((item) => saved.includes(item.id))} {...cardProps} emptyTitle="Tu n’as pas encore de favoris" emptyDescription="Parcours les annonces et utilise le symbole marque-page pour enregistrer celles que tu souhaites retrouver ici." emptyAction={<button type="button" className="search-submit" onClick={() => goTo('Découvrir')}>Découvrir les annonces <ArrowRight size={16} aria-hidden="true" /></button>} /><DemoNotice text="Aperçu de démonstration : tes favoris sont conservés temporairement dans cette page et disparaîtront au rechargement. Aucun compte ni stockage permanent n’est actif." /></PageIntro>
    if (activeNav === 'Mon profil') return (
      <PageIntro eyebrow="TON ESPACE PERSONNEL" title="Mon profil" description="Un profil simple pour présenter ton parcours et recevoir des opportunités pertinentes." icon={<UserRound size={22} />}>
        {profile && !profileEditing ? (
          <div className="profile-panel"><div className="profile-cover"><div className="profile-avatar-large" aria-hidden="true">{profile.displayName.charAt(0).toLocaleUpperCase('fr')}</div></div><div className="profile-details"><div><h3>{profile.displayName}</h3><p>Ton profil simple, visible uniquement dans cet aperçu.</p></div><div className="profile-fields"><div><span>Ville et province</span><strong>{profile.city}, {profile.province}</strong></div><div><span>Université ou établissement</span><strong>{profile.institution || 'Non renseigné'}</strong></div><div><span>Domaine ou filière</span><strong>{profile.study}</strong></div><div><span>Ce que tu recherches</span><strong>{profile.goal}</strong></div></div><p className="profile-simple-note">Aucun CV, aucun document et aucun numéro de téléphone ne sont demandés ni affichés.</p><button type="button" className="search-submit" onClick={() => { setProfileErrors({}); setProfileEditing(true) }}><PenLine size={16} aria-hidden="true" /> Modifier mon profil</button></div></div>
        ) : (
          <div className="profile-panel"><div className="profile-cover"><div className="profile-avatar-large" aria-hidden="true">{profile ? profile.displayName.charAt(0).toLocaleUpperCase('fr') : '?'}</div></div><div className="profile-details"><div><h3>{profile ? 'Modifier mon profil' : 'Créer mon profil simple'}</h3><p>Cinq informations suffisent. Aucun CV ni document à téléverser.</p></div>
            <form className="publish-form profile-form" noValidate onSubmit={(e) => { e.preventDefault(); saveProfile(e.currentTarget) }}>
              <label htmlFor="profile-name">Nom affiché<input id="profile-name" name="displayName" defaultValue={profile?.displayName} maxLength={40} autoComplete="nickname" aria-invalid={Boolean(profileErrors.displayName)} aria-describedby={profileErrors.displayName ? 'profile-name-error' : undefined} placeholder="Ex. Amina K." /></label>{profileErrors.displayName && <span id="profile-name-error" className="field-error">{profileErrors.displayName}</span>}
              <label htmlFor="profile-province">Province<select id="profile-province" name="province" defaultValue={profile?.province ?? ''} aria-invalid={Boolean(profileErrors.province)} aria-describedby={profileErrors.province ? 'profile-province-error' : undefined}><option value="">Choisir une province</option>{provinces.map((province) => <option key={province} value={province}>{province}</option>)}</select></label>{profileErrors.province && <span id="profile-province-error" className="field-error">{profileErrors.province}</span>}
              <label htmlFor="profile-city">Ville<input id="profile-city" name="city" defaultValue={profile?.city} maxLength={60} aria-invalid={Boolean(profileErrors.city)} aria-describedby={profileErrors.city ? 'profile-city-error' : undefined} placeholder="Ex. Goma" /></label>{profileErrors.city && <span id="profile-city-error" className="field-error">{profileErrors.city}</span>}
              <label htmlFor="profile-institution">Université ou établissement (facultatif)<input id="profile-institution" name="institution" defaultValue={profile?.institution} maxLength={80} aria-invalid={Boolean(profileErrors.institution)} aria-describedby={profileErrors.institution ? 'profile-institution-error' : undefined} placeholder="Ex. Université Démo de Kinshasa" /></label>{profileErrors.institution && <span id="profile-institution-error" className="field-error">{profileErrors.institution}</span>}
              <label htmlFor="profile-study">Domaine ou filière<input id="profile-study" name="study" defaultValue={profile?.study} maxLength={60} aria-invalid={Boolean(profileErrors.study)} aria-describedby={profileErrors.study ? 'profile-study-error' : undefined} placeholder="Ex. Informatique" /></label>{profileErrors.study && <span id="profile-study-error" className="field-error">{profileErrors.study}</span>}
              <label htmlFor="profile-goal">Ce que tu recherches<select id="profile-goal" name="goal" defaultValue={profile?.goal ?? ''} aria-invalid={Boolean(profileErrors.goal)} aria-describedby={profileErrors.goal ? 'profile-goal-error' : undefined}><option value="">Choisir</option>{PROFILE_GOALS.map((goal) => <option key={goal} value={goal}>{goal}</option>)}</select></label>{profileErrors.goal && <span id="profile-goal-error" className="field-error">{profileErrors.goal}</span>}
              <p className="publish-form-hint">N’indique pas de numéro de téléphone : il serait refusé. <button type="button" className="inline-link" onClick={() => openAccount('register')}>Créer mon compte (démo)</button></p>
              <div className="profile-form-actions"><button className="search-submit modal-ok" type="submit">{profile ? 'Enregistrer dans l’aperçu' : 'Créer mon profil'} <ArrowRight size={16} aria-hidden="true" /></button>{profile && <button type="button" className="advanced-filter" onClick={() => { setProfileErrors({}); setProfileEditing(false) }}>Annuler</button>}</div>
            </form>
          </div></div>
        )}
        <DemoNotice text="Profil de démonstration : il reste dans cette page et disparaît au rechargement. Aucune donnée n’est envoyée à un serveur." />
      </PageIntro>
    )
    if (activeNav === 'Contact') return <ContactPage goTo={goTo} />
    if (activeNav === 'Conditions d’utilisation') return <TermsPage goTo={goTo} />
    if (activeNav === 'Politique de confidentialité') return <PrivacyPage goTo={goTo} />
    return <HelpPage goTo={goTo} />
  }

  const pageLabel = selectedOpportunity || missingOpportunity ? 'Fiche détaillée' : activeNav
  const navButton = ({ label, icon: Icon }: NavItem) => <button type="button" key={label} aria-current={activeNav === label && !selectedOpportunity ? 'page' : undefined} className={`nav-link ${activeNav === label ? 'active' : ''}`} onClick={() => goTo(label)}><Icon size={18} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span>{label === 'Favoris' && saved.length > 0 && <span className="nav-count">{saved.length}</span>}</button>

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenu" onClick={(event) => { event.preventDefault(); document.getElementById('contenu')?.focus() }}>Aller au contenu</a>
      <aside id="main-navigation" className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`} aria-label="Menu">
        <div className="sidebar-top"><button type="button" className="brand brand-button" onClick={() => goTo('Accueil')} aria-label="NEXORA, retour à l’accueil"><span className="brand-mark" aria-hidden="true">N</span><span>NEXORA<span className="brand-dot">.</span></span></button>{mobileMenu && <button type="button" className="icon-btn sidebar-close" aria-label="Fermer le menu" onClick={() => setMobileMenu(false)}><X size={20} /></button>}</div>
        <button type="button" className="search-submit sidebar-publish" onClick={openPublish}><Plus size={16} aria-hidden="true" /> Publier une annonce</button>
        <nav className="side-nav-groups" aria-label="Navigation principale">
          {NAV_GROUPS.map((group) => <div className="side-group" key={group.title}><div className="side-label">{group.title}</div><div className="side-nav">{group.items.map(navButton)}</div></div>)}
        </nav>
        <div className="sidebar-bottom"><button type="button" className="profile-mini profile-mini-button" onClick={() => openAccount('login')}><div className="avatar" aria-hidden="true">{profile ? profile.displayName.charAt(0).toLocaleUpperCase('fr') : '?'}</div><div><strong>{profile ? profile.displayName : 'Mon espace'}</strong><span>Compte non connecté (démo)</span></div><ChevronDown size={16} aria-hidden="true" /></button></div>
      </aside>
      {mobileMenu && <button type="button" className="mobile-backdrop" aria-label="Fermer le menu" onClick={() => setMobileMenu(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button type="button" className="mobile-menu-btn icon-btn" aria-label={mobileMenu ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={mobileMenu} aria-controls="main-navigation" onClick={() => setMobileMenu((open) => !open)}><Menu size={21} aria-hidden="true" /></button>
          <div className="breadcrumb"><span className="breadcrumb-root">NEXORA</span> <span aria-hidden="true">/</span> <strong>{pageLabel}</strong></div>
          <div className="top-actions">
            <div className="notifications-wrapper"><button type="button" className="icon-btn notification-btn" aria-label={unreadCount > 0 ? `Notifications : ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : 'Notifications'} aria-expanded={notificationsOpen} aria-controls="notifications-panel" onClick={() => setNotificationsOpen((open) => !open)}><Bell size={19} aria-hidden="true" />{unreadCount > 0 && <span className="notification-count" aria-hidden="true">{unreadCount}</span>}</button>{notificationsOpen && <div id="notifications-panel" className="notifications-panel" role="region" aria-label="Notifications"><div className="notifications-head"><strong>Notifications</strong><button type="button" onClick={() => setNotifications(markAllNotificationsRead)} disabled={unreadCount === 0}><CheckCheck size={14} aria-hidden="true" /> Tout marquer comme lu</button></div>{notifications.length === 0 ? <p className="notifications-empty">Aucune notification pour le moment.</p> : <ul>{notifications.map((item) => <li key={item.id}><button type="button" className={item.read ? 'is-read' : ''} onClick={() => openNotification(item)}>{!item.read && <span className="unread-dot" aria-label="Non lue" />}<span>{item.text}</span></button></li>)}</ul>}<p className="notifications-note">Notifications locales de démonstration, sans envoi par SMS ni e-mail.</p></div>}</div>
            <button type="button" className="icon-btn help-top-btn" aria-label="Ouvrir l’aide et la FAQ" onClick={() => goTo('Aide et FAQ')}><CircleHelp size={19} aria-hidden="true" /></button>
            <button type="button" className="account-button" onClick={() => openAccount('login')} aria-label="Connexion"><LogIn size={15} aria-hidden="true" /><span>Connexion</span></button>
          </div>
        </header>
        <div className="page-content" id="contenu" tabIndex={-1}>
          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{savedFeedback}</p>
          {toast && <div className="toast" aria-hidden="true">{toast}</div>}
          <ErrorBoundary key={`${activeNav}-${selectedOpportunityId ?? ''}`}>{renderPage()}</ErrorBoundary>
          <footer className="footer">
            <span>© 2026 NEXORA · aperçu de démonstration</span>
            <nav className="footer-links" aria-label="Liens utiles">{['Aide et FAQ', 'Contact', 'Conditions d’utilisation', 'Politique de confidentialité'].map((page) => <button type="button" key={page} onClick={() => goTo(page)}>{page}</button>)}</nav>
          </footer>
        </div>
      </main>
      <nav className="bottom-nav" aria-label="Navigation rapide">
        {[{ label: 'Accueil', icon: House }, { label: 'Découvrir', icon: Compass }].map(({ label, icon: Icon }) => <button type="button" key={label} className={activeNav === label && !selectedOpportunity ? 'active' : ''} aria-current={activeNav === label && !selectedOpportunity ? 'page' : undefined} onClick={() => goTo(label)}><Icon size={20} aria-hidden="true" /><span>{label}</span></button>)}
        <button type="button" className="bottom-publish" onClick={openPublish}><Plus size={22} aria-hidden="true" /><span>Publier</span></button>
        {[{ label: 'Messages', icon: MessageCircle }, { label: 'Mon profil', icon: UserRound }].map(({ label, icon: Icon }) => <button type="button" key={label} className={activeNav === label && !selectedOpportunity ? 'active' : ''} aria-current={activeNav === label && !selectedOpportunity ? 'page' : undefined} onClick={() => goTo(label)}><Icon size={20} aria-hidden="true" /><span>{label === 'Mon profil' ? 'Profil' : label}</span></button>)}
      </nav>
      {showPublish && <div className="modal-backdrop" onClick={() => setShowPublish(false)}><div className="publish-modal publish-form-modal" role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="publish-modal-title" onClick={(e) => e.stopPropagation()}><button type="button" className="modal-close" onClick={() => setShowPublish(false)} aria-label="Fermer"><X size={20} /></button><div className="modal-symbol" aria-hidden="true"><Plus size={23} /></div><h2 id="publish-modal-title">Préparer une annonce</h2><p>Teste les champs et leur validation. Cette maquette ne publie rien : aucune donnée n’est envoyée ni enregistrée.</p><form className="publish-form" onSubmit={(e) => { e.preventDefault(); setPublishFeedback('Vérification réussie : ton brouillon est complet dans ce formulaire. Il n’a pas été publié ni enregistré.') }}><label htmlFor="publish-direction">Que veux-tu faire ?<select id="publish-direction" name="direction" required value={publishDirection} onChange={(event) => setPublishDirection(event.target.value)}><option value="propose">Je propose une opportunité</option><option value="search">Je recherche une opportunité ou un service</option></select></label><label htmlFor="publish-category">Catégorie<select id="publish-category" name="category" required value={publishCategory} onChange={(event) => { setPublishCategory(event.target.value); setPublishSubcategory('') }}>{OPPORTUNITY_CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label><label htmlFor="publish-subcategory">Précision<select id="publish-subcategory" name="subcategory" required value={publishSubcategory} onChange={(event) => setPublishSubcategory(event.target.value)}><option value="">Choisir une précision</option>{OPPORTUNITY_CATEGORIES.find((item) => item.id === publishCategory)?.subcategories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label htmlFor="publish-title">Titre<input id="publish-title" name="title" required minLength={5} maxLength={90} placeholder="Ex. Recherche d’un vendeur à temps partiel" /></label><label htmlFor="publish-organization">Organisation ou nom public<input id="publish-organization" name="organization" required minLength={2} maxLength={80} placeholder="Nom de l’organisation ou du publieur" /></label><label htmlFor="publish-location">Ville et province<input id="publish-location" name="location" required minLength={2} maxLength={100} placeholder="Ex. Goma, Nord-Kivu" /></label><label htmlFor="publish-description">Description<textarea id="publish-description" name="description" required minLength={30} maxLength={1200} rows={4} placeholder="Décris les missions, le besoin, les critères et les informations utiles (30 caractères minimum)." /></label><p className="publish-form-hint">Ne saisis pas de numéro privé, de pièce d’identité ou de donnée personnelle dans cette démonstration.</p><button className="search-submit modal-ok" type="submit">Vérifier le brouillon (démo) <ArrowRight size={16} aria-hidden="true" /></button>{publishFeedback && <p className="form-feedback" role="status">{publishFeedback}</p>}</form><p className="form-disclaimer">La publication réelle nécessitera un compte, une vérification de l’organisateur et une modération avant diffusion.</p></div></div>}
      {showAccount && <div className="modal-backdrop" onClick={() => setShowAccount(false)}><div className="publish-modal account-modal" role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="account-modal-title" onClick={(e) => e.stopPropagation()}><button type="button" className="modal-close" onClick={() => setShowAccount(false)} aria-label="Fermer"><X size={20} /></button><div className="modal-symbol" aria-hidden="true"><LockKeyhole size={22} /></div><h2 id="account-modal-title">{accountMode === 'login' ? 'Content de te revoir' : 'Rejoins NEXORA'}</h2><p>{accountMode === 'login' ? 'Connecte-toi pour retrouver ton espace.' : 'Crée ton accès avec seulement ton e-mail et un mot de passe. Tu pourras compléter ton profil plus tard, si tu le souhaites.'}</p><form className="account-form" aria-describedby="account-form-disclaimer" onSubmit={(e) => { e.preventDefault(); setAccountFeedback('Démonstration uniquement : aucune connexion ni inscription n’a été effectuée.') }}><label>Adresse e-mail<input type="email" name="email" autoComplete="email" required placeholder="exemple@email.com" /></label><label>Mot de passe<input type="password" name="password" autoComplete={accountMode === 'login' ? 'current-password' : 'new-password'} required minLength={8} placeholder="Au moins 8 caractères" /></label>{accountMode === 'register' && <p className="form-hint">C’est tout pour commencer. La ville, la province, la filière et ton objectif pourront être ajoutés après la création du compte. Aucun CV ni document n’est demandé.</p>}<button className="search-submit modal-ok" type="submit">Tester le formulaire (démo) <ArrowRight size={16} aria-hidden="true" /></button>{accountFeedback && <p className="form-feedback" role="status">{accountFeedback}</p>}</form><div className="account-switch">{accountMode === 'login' ? 'Pas encore de compte ?' : 'Tu as déjà un compte ?'} <button type="button" onClick={() => { setAccountMode(accountMode === 'login' ? 'register' : 'login'); setAccountFeedback('') }}>{accountMode === 'login' ? 'Créer un compte' : 'Se connecter'}</button></div><p id="account-form-disclaimer" className="form-disclaimer">Formulaire de démonstration uniquement : aucune connexion ni inscription réelle n’est effectuée.</p></div></div>}
    </div>
  )
}

export default App
