import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { filterStudentProfiles } from './studentDirectory.js'
import { filterOpportunityListings } from './opportunityDirectory.js'
import { isPubliclyVerifiedOpportunity } from './opportunityTrust.js'
import { OPPORTUNITY_CATEGORIES } from './opportunityTaxonomy.js'
import { filterUniversityDirectory } from './universityDirectory.js'
import { reportConversation, seedConversations, setBlocked, type ChatConversation } from './messaging.js'
import { MessagingPage } from './pages/MessagingPage'
import { AccountDialog } from './components/AccountDialog'
import { favoriteIds, isFavorite, readFavorites, toggleFavorite, writeFavorites, type FavoriteRecord } from './favorites.js'
import { recordActivity, type ActivityEntry } from './activity.js'
import { DashboardPage, NotificationsPage, formatTime } from './pages/PersonalPages'
import { opportunityHash } from './opportunityNavigation.js'
import { DEFAULT_PAGE, canonicalPage, organizationHash, pageHash, resolveHash } from './pageRoutes.js'
import { AdminPage } from './pages/AdminPage'
import { OrganizationsPage, type MyOrganization } from './pages/OrganizationsPage'
import { demoModerationHistory, demoOrganizations } from './data/demoAdmin'
import { ACCOUNT_KINDS } from './organizations.js'
import { getSupabaseClient } from './lib/supabase.js'
import { createListing, deleteListing, loadMyListings, loadPublicListings, submitListing, updateListing, withdrawListing } from './listingsRepository.js'
import { adaptBackendOpportunities } from './opportunityAdapter.js'
import { loadMyProfile, saveMyProfile, loadPublicProfiles } from './profileRepository.js'
import { loadUniversities } from './universitiesRepository.js'
import { clearFavoriteListings, loadFavoriteListingIds, saveFavoriteListing } from './favoritesRepository.js'
import { loadRealConversations, openRealConversation, sendRealMessage } from './messagingRepository.js'
import type { ModerationHistoryEntry } from './moderation.js'
import { typesForPage } from './publicationTypes.js'
import { PROFILE_GOALS, PROFILE_SITUATIONS, PROFILE_VISIBILITY, publicProfileView, validateSimpleProfile, type SimpleProfile } from './simpleProfile.js'
import { addNotification, countUnread, markAllNotificationsRead, removeNotification, setNotificationRead, type AppNotification, type NotificationType } from './notifications.js'
import { opportunities, demoMessages, provinces, type DemoStudent, type DemoUniversity } from './data/demoContent'
import { DemoNotice, EmptyState, ErrorBoundary, NotFoundState, PageIntro } from './components/ui'
import { OpportunityCards, OpportunityDetail } from './components/OpportunityCards'
import { ScholarshipSources } from './components/ScholarshipSources'
import { EMPTY_FILTERS, ListingBrowser, type ListingFilters } from './components/ListingBrowser'
import { CATEGORY_PAGES, HomePage } from './pages/HomePage'
import { ContactPage, HelpPage, PrivacyPage, TermsPage } from './pages/InfoPages'
import { MyPublicationsPage } from './pages/MyPublicationsPage'
import { PublishDialog } from './components/PublishDialog'
import { changeLocalPublicationStatus, createLocalPublication, deleteLocalPublication, updateLocalPublication, type LocalPublication } from './localPublications.js'
import { validatePublication, type PublicationValue } from './publicationForm.js'
import { todayIso } from './publicationStatus.js'
import {
  ArrowRight, Bookmark, Building2, CalendarDays, ChevronDown, CircleHelp, Compass, GraduationCap, Handshake, Home, House, MapPin, Menu, MessageCircle,
  LayoutDashboard, Search, X, Plus, UserRound, LogIn, School, Bell, CheckCheck, PenLine, BriefcaseBusiness, Store, Award, Mail, ShieldCheck,
} from 'lucide-react'

const demoVerifiedOpportunities = opportunities.filter((item) => isPubliclyVerifiedOpportunity(item))
const hashDisplayId = (value: string) => { let hash = 0; for (const char of String(value)) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0; return Math.abs(hash) || 1 }
const organizationIds = demoOrganizations.map((item) => item.id)

type NavItem = { label: string; icon: typeof Compass }
const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  { title: 'ESPACE PRINCIPAL', items: [{ label: 'Accueil', icon: House }, { label: 'Découvrir', icon: Compass }, { label: 'Organisations', icon: Building2 }] },
  { title: 'RUBRIQUES', items: [
    { label: 'Emplois et stages', icon: BriefcaseBusiness }, { label: 'Universités et formations', icon: GraduationCap }, { label: 'Bourses', icon: Award },
    { label: 'Services et ventes', icon: Store }, { label: 'Locations', icon: Home }, { label: 'Partenariats et projets', icon: Handshake }, { label: 'Événements', icon: CalendarDays },
  ] },
  { title: 'MON ESPACE', items: [{ label: 'Tableau de bord', icon: LayoutDashboard }, { label: 'Messages', icon: MessageCircle }, { label: 'Mes annonces', icon: PenLine }, { label: 'Favoris', icon: Bookmark }, { label: 'Mon profil', icon: UserRound }] },
  { title: 'AIDE', items: [{ label: 'Aide et FAQ', icon: CircleHelp }, { label: 'Contact', icon: Mail }] },
  { title: 'GESTION (APERÇU)', items: [{ label: 'Administration', icon: ShieldCheck }] },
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
  const [missingPage, setMissingPage] = useState(false)
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<number | null>(null)
  const [missingOrganization, setMissingOrganization] = useState(false)
  const [myOrganization, setMyOrganization] = useState<MyOrganization | null>(null)
  const [organizationFormOpen, setOrganizationFormOpen] = useState(false)
  const [moderationHistory, setModerationHistory] = useState<ModerationHistoryEntry[]>(demoModerationHistory)
  const [toast, setToast] = useState('')
  const [notifications, setNotifications] = useState<AppNotification[]>(() => addNotification(addNotification([], { text: 'Bienvenue sur NEXORA ! Tes notifications de démonstration apparaîtront ici.', page: 'Tableau de bord', type: 'systeme' }), { text: 'Rappel de sécurité : une vraie offre ne demande jamais de payer pour postuler. Ne partage pas ton numéro, échange par la messagerie NEXORA.', page: 'Aide et FAQ', type: 'alerte' }))
  const [activity, setActivity] = useState<ActivityEntry[]>([])
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profile, setProfile] = useState<SimpleProfile | null>(null)
  const [publicStudents, setPublicStudents] = useState<(DemoStudent & { backendId?: string })[]>([])
  const [databaseUniversities, setDatabaseUniversities] = useState<(DemoUniversity & { backendId?: string; website?: string; verified?: boolean })[]>([])
  const [universitiesLoading, setUniversitiesLoading] = useState(true)
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileErrors, setProfileErrors] = useState<Partial<Record<keyof SimpleProfile, string>>>({})
  const [chats, setChats] = useState<ChatConversation[]>(() => seedConversations(demoMessages))
  const [chatBackendIds, setChatBackendIds] = useState<Record<number, string>>({})
  const [filtersByPage, setFiltersByPage] = useState<Record<string, ListingFilters>>({})
  const [favorites, setFavorites] = useState<FavoriteRecord[]>(() => {
    try { return readFavorites(window.localStorage) } catch { return [] }
  })
  useEffect(() => {
    try { writeFavorites(window.localStorage, favorites) } catch { /* Storage may be unavailable in private/restricted contexts. */ }
  }, [favorites])
  const saved = useMemo(() => favoriteIds(favorites), [favorites])
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<number | null>(null)
  const [savedFeedback, setSavedFeedback] = useState('')
  const [showPublish, setShowPublish] = useState(false)
  const [publications, setPublications] = useState<LocalPublication[]>([])
  const [backendListingIds, setBackendListingIds] = useState<Record<number, string>>({})
  const [databaseOpportunities, setDatabaseOpportunities] = useState<(typeof opportunities)[number][]>([])
  const availableOpportunities = useMemo(() => [...demoVerifiedOpportunities, ...databaseOpportunities], [databaseOpportunities])
  const [editingPublicationId, setEditingPublicationId] = useState<number | null>(null)
  const [showAccount, setShowAccount] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [accountMode, setAccountMode] = useState<'login' | 'register' | 'reset'>('login')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<number | null>(null)
  const [universityQuery, setUniversityQuery] = useState('')
  const [universityProvince, setUniversityProvince] = useState('')
  const [universityCity, setUniversityCity] = useState('')
  const [studentQuery, setStudentQuery] = useState('')
  const [studentProvince, setStudentProvince] = useState('')
  const [studentCity, setStudentCity] = useState('')
  const [studentInstitution, setStudentInstitution] = useState('')

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) return
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) setAuthEmail(data.session?.user.email ?? '')
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthEmail(session?.user.email ?? '')
    })
    return () => { mounted = false; listener.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    let active = true
    loadUniversities().then((rows) => { if (active) setDatabaseUniversities(rows as any) })
      .catch(() => { if (active) setToast('Impossible de charger les universités depuis la base NEXORA.') })
      .finally(() => { if (active) setUniversitiesLoading(false) })
    loadPublicProfiles().then((rows) => {
      if (active) setPublicStudents(rows.map((row: any) => ({ ...row, id: hashDisplayId(row.backendId) })) as any)
    }).catch(() => { if (active) setToast('Impossible de charger les profils publics.') })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    if (!authEmail) {
      setProfile(null)
      setChats(seedConversations(demoMessages))
      setChatBackendIds({})
      return () => { active = false }
    }
    Promise.all([loadMyProfile(), loadFavoriteListingIds(), loadRealConversations()])
      .then(([savedProfile, listingIds, conversations]) => {
        if (!active) return
        setProfile(savedProfile)
        const mapped = listingIds.map((backendId) => {
          const item: any = availableOpportunities.find((op: any) => op.backendId === backendId)
          return item ? { opportunityId: item.id, savedAt: new Date().toISOString() } : null
        }).filter((item): item is FavoriteRecord => Boolean(item))
        setFavorites(mapped)
        setChats(conversations as ChatConversation[])
        setChatBackendIds(Object.fromEntries((conversations as any[]).map((item) => [item.id, item.backendId])))
      })
      .catch((error) => { if (active) setToast(error instanceof Error ? error.message : 'Impossible de synchroniser ton espace.') })
    return () => { active = false }
  }, [authEmail, availableOpportunities])

  useEffect(() => {
    if (!authEmail) return
    const supabase = getSupabaseClient()
    if (!supabase) return
    let active = true
    const refreshConversations = async () => {
      try {
        const conversations = await loadRealConversations()
        if (!active) return
        setChats(conversations as ChatConversation[])
        setChatBackendIds(Object.fromEntries((conversations as any[]).map((item) => [item.id, item.backendId])))
      } catch (error) {
        if (active) setToast(error instanceof Error ? error.message : 'Impossible d’actualiser les messages.')
      }
    }
    const channel = supabase
      .channel('nexora-messages-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, refreshConversations)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversations' }, refreshConversations)
      .subscribe((status) => {
        if (!active) return
        if (status === 'SUBSCRIBED') {
          // Re-sync after joining to avoid missing messages sent between the initial load and subscription.
          void refreshConversations()
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setToast('La messagerie en direct est momentanément indisponible. Actualise la page pour réessayer.')
        }
      })
    return () => {
      active = false
      void supabase.removeChannel(channel)
    }
  }, [authEmail])

  useEffect(() => {
    let active = true
    loadPublicListings()
      .then((rows) => {
        if (!active) return
        const mapped = adaptBackendOpportunities(rows).filter((item) => isPubliclyVerifiedOpportunity(item, { backendConnected: true }))
        setDatabaseOpportunities(mapped as (typeof opportunities)[number][])
      })
      .catch(() => { if (active) setToast('Impossible de charger les annonces depuis NEXORA. Réessaie plus tard.') })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    if (!authEmail) {
      setPublications([])
      setBackendListingIds({})
      return () => { active = false }
    }
    loadMyListings()
      .then((rows) => {
        if (!active) return
        setPublications(rows as unknown as LocalPublication[])
        setBackendListingIds(Object.fromEntries(rows.map((row: LocalPublication & { backendId: string }) => [row.id, row.backendId])))
      })
      .catch(() => { if (active) setToast('Impossible de charger tes annonces enregistrées.') })
    return () => { active = false }
  }, [authEmail])

  useEffect(() => {
    const syncFromUrl = () => {
      const target = resolveHash(window.location.hash, availableOpportunities.map((item) => item.id), organizationIds)
      if (target.kind === 'opportunity') {
        setSelectedOpportunityId(target.id)
        setMissingOpportunity(target.id === null)
        setMissingPage(false)
        return
      }
      setSelectedOpportunityId(null)
      setMissingOpportunity(false)
      setSelectedOrganizationId(target.kind === 'organization' ? target.id : null)
      setMissingOrganization(target.kind === 'organization' && target.id === null)
      setMissingPage(target.kind === 'unknown')
      if (target.kind === 'organization') { setActiveNav('Organisations'); return }
      setActiveNav(target.kind === 'page' ? target.page : DEFAULT_PAGE)
    }
    syncFromUrl()
    window.addEventListener('popstate', syncFromUrl)
    window.addEventListener('hashchange', syncFromUrl)
    return () => {
      window.removeEventListener('popstate', syncFromUrl)
      window.removeEventListener('hashchange', syncFromUrl)
    }
  }, [availableOpportunities])

  useEffect(() => {
    const title = selectedOpportunityId ? availableOpportunities.find((item) => item.id === selectedOpportunityId)?.title : missingOpportunity || missingOrganization ? 'Fiche introuvable' : missingPage ? 'Page introuvable' : selectedOrganizationId ? demoOrganizations.find((item) => item.id === selectedOrganizationId)?.name : activeNav
    document.title = `${title ?? 'NEXORA'} — NEXORA`
  }, [activeNav, selectedOpportunityId, missingOpportunity, missingPage, selectedOrganizationId, missingOrganization, availableOpportunities])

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

  const visibleUniversities = useMemo(() => filterUniversityDirectory(databaseUniversities, { query: universityQuery, province: universityProvince, city: universityCity }), [databaseUniversities, universityQuery, universityProvince, universityCity])
  const visibleStudyListings = useMemo(() => filterOpportunityListings(availableOpportunities, { kinds: typesForPage('Universités et formations'), query: universityQuery, province: universityProvince, city: universityCity }), [universityQuery, universityProvince, universityCity])
  const unreadCount = countUnread(notifications)
  const universityCities = [...new Set(databaseUniversities.filter((item) => !universityProvince || item.province === universityProvince).map((item) => item.city))].sort()
  const studentCities = [...new Set(publicStudents.filter((item) => !studentProvince || item.province === studentProvince).map((item) => item.city))].sort()
  const studentInstitutions = [...new Set(publicStudents.map((item) => item.institution).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'))
  const visibleStudents = useMemo(() => filterStudentProfiles(publicStudents, { query: studentQuery, province: studentProvince, city: studentCity, institution: studentInstitution }), [publicStudents, studentQuery, studentProvince, studentCity, studentInstitution])
  const universityGroups = useMemo(() => {
    const grouped = new Map<string, (DemoUniversity & { backendId?: string; website?: string; verified?: boolean })[]>()
    visibleUniversities.forEach((item) => { const key = `${item.province} · ${item.city}`; grouped.set(key, [...(grouped.get(key) ?? []), item]) })
    return Array.from(grouped.entries()).sort(([a], [b]) => a.localeCompare(b, 'fr'))
  }, [visibleUniversities])

  const notify = (text: string, page: string | null = null, type: NotificationType = 'systeme') => setNotifications((current) => addNotification(current, { text, page, type }))
  const logActivity = (text: string, page: string | null = null) => setActivity((current) => recordActivity(current, text, page))
  const toggleSaved = async (id: number) => {
    const opportunity: any = availableOpportunities.find((item) => item.id === id)
    const backendId = opportunity?.backendId
    if (!authEmail || !backendId) { setToast('Connecte-toi pour enregistrer un favori réel. Les annonces de démonstration ne sont pas synchronisées.'); return }
    const alreadySaved = isFavorite(favorites, id)
    try {
      await saveFavoriteListing(backendId, !alreadySaved)
      setFavorites((current) => toggleFavorite(current, id))
      const feedback = alreadySaved ? `« ${opportunity?.title ?? 'Cette annonce'} » a été retirée de tes favoris.` : `« ${opportunity?.title ?? 'Cette annonce'} » a été ajoutée à tes favoris.`
      setSavedFeedback(feedback); setToast(feedback)
      logActivity(alreadySaved ? `Favori retiré : ${opportunity?.title ?? 'une annonce'}` : `Favori ajouté : ${opportunity?.title ?? 'une annonce'}`, 'Favoris')
    } catch (error) { setToast(error instanceof Error ? error.message : 'Impossible de synchroniser ce favori.') }
  }
  const baseUrl = () => `${window.location.pathname}${window.location.search}`
  const openOpportunity = (id: number) => {
    window.history.pushState({ nexoraDetail: true }, '', `${baseUrl()}${opportunityHash(id)}`)
    setSelectedOpportunityId(id)
    setMissingOpportunity(false)
    setMissingPage(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const closeOpportunity = () => {
    if (window.history.state?.nexoraDetail) { window.history.back(); return }
    window.history.replaceState({}, '', `${baseUrl()}${pageHash(activeNav)}`)
    setSelectedOpportunityId(null)
    setMissingOpportunity(false)
    setMissingPage(false)
  }
  const goTo = (rawPage: string) => {
    const page = canonicalPage(rawPage)
    const targetHash = pageHash(page)
    if (window.location.hash !== targetHash) window.history.pushState({}, '', `${baseUrl()}${targetHash}`)
    setSelectedOpportunityId(null)
    setMissingOpportunity(false)
    setMissingPage(false)
    setSelectedOrganizationId(null)
    setMissingOrganization(false)
    setActiveNav(page)
    setMobileMenu(false)
    setNotificationsOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const openOrganization = (id: number | null) => {
    if (id === null) { goTo('Organisations'); return }
    window.history.pushState({}, '', `${baseUrl()}${organizationHash(id)}`)
    setSelectedOpportunityId(null)
    setMissingOpportunity(false)
    setMissingPage(false)
    setMissingOrganization(false)
    setSelectedOrganizationId(id)
    setActiveNav('Organisations')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const organizationFor = (name: string) => demoOrganizations.find((item) => item.name === name) ?? null
  const startOrganizationProfile = () => { setOrganizationFormOpen(true); goTo('Organisations') }
  const filtersFor = (page: string) => filtersByPage[page] ?? EMPTY_FILTERS
  const setFiltersFor = (page: string) => (next: ListingFilters) => setFiltersByPage((current) => ({ ...current, [page]: next }))
  const searchFromHome = (query: string, province: string) => {
    setFiltersByPage((current) => ({ ...current, Découvrir: { ...EMPTY_FILTERS, query, province } }))
    goTo('Découvrir')
  }
  const startConversation = async (student: DemoStudent & { backendId?: string }) => {
    if (!authEmail || !student.backendId) { setToast('Connecte-toi pour écrire à un profil public réel.'); return }
    try {
      const backendId = await openRealConversation(student.backendId)
      const rows = await loadRealConversations()
      const conversation: any = rows.find((item: any) => item.backendId === backendId)
      if (conversation) {
        setChats(rows as ChatConversation[])
        setChatBackendIds((current) => ({ ...current, [conversation.id]: backendId }))
        setSelectedMessage(conversation.id)
      }
      goTo('Messages')
    } catch (error) { setToast(error instanceof Error ? error.message : 'Impossible d’ouvrir cette conversation.') }
  }
  const contactAbout = async (item: (typeof opportunities)[number]) => {
    const real: any = item
    if (!authEmail || !real.backendId || !real.ownerId) { setToast('Connecte-toi et choisis une annonce réelle publiée pour contacter son auteur.'); return }
    try {
      const backendId = await openRealConversation(real.ownerId, real.backendId)
      const rows = await loadRealConversations()
      const conversation: any = rows.find((entry: any) => entry.backendId === backendId)
      if (conversation) {
        setChats(rows as ChatConversation[])
        setChatBackendIds((current) => ({ ...current, [conversation.id]: backendId }))
        setSelectedMessage(conversation.id)
      }
      goTo('Messages')
    } catch (error) { setToast(error instanceof Error ? error.message : 'Impossible de contacter cet annonceur.') }
  }
  const sendChatMessage = async (id: number, text: string) => {
    const backendId = chatBackendIds[id]
    if (!backendId) return { ok: false, error: 'Cette conversation de démonstration n’est pas connectée au serveur.' }
    try {
      const saved = await sendRealMessage(backendId, text)
      setChats((current) => current.map((item) => item.id === id ? { ...item, messages: [...item.messages, saved] } : item))
      const conv = chats.find((c) => c.id === id)
      logActivity(`Message envoyé dans « ${conv?.name ?? 'une conversation'} »`, 'Messages')
      return { ok: true, masked: saved.masked }
    } catch (error) { return { ok: false, error: error instanceof Error ? error.message : 'Message non envoyé.' } }
  }
  const blockChat = (id: number, blocked: boolean) => {
    const conv = chats.find((c) => c.id === id)
    setChats((current) => setBlocked(current, id, blocked))
    setToast(blocked ? `${conv?.name ?? 'Cette personne'} est bloquée dans cet aperçu.` : `${conv?.name ?? 'Cette personne'} est débloquée.`)
    logActivity(`${blocked ? 'Blocage' : 'Déblocage'} : ${conv?.name ?? ''}`, 'Messages')
  }
  const reportChat = (id: number, input: { reason: string; details: string; block: boolean }) => {
    const result = reportConversation(chats, id, input)
    if (result.ok) {
      setChats(result.list)
      setToast('Signalement enregistré dans cette session (démo) : aucune équipe de modération ne le reçoit encore.')
      notify('Alerte : ton signalement est noté dans cette session. En version réelle, l’équipe de modération l’examinera.', 'Messages', 'alerte')
      logActivity('Conversation signalée', 'Messages')
    }
    return result
  }
  const saveProfile = async (form: HTMLFormElement) => {
    const data = Object.fromEntries(new FormData(form).entries())
    const { profile: validProfile, errors } = validateSimpleProfile(data, provinces)
    setProfileErrors(errors)
    if (!validProfile) {
      const firstInvalid = Object.keys(errors)[0]
      if (firstInvalid) form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    if (!authEmail) { setToast('Connecte-toi pour enregistrer ton profil dans NEXORA.'); return }
    const isUpdate = profile !== null
    try {
      const savedProfile = await saveMyProfile(validProfile)
      setProfile(savedProfile)
      setProfileEditing(false)
      setToast(isUpdate ? 'Ton profil a été mis à jour dans la base NEXORA.' : 'Ton profil simple a été enregistré dans la base NEXORA.')
    } catch (error) { setToast(error instanceof Error ? error.message : 'Impossible d’enregistrer ton profil.'); return }
    notify(isUpdate ? 'Profil mis à jour dans ton compte NEXORA.' : 'Profil enregistré dans ton compte NEXORA.', 'Mon profil', 'systeme')
    logActivity(isUpdate ? 'Profil modifié' : 'Profil créé', 'Mon profil')
  }
  const openNotification = (item: AppNotification) => {
    setNotifications((current) => setNotificationRead(current, item.id, true))
    setNotificationsOpen(false)
    if (item.page) goTo(item.page)
  }
  const openAccount = (mode: 'login' | 'register') => { setAccountMode(mode); setShowAccount(true); setMobileMenu(false) }
  const openPublish = () => { setEditingPublicationId(null); setShowPublish(true); setMobileMenu(false) }
  const editingPublication = publications.find((item) => item.id === editingPublicationId) ?? null
  const savePublication = async (value: PublicationValue, submit: boolean) => {
    try {
      let saved: LocalPublication
      if (editingPublicationId !== null) {
        const backendId = backendListingIds[editingPublicationId]
        if (!backendId) throw new Error('Cette annonce ne possède pas d’identifiant serveur.')
        saved = await updateListing(backendId, value) as unknown as LocalPublication
        if (submit) saved = await submitListing(backendId) as unknown as LocalPublication
      } else {
        saved = await createListing(value, submit) as unknown as LocalPublication
      }
      setPublications((current) => [saved, ...current.filter((item) => item.id !== saved.id)])
      if ('backendId' in saved && typeof (saved as LocalPublication & { backendId?: string }).backendId === 'string') {
        setBackendListingIds((current) => ({ ...current, [saved.id]: (saved as LocalPublication & { backendId: string }).backendId }))
      }
      setShowPublish(false)
      setEditingPublicationId(null)
      setToast(submit ? 'Annonce enregistrée et envoyée à la modération. Elle n’est pas encore publique.' : 'Brouillon enregistré dans la base NEXORA.')
      notify(`Annonce « ${value.title} » : ${submit ? 'en attente de modération' : 'brouillon enregistré'}.`, 'Mes annonces', submit ? 'statut' : 'publication')
      logActivity(`${editingPublicationId !== null ? 'Annonce modifiée' : 'Annonce créée'}${submit ? ' et soumise' : ' (brouillon)'} : ${value.title}`, 'Mes annonces')
      goTo('Mes annonces')
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Impossible d’enregistrer cette annonce.')
    }
  }
  const submitPublication = async (id: number) => {
    const item = publications.find((entry) => entry.id === id)
    const backendId = backendListingIds[id]
    if (!item || !backendId) return
    if (!validatePublication(item.value, { mode: 'submit', today: todayIso() }).ok) {
      setEditingPublicationId(id); setShowPublish(true)
      setToast('Complète les champs obligatoires avant de soumettre ce brouillon.')
      return
    }
    try {
      const saved = await submitListing(backendId) as unknown as LocalPublication
      setPublications((current) => current.map((entry) => entry.id === id ? saved : entry))
      setToast('Annonce envoyée à la modération. Elle ne sera visible publiquement qu’après validation.')
      notify(`Statut : « ${item.value.title} » en attente de modération.`, 'Mes annonces', 'statut')
      logActivity(`Annonce soumise : ${item.value.title}`, 'Mes annonces')
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Impossible de soumettre cette annonce.')
    }
  }
  const selectedOpportunity = availableOpportunities.find((item) => item.id === selectedOpportunityId)
  const cardProps = { saved, onOpen: openOpportunity, onToggleSaved: toggleSaved }

  const renderDiscover = () => (
    <PageIntro eyebrow="TOUTES LES ANNONCES" title="Découvrir" description="Parcours toutes les rubriques, combine les filtres et retrouve les annonces près de chez toi." icon={<Compass size={22} />}>
      <ListingBrowser id="discover" items={availableOpportunities} kinds={[]} filters={filtersFor('Découvrir')} onChange={setFiltersFor('Découvrir')} {...cardProps} />
      <section className="publish-banner"><div className="publish-icon" aria-hidden="true"><Plus size={23} /></div><div><strong>Tu connais une opportunité à partager ?</strong><p>Aide d’autres personnes à découvrir de nouvelles possibilités.</p></div><button type="button" onClick={openPublish}>Publier une annonce <ArrowRight size={16} aria-hidden="true" /></button></section>
      <section className="student-preview">
        <div className="section-heading"><div><div className="eyebrow muted">COMMUNAUTÉ</div><h2>Profils publics NEXORA</h2><p>Recherche parmi les membres qui ont choisi de rendre leur profil public.</p></div></div>
        <div className="student-filter-panel">
          <label className="student-search-field"><Search size={16} aria-hidden="true" /><span className="sr-only">Rechercher un profil</span><input type="search" value={studentQuery} onChange={(event) => setStudentQuery(event.target.value)} placeholder="Établissement, domaine, ville…" /></label>
          <label className="sr-only" htmlFor="student-province">Province des profils</label>
          <select id="student-province" value={studentProvince} onChange={(event) => { setStudentProvince(event.target.value); setStudentCity('') }}><option value="">Toutes les provinces</option>{[...new Set(publicStudents.map((student) => student.province).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')).map((province) => <option key={province} value={province}>{province}</option>)}</select>
          <label className="sr-only" htmlFor="student-city">Ville des profils</label>
          <select id="student-city" value={studentCity} onChange={(event) => setStudentCity(event.target.value)} disabled={studentCities.length === 0}><option value="">Toutes les villes</option>{studentCities.map((city) => <option key={city} value={city}>{city}</option>)}</select>
          <label className="sr-only" htmlFor="student-institution">Établissement des profils</label>
          <select id="student-institution" value={studentInstitution} onChange={(event) => setStudentInstitution(event.target.value)}><option value="">Tous les établissements</option>{studentInstitutions.map((institution) => <option key={institution} value={institution}>{institution}</option>)}</select>
          <button type="button" className="advanced-filter" onClick={() => { setStudentQuery(''); setStudentProvince(''); setStudentCity(''); setStudentInstitution('') }}><X size={15} aria-hidden="true" /> Réinitialiser</button>
        </div>
        <p className="student-result-count" aria-live="polite">{visibleStudents.length} profil{visibleStudents.length > 1 ? 's' : ''} public{visibleStudents.length > 1 ? 's' : ''}</p>
        {visibleStudents.length > 0 ? <div className="student-grid">{visibleStudents.map((student) => <article className="student-card" key={student.id}><div className={'org-avatar ' + student.tone} aria-hidden="true">{student.initials}</div><div className="student-card-body"><strong>{student.name}</strong><span><MapPin size={12} aria-hidden="true" /> {student.city}, {student.province}, RDC</span><span><School size={12} aria-hidden="true" /> {student.institution}</span><span><GraduationCap size={12} aria-hidden="true" /> {student.study}</span><p>{student.goal}</p><button type="button" className="detail-link student-message-btn" onClick={() => startConversation(student)}><MessageCircle size={14} aria-hidden="true" /> Écrire un message</button></div></article>)}</div> : <EmptyState title="Aucun profil public pour le moment" description="Les membres apparaîtront ici lorsqu’ils auront enregistré leur profil avec la visibilité Public." />}
        <p className="profile-simple-note">Seules les informations choisies comme publiques sont affichées. Les adresses e-mail et numéros de téléphone restent privés.</p>
      </section>
    </PageIntro>
  )

  const renderCategoryPage = (page: string) => {
    const intro = PAGE_INTROS[page]
    return (
      <PageIntro eyebrow={intro.eyebrow} title={page} description={intro.description} icon={PAGE_ICONS[page]}>
        {page === 'Bourses' && <ScholarshipSources />}
        <ListingBrowser id={`page-${pageHash(page).slice(1)}`} items={availableOpportunities} kinds={typesForPage(page)} filters={filtersFor(page)} onChange={setFiltersFor(page)} placeholder={intro.placeholder} {...cardProps} />
        <DemoNotice text="Les annonces fictives ne sont pas affichées dans les résultats publics. Les annonces réelles apparaîtront après la mise en place d’une vérification côté serveur." />
      </PageIntro>
    )
  }

  const renderUniversities = () => (
    <PageIntro eyebrow="TON PARCOURS ACADÉMIQUE" title="Universités et formations" description="Les établissements sont chargés depuis la base NEXORA et classés par province et ville." icon={<GraduationCap size={22} />}>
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
      <div className="demo-data-heading"><span>ÉTABLISSEMENTS ENREGISTRÉS DANS NEXORA</span></div>
      {universityGroups.map(([location, institutions]) => <section className="university-location-group" key={location}><div className="university-group-heading"><MapPin size={15} aria-hidden="true" /><h3>{location}</h3><span>{institutions.length} établissement{institutions.length > 1 ? 's' : ''}</span></div><div className="university-grid">{institutions.map((item) => <article className="university-card" key={item.id}><div className={`org-avatar ${item.tone}`} aria-hidden="true">{item.initials}</div><div className="university-card-body">{item.verified ? <span className="demo-label">VÉRIFIÉ</span> : <span className="demo-label">NON VÉRIFIÉ</span>}<h3>{item.name}</h3><div className="university-meta"><span><GraduationCap size={13} aria-hidden="true" /> {item.domain}</span></div><p>{item.description}</p></div></article>)}</div></section>)}
      {universitiesLoading ? <p className="profile-simple-note">Chargement des établissements…</p> : visibleUniversities.length === 0 && <EmptyState title="Aucune université enregistrée" description="La base NEXORA ne contient pas encore d’établissement. Aucun établissement fictif ne sera présenté comme réel." />}
      <div className="section-heading scholarship-heading"><div><div className="eyebrow muted">FORMATIONS ET OPPORTUNITÉS UNIVERSITAIRES</div><h2>Formations et programmes</h2><p>Filtrés avec la même recherche et la même localisation.</p></div><button type="button" className="text-link visible-link" onClick={() => goTo('Bourses')}>Voir les bourses <ArrowRight size={16} aria-hidden="true" /></button></div>
      <OpportunityCards items={visibleStudyListings} {...cardProps} emptyTitle="Aucune formation trouvée" emptyDescription="Essaie une autre recherche ou une autre province." />
      <p className="profile-simple-note">Les fiches universitaires proviennent de la base NEXORA. Le badge « Non vérifié » signifie que l’établissement n’a pas encore été contrôlé.</p>
    </PageIntro>
  )

  const renderPage = () => {
    if (selectedOpportunity) return <OpportunityDetail organization={organizationFor(selectedOpportunity.organization)} onOpenOrganization={openOrganization} item={selectedOpportunity} saved={saved} onToggleSaved={toggleSaved} onContact={contactAbout} onBack={closeOpportunity} onBrowse={goTo} />
    if (missingOpportunity) return <NotFoundState title="Cette fiche n’existe pas ou n’est plus disponible" description="Le lien est peut-être incorrect ou l’annonce a été retirée." primary={{ label: 'Voir les annonces', onClick: () => goTo('Découvrir') }} secondary={{ label: 'Retour à l’accueil', onClick: () => goTo('Accueil') }} />
    if (missingOrganization) return <NotFoundState title="Ce profil d’organisation n’existe pas" description="Le lien est peut-être incorrect ou le profil a été retiré." primary={{ label: 'Voir les organisations', onClick: () => goTo('Organisations') }} secondary={{ label: 'Retour à l’accueil', onClick: () => goTo('Accueil') }} />
    if (missingPage) return <NotFoundState title="Cette page n’existe pas" description="L’adresse est peut-être mal saisie ou la page a été déplacée. Tu peux revenir à l’accueil ou parcourir les annonces." primary={{ label: 'Retour à l’accueil', onClick: () => goTo('Accueil') }} secondary={{ label: 'Aide et FAQ', onClick: () => goTo('Aide et FAQ') }} />
    if (activeNav === 'Accueil') return <HomePage items={availableOpportunities} saved={saved} goTo={goTo} onSearch={searchFromHome} onOpen={openOpportunity} onToggleSaved={toggleSaved} onPublish={openPublish} />
    if (activeNav === 'Découvrir') return renderDiscover()
    if (activeNav === 'Universités et formations') return renderUniversities()
    if (PAGE_INTROS[activeNav]) return renderCategoryPage(activeNav)
    if (activeNav === 'Messages') return <MessagingPage conversations={chats} selectedId={selectedMessage} onSelect={setSelectedMessage} onSend={sendChatMessage} onBlock={blockChat} onReport={reportChat} onOpenOpportunity={openOpportunity} goTo={goTo} />
    if (activeNav === 'Mes annonces') return <MyPublicationsPage publications={publications} onCreate={openPublish} onEdit={(id) => { setEditingPublicationId(id); setShowPublish(true) }} onSubmit={submitPublication} onWithdraw={async (id) => { const title = publications.find((p) => p.id === id)?.value.title ?? ''; const backendId = backendListingIds[id]; if (!backendId) return; try { const saved = await withdrawListing(backendId) as unknown as LocalPublication; setPublications((current) => current.map((item) => item.id === id ? saved : item)); setToast('Soumission retirée : le brouillon est de nouveau modifiable.'); notify(`Statut : « ${title} » est redevenue un brouillon.`, 'Mes annonces', 'statut'); logActivity(`Soumission retirée : ${title}`, 'Mes annonces') } catch (error) { setToast(error instanceof Error ? error.message : 'Impossible de retirer la soumission.') } }} onDelete={async (id) => { const title = publications.find((p) => p.id === id)?.value.title ?? ''; const backendId = backendListingIds[id]; if (!backendId) return; try { await deleteListing(backendId); setPublications((current) => current.filter((item) => item.id !== id)); setToast('Annonce supprimée de la base NEXORA.'); logActivity(`Annonce supprimée : ${title}`, 'Mes annonces') } catch (error) { setToast(error instanceof Error ? error.message : 'Impossible de supprimer cette annonce.') } }} onBrowse={goTo} />
    if (activeNav === 'Tableau de bord') return <DashboardPage profile={profile} publications={publications} conversations={chats} favorites={saved.map((id) => availableOpportunities.find((item) => item.id === id)).filter((item): item is (typeof opportunities)[number] => Boolean(item))} notifications={notifications} activity={activity} goTo={goTo} onOpen={openOpportunity} onPublish={openPublish} onOpenNotification={openNotification} onToggleRead={(id, read) => setNotifications((current) => setNotificationRead(current, id, read))} />
    if (activeNav === 'Notifications') return <NotificationsPage notifications={notifications} onOpen={openNotification} onToggleRead={(id, read) => setNotifications((current) => setNotificationRead(current, id, read))} onMarkAll={() => setNotifications(markAllNotificationsRead)} onRemove={(id) => setNotifications((current) => removeNotification(current, id))} />
    if (activeNav === 'Favoris') return <PageIntro eyebrow="TES ANNONCES ENREGISTRÉES" title="Mes favoris" description={`${saved.length} annonce${saved.length > 1 ? 's' : ''} enregistrée${saved.length > 1 ? 's' : ''} dans tes favoris.`} icon={<Bookmark size={22} />}>{saved.length > 0 && <div className="favorites-toolbar"><span className="results-count">Du plus récent au plus ancien · dernier ajout {formatTime(favorites.reduce((a, b) => (a.savedAt > b.savedAt ? a : b)).savedAt)}</span><button type="button" className="advanced-filter" onClick={async () => { try { await clearFavoriteListings(); setFavorites([]); setToast('Tous les favoris ont été retirés.'); logActivity('Tous les favoris retirés', 'Favoris') } catch (error) { setToast(error instanceof Error ? error.message : 'Impossible de retirer les favoris.') } }}>Tout retirer</button></div>}<OpportunityCards items={saved.map((id) => availableOpportunities.find((item) => item.id === id)).filter((item): item is (typeof opportunities)[number] => Boolean(item))} {...cardProps} emptyTitle="Tu n’as pas encore de favoris" emptyDescription="Parcours les annonces et utilise le symbole marque-page pour enregistrer celles que tu souhaites retrouver ici." emptyAction={<button type="button" className="search-submit" onClick={() => goTo('Découvrir')}>Découvrir les annonces <ArrowRight size={16} aria-hidden="true" /></button>} /></PageIntro>
    if (activeNav === 'Mon profil') return (
      <PageIntro eyebrow="TON ESPACE PERSONNEL" title="Mon profil" description="Un profil simple pour présenter ton parcours et recevoir des opportunités pertinentes." icon={<UserRound size={22} />}>
        <section className="account-kind" aria-label="Type de compte"><div><span className="eyebrow muted">TYPE DE COMPTE</span><strong>{ACCOUNT_KINDS[0].label}</strong><p>{ACCOUNT_KINDS[0].description}</p></div><div><p>{myOrganization ? <>Profil d’organisation préparé : <strong>{myOrganization.name}</strong>. Il reste distinct de ton profil personnel.</> : ACCOUNT_KINDS[1].description}</p><button type="button" className="advanced-filter" onClick={() => myOrganization ? goTo('Organisations') : startOrganizationProfile()}><Building2 size={15} aria-hidden="true" /> {myOrganization ? 'Voir mon organisation' : 'Préparer un profil d’organisation'}</button></div></section>
        {profile && !profileEditing ? (
          <div className="profile-panel"><div className="profile-cover"><div className="profile-avatar-large" aria-hidden="true">{profile.displayName.charAt(0).toLocaleUpperCase('fr')}</div></div><div className="profile-details"><div><h3>{profile.displayName}</h3><p>Ton profil simple enregistré dans ton compte NEXORA.</p></div><div className="profile-fields"><div><span>Ville et province</span><strong>{profile.city}, {profile.province}</strong></div><div><span>Université ou établissement</span><strong>{profile.institution || 'Non renseigné'}</strong></div><div><span>Domaine ou filière</span><strong>{profile.study}</strong></div><div><span>Ce que tu recherches</span><strong>{profile.goal}</strong></div><div><span>Situation actuelle</span><strong>{profile.situation || 'Non renseignée'}</strong></div><div><span>Compétences ou centres d’intérêt</span><strong>{profile.skills || 'Non renseignés'}</strong></div><div><span>Visibilité</span><strong>{PROFILE_VISIBILITY.find((v) => v.id === profile.visibility)?.label}</strong></div></div>{profile.bio && <div className="profile-fields"><div><span>Présentation</span><strong className="profile-bio">{profile.bio}</strong></div></div>}
            {(() => { const view = publicProfileView(profile, profile.visibility === 'membres' ? 'membre' : 'public'); return <div className="profile-public-preview" aria-label="Aperçu public du profil"><h4>Ce que les autres verraient</h4>{view ? <><p><strong>{view.displayName}</strong> · {view.location}</p>{view.institution && <p>{view.institution}</p>}<p>{[view.situation, view.study].filter(Boolean).join(' · ')} — recherche : {view.goal}</p>{view.bio && <p className="profile-bio">{view.bio}</p>}{view.skills && <p>{view.skills}</p>}{profile.visibility === 'membres' && <p>Visible seulement par les membres connectés.</p>}</> : <p>Profil privé : personne d’autre ne le voit.</p>}<p>Ton e-mail et ton numéro ne sont jamais affichés.</p></div> })()}
            <p className="profile-simple-note">Aucun CV, aucun document et aucun numéro de téléphone ne sont demandés ni affichés.</p><button type="button" className="search-submit" onClick={() => { setProfileErrors({}); setProfileEditing(true) }}><PenLine size={16} aria-hidden="true" /> Modifier mon profil</button></div></div>
        ) : (
          <div className="profile-panel"><div className="profile-cover"><div className="profile-avatar-large" aria-hidden="true">{profile ? profile.displayName.charAt(0).toLocaleUpperCase('fr') : '?'}</div></div><div className="profile-details"><div><h3>{profile ? 'Modifier mon profil' : 'Créer mon profil simple'}</h3><p>Cinq informations obligatoires suffisent ; le reste est facultatif. Aucun CV ni document à téléverser.</p></div>
            <form className="publish-form profile-form" noValidate onSubmit={(e) => { e.preventDefault(); saveProfile(e.currentTarget) }}>
              <label htmlFor="profile-name">Nom affiché<input id="profile-name" name="displayName" required defaultValue={profile?.displayName} maxLength={40} autoComplete="nickname" aria-invalid={Boolean(profileErrors.displayName)} aria-describedby={profileErrors.displayName ? 'profile-name-error' : undefined} placeholder="Ex. Amina K." /></label>{profileErrors.displayName && <span id="profile-name-error" className="field-error">{profileErrors.displayName}</span>}
              <label htmlFor="profile-province">Province<select id="profile-province" name="province" required defaultValue={profile?.province ?? ''} aria-invalid={Boolean(profileErrors.province)} aria-describedby={profileErrors.province ? 'profile-province-error' : undefined}><option value="">Choisir une province</option>{provinces.map((province) => <option key={province} value={province}>{province}</option>)}</select></label>{profileErrors.province && <span id="profile-province-error" className="field-error">{profileErrors.province}</span>}
              <label htmlFor="profile-city">Ville<input id="profile-city" name="city" required defaultValue={profile?.city} maxLength={60} aria-invalid={Boolean(profileErrors.city)} aria-describedby={profileErrors.city ? 'profile-city-error' : undefined} placeholder="Ex. Goma" /></label>{profileErrors.city && <span id="profile-city-error" className="field-error">{profileErrors.city}</span>}
              <label htmlFor="profile-institution">Université ou établissement (facultatif)<input id="profile-institution" name="institution" defaultValue={profile?.institution} maxLength={80} aria-invalid={Boolean(profileErrors.institution)} aria-describedby={profileErrors.institution ? 'profile-institution-error' : undefined} placeholder="Ex. Université Démo de Kinshasa" /></label>{profileErrors.institution && <span id="profile-institution-error" className="field-error">{profileErrors.institution}</span>}
              <label htmlFor="profile-study">Domaine ou filière<input id="profile-study" name="study" required defaultValue={profile?.study} maxLength={60} aria-invalid={Boolean(profileErrors.study)} aria-describedby={profileErrors.study ? 'profile-study-error' : undefined} placeholder="Ex. Informatique" /></label>{profileErrors.study && <span id="profile-study-error" className="field-error">{profileErrors.study}</span>}
              <label htmlFor="profile-goal">Ce que tu recherches<select id="profile-goal" name="goal" required defaultValue={profile?.goal ?? ''} aria-invalid={Boolean(profileErrors.goal)} aria-describedby={profileErrors.goal ? 'profile-goal-error' : undefined}><option value="">Choisir</option>{PROFILE_GOALS.map((goal) => <option key={goal} value={goal}>{goal}</option>)}</select></label>{profileErrors.goal && <span id="profile-goal-error" className="field-error">{profileErrors.goal}</span>}
              <label htmlFor="profile-situation">Situation actuelle (facultatif)<select id="profile-situation" name="situation" defaultValue={profile?.situation ?? ''} aria-invalid={Boolean(profileErrors.situation)} aria-describedby={profileErrors.situation ? 'profile-situation-error' : undefined}><option value="">Ne pas préciser</option>{PROFILE_SITUATIONS.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>{profileErrors.situation && <span id="profile-situation-error" className="field-error">{profileErrors.situation}</span>}
              <label htmlFor="profile-skills">Compétences ou centres d’intérêt (facultatif)<input id="profile-skills" name="skills" defaultValue={profile?.skills} maxLength={120} aria-invalid={Boolean(profileErrors.skills)} aria-describedby={profileErrors.skills ? 'profile-skills-error' : undefined} placeholder="Ex. Excel, rédaction, anglais" /></label>{profileErrors.skills && <span id="profile-skills-error" className="field-error">{profileErrors.skills}</span>}
              <label htmlFor="profile-bio">Présentation courte (facultatif)<textarea id="profile-bio" name="bio" defaultValue={profile?.bio} maxLength={280} rows={3} aria-invalid={Boolean(profileErrors.bio)} aria-describedby={profileErrors.bio ? 'profile-bio-error' : undefined} placeholder="Quelques mots sur toi et ce que tu cherches (280 caractères max.)" /></label>{profileErrors.bio && <span id="profile-bio-error" className="field-error">{profileErrors.bio}</span>}
              <fieldset className="visibility-options"><legend>Qui peut voir mon profil ?</legend>{PROFILE_VISIBILITY.map((item) => <label key={item.id}><input type="radio" required={item.id === 'prive'} name="visibility" value={item.id} defaultChecked={(profile?.visibility ?? 'prive') === item.id} /><span>{item.label}<small>{item.description}</small></span></label>)}
                <label><input type="checkbox" name="showCity" defaultChecked={profile?.showCity ?? false} /><span>Afficher ma ville<small>Sinon, seule la province est visible.</small></span></label>
                <label><input type="checkbox" name="showInstitution" defaultChecked={profile?.showInstitution ?? false} /><span>Afficher mon établissement</span></label>
              </fieldset>{profileErrors.visibility && <span className="field-error">{profileErrors.visibility}</span>}
              <p className="publish-form-hint">N’indique pas de numéro de téléphone : il serait refusé. <button type="button" className="inline-link" onClick={() => openAccount('register')}>Créer mon compte</button></p>
              <div className="profile-form-actions"><button className="search-submit modal-ok" type="submit">{profile ? 'Enregistrer les modifications' : 'Créer mon profil'} <ArrowRight size={16} aria-hidden="true" /></button>{profile && <button type="button" className="advanced-filter" onClick={() => { setProfileErrors({}); setProfileEditing(false) }}>Annuler</button>}</div>
            </form>
          </div></div>
        )}
      </PageIntro>
    )
    if (activeNav === 'Organisations') return <OrganizationsPage key={organizationFormOpen ? 'form' : 'list'} organizations={demoOrganizations} listings={availableOpportunities} provinces={provinces} selectedId={selectedOrganizationId} onSelect={openOrganization} mine={myOrganization} startEditing={organizationFormOpen}
      onSaveMine={(org) => { const isUpdate = myOrganization !== null; setMyOrganization(org); setOrganizationFormOpen(false); setToast(isUpdate ? 'Profil d’organisation mis à jour dans cet aperçu.' : 'Profil d’organisation préparé dans cet aperçu : statut « Non vérifié ».'); logActivity(`${isUpdate ? 'Profil d’organisation modifié' : 'Profil d’organisation préparé'} : ${org.name}`, 'Organisations') }}
      onPrepareRequest={() => { setMyOrganization((current) => current && { ...current, requestPrepared: true }); setToast('Demande de vérification préparée, non transmise : le statut reste « Non vérifié ».'); notify('Statut : ta demande de vérification est préparée mais non transmise (aucun serveur). Le profil reste « Non vérifié ».', 'Organisations', 'statut'); logActivity('Demande de vérification préparée (non transmise)', 'Organisations') }}
      {...cardProps} />
    if (activeNav === 'Administration') return <AdminPage listings={opportunities} localPublications={publications} organizations={demoOrganizations} history={moderationHistory}
      sessionReports={chats.filter((c) => c.report).map((c) => ({ id: 500 + c.id, target: `Conversation avec « ${c.name} »`, reason: c.report!.reason, details: c.report!.details, at: c.report!.at }))}
      onAttempt={(entry, message) => { setModerationHistory((current) => [entry, ...current]); setToast(message) }} />
    if (activeNav === 'Contact') return <ContactPage goTo={goTo} />
    if (activeNav === 'Conditions d’utilisation') return <TermsPage goTo={goTo} />
    if (activeNav === 'Politique de confidentialité') return <PrivacyPage goTo={goTo} />
    return <HelpPage goTo={goTo} />
  }

  const pageLabel = selectedOpportunity || missingOpportunity ? 'Fiche détaillée' : missingPage || missingOrganization ? 'Page introuvable' : activeNav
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
        <div className="sidebar-bottom"><button type="button" className="profile-mini profile-mini-button" onClick={() => authEmail ? getSupabaseClient()?.auth.signOut() : openAccount('login')}><div className="avatar" aria-hidden="true">{profile ? profile.displayName.charAt(0).toLocaleUpperCase('fr') : '?'}</div><div><strong>{authEmail || (profile ? profile.displayName : 'Mon espace')}</strong><span>{authEmail ? 'Compte connecté' : 'Connexion requise'}</span></div><ChevronDown size={16} aria-hidden="true" /></button></div>
      </aside>
      {mobileMenu && <button type="button" className="mobile-backdrop" aria-label="Fermer le menu" onClick={() => setMobileMenu(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button type="button" className="mobile-menu-btn icon-btn" aria-label={mobileMenu ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={mobileMenu} aria-controls="main-navigation" onClick={() => setMobileMenu((open) => !open)}><Menu size={21} aria-hidden="true" /></button>
          <div className="breadcrumb"><span className="breadcrumb-root">NEXORA</span> <span aria-hidden="true">/</span> <strong>{pageLabel}</strong></div>
          <div className="top-actions">
            <div className="notifications-wrapper"><button type="button" className="icon-btn notification-btn" aria-label={unreadCount > 0 ? `Notifications : ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : 'Notifications'} aria-expanded={notificationsOpen} aria-controls="notifications-panel" onClick={() => setNotificationsOpen((open) => !open)}><Bell size={19} aria-hidden="true" />{unreadCount > 0 && <span className="notification-count" aria-hidden="true">{unreadCount}</span>}</button>{notificationsOpen && <div id="notifications-panel" className="notifications-panel" role="region" aria-label="Notifications"><div className="notifications-head"><strong>Notifications</strong><button type="button" onClick={() => setNotifications(markAllNotificationsRead)} disabled={unreadCount === 0}><CheckCheck size={14} aria-hidden="true" /> Tout marquer comme lu</button></div>{notifications.length === 0 ? <p className="notifications-empty">Aucune notification pour le moment.</p> : <ul>{notifications.map((item) => <li key={item.id}><button type="button" className={item.read ? 'is-read' : ''} onClick={() => openNotification(item)}>{!item.read && <span className="unread-dot" aria-label="Non lue" />}<span>{item.text}</span></button></li>)}</ul>}<div className="notifications-foot"><p className="notifications-note">Démonstration : aucun envoi par SMS ni e-mail.</p><button type="button" className="inline-link" onClick={() => goTo('Notifications')}>Tout voir</button></div></div>}</div>
            <button type="button" className="icon-btn help-top-btn" aria-label="Ouvrir l’aide et la FAQ" onClick={() => goTo('Aide et FAQ')}><CircleHelp size={19} aria-hidden="true" /></button>
            <button type="button" className="account-button" onClick={() => authEmail ? getSupabaseClient()?.auth.signOut() : openAccount('login')} aria-label={authEmail ? 'Déconnexion' : 'Connexion'}><LogIn size={15} aria-hidden="true" /><span>{authEmail ? 'Déconnexion' : 'Connexion'}</span></button>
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
        {[{ label: 'Messages', icon: MessageCircle }, { label: 'Tableau de bord', icon: UserRound }].map(({ label, icon: Icon }) => { const active = !selectedOpportunity && (activeNav === label || (label === 'Tableau de bord' && ['Mon profil', 'Mes annonces', 'Favoris', 'Notifications'].includes(activeNav))); return <button type="button" key={label} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined} onClick={() => goTo(label)}><Icon size={20} aria-hidden="true" /><span>{label === 'Tableau de bord' ? 'Mon espace' : label}</span></button> })}
      </nav>
      {showPublish && <PublishDialog key={editingPublicationId ?? 'new'} initial={editingPublication?.value ?? null} editing={editingPublication !== null} onClose={() => { setShowPublish(false); setEditingPublicationId(null) }} onSaveDraft={(value) => savePublication(value, false)} onSubmit={(value) => savePublication(value, true)} />}
      {showAccount && <AccountDialog key={accountMode} mode={accountMode} onModeChange={setAccountMode} onClose={() => setShowAccount(false)} onCreateProfile={() => { setShowAccount(false); goTo('Mon profil') }} onCreateOrganization={() => { setShowAccount(false); startOrganizationProfile() }} />}
    </div>
  )
}

export default App
