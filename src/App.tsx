import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { filterStudentProfiles } from './studentDirectory.js'
import { filterOpportunityListings } from './opportunityDirectory.js'
import { OPPORTUNITY_CATEGORIES } from './opportunityTaxonomy.js'
import { filterUniversityDirectory } from './universityDirectory.js'
import { appendDemoMessage, prepareDemoMessage, toggleFavoriteIds, MAX_DEMO_MESSAGE_LENGTH } from './localInteractions.js'
import { opportunityHash } from './opportunityNavigation.js'
import { DEFAULT_PAGE, pageHash, readPageFromHash, resolveHash } from './pageRoutes.js'
import { maskPhoneNumbers } from './privacy.js'
import { PROFILE_GOALS, validateSimpleProfile, type SimpleProfile } from './simpleProfile.js'
import { addNotification, countUnread, markAllNotificationsRead, type AppNotification } from './notifications.js'
import {
  ArrowRight, Bookmark, BriefcaseBusiness, Building2, ChevronDown,
  CircleHelp, Compass, GraduationCap, MapPin, Menu, MessageCircle,
  Search, Sparkles, Users, X, Plus, Clock3, Send,
  UserRound, LogIn, ShieldCheck, Mail, LockKeyhole, School, Bell, CheckCheck, PenLine,
} from 'lucide-react'

type Opportunity = {
  id: number
  type: 'Emploi' | 'Université'
  title: string
  organization: string
  location: string
  province: string | null
  city: string | null
  description: string
  tag: string
  date: string
  initials: string
  tone: string
  details: {
    highlights: string[]
    profile: string[]
    conditions: string[]
    duration: string
    benefits: string
    deadline: string
    application: string
  }
}

const opportunities: Opportunity[] = [
  { id: 1, type: 'Emploi', title: 'Assistant(e) administratif(ve) à temps partiel', organization: 'Kivu Innovation Hub', location: 'Gombe, Kinshasa', province: 'Kinshasa', city: 'Kinshasa', description: 'Une opportunité pour un étudiant organisé qui souhaite apprendre tout en poursuivant ses études.', tag: 'Temps partiel', date: 'Publié récemment', initials: 'KH', tone: 'lavender', details: { highlights: ['Organiser et classer des documents administratifs.', 'Mettre à jour des tableaux de suivi simples.', 'Appuyer la préparation des réunions et le suivi des tâches courantes.'], profile: ['Être étudiant(e) ou jeune diplômé(e).', 'Savoir utiliser les outils bureautiques de base.', 'Être organisé(e), ponctuel(le) et capable de travailler en équipe.'], conditions: ['Disponibilité compatible avec les études.', 'Lieu de travail : Gombe, Kinshasa.', 'Les horaires précis seront communiqués par le publieur dans une annonce réelle.'], duration: 'Temps partiel ; calendrier à confirmer.', benefits: 'Expérience pratique et accompagnement dans la découverte des tâches administratives. Aucune rémunération n’est confirmée dans cet exemple.', deadline: 'Non précisée dans cet exemple.', application: 'Dans une annonce réelle, les étapes de candidature et les coordonnées vérifiées de l’organisation seront affichées ici.' } },
  { id: 2, type: 'Université', title: 'Bourse d’excellence — année académique 2026–2027', organization: 'Programme Avenir RDC', location: 'Kinshasa · Candidature nationale', province: null, city: null, description: 'Un programme d’accompagnement destiné aux étudiants motivés de plusieurs filières.', tag: 'Bourse', date: 'Il y a 2 jours', initials: 'AR', tone: 'mint', details: { highlights: ['Soutenir la poursuite des études pendant l’année académique 2026–2027.', 'Présenter les possibilités d’accompagnement prévues par le programme.', 'Informer les candidats sur les étapes de sélection.'], profile: ['Être inscrit(e) ou en voie d’inscription dans un établissement admissible.', 'Présenter un parcours académique et un projet d’études.', 'Respecter les critères officiels qui devront être publiés par l’organisateur.'], conditions: ['Programme de démonstration à candidature nationale.', 'Les filières admissibles et les pièces justificatives restent à confirmer.', 'Ne transmettre aucun document personnel tant que l’organisateur et l’annonce ne sont pas vérifiés.'], duration: 'Année académique 2026–2027.', benefits: 'Bourse d’excellence annoncée dans cet exemple ; montant, couverture et modalités non précisés.', deadline: 'Non précisée dans cet exemple.', application: 'Les modalités officielles, le lien de candidature et les contacts vérifiés devront être ajoutés par le publieur.' } },
  { id: 3, type: 'Emploi', title: 'Stage en communication digitale', organization: 'Studio Démo Mosaïque', location: 'Lingwala, Kinshasa', province: 'Kinshasa', city: 'Kinshasa', description: 'Participe à des projets créatifs et développe tes compétences en communication.', tag: 'Stage', date: 'Il y a 3 jours', initials: 'SM', tone: 'peach', details: { highlights: ['Aider à préparer des publications pour les réseaux sociaux.', 'Participer à la rédaction de contenus courts.', 'Contribuer au suivi du calendrier éditorial et aux idées de campagne.'], profile: ['Avoir un intérêt pour la communication digitale.', 'Savoir rédiger clairement en français.', 'Être curieux(se), créatif(ve) et ouvert(e) aux retours.'], conditions: ['Lieu : Lingwala, Kinshasa.', 'Stage de démonstration ; encadrement et rythme à préciser.', 'Un portfolio peut être facultatif selon les critères du publieur.'], duration: 'Durée à confirmer par l’organisation.', benefits: 'Découverte de projets créatifs et développement de compétences pratiques. Aucune indemnité n’est confirmée dans cet exemple.', deadline: 'Non précisée dans cet exemple.', application: 'Une annonce réelle devra préciser le dossier demandé, le canal de candidature et un contact professionnel vérifié.' } },
  { id: 4, type: 'Emploi', title: 'Assistant(e) en saisie et classement', organization: 'Bureau Démo Horizon', location: 'Matadi, Kongo Central', province: 'Kongo-Central', city: 'Matadi', description: 'Exemple de mission à temps partiel pour découvrir les tâches administratives.', tag: 'Temps partiel', date: 'Exemple', initials: 'BH', tone: 'mint', details: { highlights: ['Saisir des informations dans des tableaux.', 'Classer des dossiers selon une méthode fournie.', 'Vérifier que les documents sont correctement référencés.'], profile: ['Être attentif(ve) aux détails.', 'Avoir des notions de traitement de texte et de tableur.', 'Pouvoir suivre des consignes simples.'], conditions: ['Lieu : Matadi, Kongo-Central.', 'Exemple fictif de mission à temps partiel.', 'Les horaires et le mode de supervision restent à définir.'], duration: 'À préciser.', benefits: 'Expérience de démonstration en organisation et en gestion documentaire ; rémunération non renseignée.', deadline: 'Non précisée.', application: 'Les instructions de candidature et les coordonnées seront ajoutées après vérification du publieur.' } },
  { id: 5, type: 'Emploi', title: 'Initiation au support informatique', organization: 'Tech Démo RDC', location: 'Goma, Nord-Kivu', province: 'Nord-Kivu', city: 'Goma', description: 'Exemple de stage d’initiation pour apprendre les bases de l’assistance informatique.', tag: 'Stage', date: 'Exemple', initials: 'TD', tone: 'lavender', details: { highlights: ['Découvrir le diagnostic de problèmes informatiques courants.', 'Aider à documenter les demandes de support.', 'Apprendre les bonnes pratiques d’assistance aux utilisateurs.'], profile: ['Être débutant(e) ou étudiant(e) intéressé(e) par l’informatique.', 'Avoir envie d’apprendre et de poser des questions.', 'Faire preuve de patience et de sens du service.'], conditions: ['Lieu : Goma, Nord-Kivu.', 'Stage d’initiation fictif avec accompagnement à prévoir.', 'Aucune expérience professionnelle préalable n’est exigée dans cet exemple.'], duration: 'À préciser par le publieur.', benefits: 'Découverte du support informatique et apprentissage encadré ; indemnité non renseignée.', deadline: 'Non précisée.', application: 'Une annonce réelle devra indiquer les étapes de candidature et un moyen de contact vérifié.' } },
  { id: 6, type: 'Université', title: 'Bourse fictive — parcours sciences appliquées', organization: 'Fondation Démo Avenir', location: 'Kolwezi, Lualaba · Exemple national', province: 'Lualaba', city: 'Kolwezi', description: 'Annonce inventée pour tester les filtres et les favoris de la plateforme.', tag: 'Bourse', date: 'Exemple', initials: 'FA', tone: 'peach', details: { highlights: ['Illustrer une aide potentielle aux étudiants en sciences appliquées.', 'Présenter les informations qu’une véritable bourse devrait détailler.', 'Expliquer les critères et le calendrier de sélection lorsqu’ils seront confirmés.'], profile: ['Filières et niveaux admissibles à définir.', 'Critères académiques à publier par l’organisateur.', 'Les conditions définitives ne sont pas disponibles dans cette maquette.'], conditions: ['Exemple fictif situé à Kolwezi, Lualaba.', 'Aucun partenariat ni financement réel n’est annoncé.', 'Ne pas envoyer de documents ou de frais sur la base de cet exemple.'], duration: 'Année académique à confirmer.', benefits: 'Montant, couverture et avantages non renseignés.', deadline: 'Non précisée.', application: 'Les modalités officielles et les contacts seront affichés uniquement après vérification de l’annonce.' } },
  { id: 7, type: 'Emploi', title: 'Aide à la gestion de contenus', organization: 'Atelier Démo Créatif', location: 'Kinshasa, RDC', province: 'Kinshasa', city: 'Kinshasa', description: 'Exemple de mission courte pour découvrir la rédaction et la publication numérique.', tag: 'Mission courte', date: 'Exemple', initials: 'AC', tone: 'mint', details: { highlights: ['Préparer des textes courts à partir de consignes.', 'Relire et corriger des contenus simples.', 'Aider à organiser les publications dans un calendrier.'], profile: ['Aimer écrire et communiquer.', 'Avoir une bonne maîtrise du français écrit.', 'Respecter les consignes et les délais convenus.'], conditions: ['Localisation : Kinshasa, RDC.', 'Mission courte fictive ; charge de travail à définir.', 'Les modalités de collaboration seront précisées dans une annonce réelle.'], duration: 'Mission courte ; dates à confirmer.', benefits: 'Découverte de la rédaction numérique et constitution d’exemples de travaux ; rémunération non renseignée.', deadline: 'Non précisée.', application: 'Le publieur devra ajouter les consignes de candidature et un contact vérifié avant publication réelle.' } },
]


type DemoUniversity = {
  id: number
  name: string
  city: string
  province: string
  domain: string
  description: string
  initials: string
  tone: string
}

const demoUniversities: DemoUniversity[] = [
  { id: 1, name: 'Université Démo de Kinshasa', city: 'Kinshasa', province: 'Kinshasa', domain: 'Sciences & gestion', description: 'Établissement entièrement fictif pour tester la recherche et les fiches universitaires.', initials: 'UDK', tone: 'lavender' },
  { id: 2, name: 'Institut Démo du Numérique', city: 'Kinshasa', province: 'Kinshasa', domain: 'Informatique & numérique', description: 'Exemple fictif de campus orienté vers les compétences numériques.', initials: 'IDN', tone: 'mint' },
  { id: 3, name: 'Académie Démo du Kongo', city: 'Matadi', province: 'Kongo-Central', domain: 'Économie & administration', description: 'Fiche de démonstration pour tester le classement par ville.', initials: 'ADK', tone: 'peach' },
  { id: 4, name: 'Institut Démo du Lualaba', city: 'Kolwezi', province: 'Lualaba', domain: 'Sciences appliquées', description: 'Établissement fictif utilisé pour les essais hors de Kinshasa.', initials: 'IDL', tone: 'lavender' },
  { id: 5, name: 'Campus Démo du Kivu', city: 'Goma', province: 'Nord-Kivu', domain: 'Environnement & développement', description: 'Exemple fictif pour tester les recherches par région.', initials: 'CDK', tone: 'mint' },
]

 type DemoStudent = { id: number; name: string; city: string; province: string; institution: string; study: string; goal: string; initials: string; tone: string }

const demoStudents: DemoStudent[] = [
  { id: 1, name: 'Amina — profil exemple', city: 'Kinshasa', province: 'Kinshasa', institution: 'Université Démo de Kinshasa', study: 'Gestion', goal: 'Recherche un stage administratif.', initials: 'A', tone: 'lavender' },
  { id: 2, name: 'David — profil exemple', city: 'Goma', province: 'Nord-Kivu', institution: 'Campus Démo du Kivu', study: 'Informatique', goal: 'Souhaite découvrir le support informatique.', initials: 'D', tone: 'mint' },
  { id: 3, name: 'Grâce — profil exemple', city: 'Matadi', province: 'Kongo-Central', institution: 'Académie Démo du Kongo', study: 'Communication', goal: 'Intéressée par les missions créatives.', initials: 'G', tone: 'peach' },
]

const provinces = [
  'Bas-Uele', 'Équateur', 'Haut-Katanga', 'Haut-Lomami', 'Haut-Uele', 'Ituri',
  'Kasaï', 'Kasaï-Central', 'Kasaï-Oriental', 'Kinshasa', 'Kongo-Central',
  'Kwango', 'Kwilu', 'Lomami', 'Lualaba', 'Mai-Ndombe', 'Maniema', 'Mongala',
  'Nord-Kivu', 'Nord-Ubangi', 'Sankuru', 'Sud-Kivu', 'Sud-Ubangi',
  'Tanganyika', 'Tshopo', 'Tshuapa',
]

// Seules les villes explicitement présentes dans les annonces fictives sont proposées.
const demoCitiesByProvince: Record<string, string[]> = {
  Kinshasa: ['Kinshasa'],
  'Kongo-Central': ['Matadi'],
  'Nord-Kivu': ['Goma'],
  Lualaba: ['Kolwezi'],
}

const navItems = [
  { label: 'Découvrir', icon: Compass },
  { label: 'Emplois & offres', icon: BriefcaseBusiness },
  { label: 'Universités', icon: GraduationCap },
  { label: 'Messages', icon: MessageCircle },
]

type Conversation = { id: number; name: string; initials: string; preview: string; time: string; tone: string; messages: string[] }

const demoMessages: Conversation[] = [
  { id: 1, name: 'Équipe NEXORA (démo)', initials: 'N', preview: 'Bienvenue sur la première version de NEXORA !', time: '09:30', tone: 'lavender', messages: ['Bienvenue sur NEXORA ! Cet espace te permettra d’échanger sans partager ton numéro personnel.', 'Tu peux explorer les offres et les universités de démonstration.'] },
  { id: 2, name: 'Support étudiant (démo)', initials: 'S', preview: 'Comment pouvons-nous t’aider ?', time: 'Hier', tone: 'mint', messages: ['Bonjour ! Ceci est une conversation fictive.', 'Tu peux tester la messagerie : tes messages restent uniquement dans cet aperçu local.'] },
  { id: 3, name: 'Campus Démo (fictif)', initials: 'C', preview: 'Voici un exemple de réponse à une question.', time: 'Lun.', tone: 'peach', messages: ['Bonjour, merci pour ton intérêt.', 'Cette réponse est inventée pour tester les échanges entre étudiants et établissements.'] },
]

const jobTags = ['Tout', 'Stage', 'Temps partiel', 'Mission courte']
const opportunityIds = opportunities.map((item) => item.id)

function App() {
  const [activeNav, setActiveNav] = useState(() => readPageFromHash(window.location.hash) ?? DEFAULT_PAGE)
  const [jobTag, setJobTag] = useState('Tout')
  const [missingOpportunity, setMissingOpportunity] = useState(false)
  const [toast, setToast] = useState('')
  const [notifications, setNotifications] = useState<AppNotification[]>(() => addNotification([], { text: 'Bienvenue sur NEXORA ! Tes notifications de démonstration apparaîtront ici.', page: null }))
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profile, setProfile] = useState<SimpleProfile | null>(null)
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileErrors, setProfileErrors] = useState<Partial<Record<keyof SimpleProfile, string>>>({})
  const [phoneWarning, setPhoneWarning] = useState('')
  const [studentConversations, setStudentConversations] = useState<Conversation[]>([])
  const [category, setCategory] = useState('Tout')
  const [query, setQuery] = useState('')
  const [selectedProvince, setSelectedProvince] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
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
    const syncOpportunityFromUrl = () => {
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

    syncOpportunityFromUrl()
    window.addEventListener('popstate', syncOpportunityFromUrl)
    window.addEventListener('hashchange', syncOpportunityFromUrl)
    return () => {
      window.removeEventListener('popstate', syncOpportunityFromUrl)
      window.removeEventListener('hashchange', syncOpportunityFromUrl)
    }
  }, [])

  useEffect(() => {
    if (!showPublish && !showAccount) return

    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')
    const getFocusable = () => dialog?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []

    const firstFocusable = getFocusable()[0]
    ;(firstFocusable ?? dialog)?.focus()

    const handleDialogKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowPublish(false)
        setShowAccount(false)
        return
      }

      if (event.key !== 'Tab' || !dialog) return
      const focusable = Array.from(getFocusable())
      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleDialogKeyDown)
    return () => {
      window.removeEventListener('keydown', handleDialogKeyDown)
      if (!document.querySelector('[role="dialog"]')) previousFocus?.focus()
    }
  }, [showPublish, showAccount])

  useEffect(() => {
    if (!mobileMenu) return

    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    const menu = document.getElementById('main-navigation')
    const getFocusable = () => Array.from(menu?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []).filter((element) => element.getClientRects().length > 0)

    const focusable = getFocusable()
    focusable[0]?.focus()

    const handleMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenu(false)
        return
      }

      if (event.key !== 'Tab' || !menu) return
      const currentFocusable = getFocusable()
      if (currentFocusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = currentFocusable[0]
      const last = currentFocusable[currentFocusable.length - 1]
      if (event.shiftKey && (document.activeElement === first || !menu.contains(document.activeElement))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !menu.contains(document.activeElement))) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleMenuKeyDown)
    return () => {
      window.removeEventListener('keydown', handleMenuKeyDown)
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
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('.notifications-wrapper')) setNotificationsOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    window.addEventListener('mousedown', closeOnOutsideClick)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      window.removeEventListener('mousedown', closeOnOutsideClick)
    }
  }, [notificationsOpen])

  const visibleOpportunities = useMemo(() => filterOpportunityListings(opportunities, {
    category,
    query,
    province: selectedProvince,
    city: selectedCity,
  }), [category, query, selectedProvince, selectedCity])

  const visibleUniversities = useMemo(() => filterUniversityDirectory(demoUniversities, {
    query: universityQuery,
    province: universityProvince,
    city: universityCity,
  }), [universityQuery, universityProvince, universityCity])
  const visibleScholarships = useMemo(() => filterOpportunityListings(opportunities, {
    category: 'Université',
    query: universityQuery,
    province: universityProvince,
    city: universityCity,
  }), [universityQuery, universityProvince, universityCity])
  const visibleJobs = useMemo(() => filterOpportunityListings(opportunities, {
    category: 'Emploi',
    tag: jobTag,
    query,
    province: selectedProvince,
    city: selectedCity,
  }), [jobTag, query, selectedProvince, selectedCity])
  const conversations = [...studentConversations, ...demoMessages]
  const currentConversation = conversations.find((item) => item.id === selectedMessage) ?? conversations[0]
  const unreadCount = countUnread(notifications)
  const universityCities = [...new Set(demoUniversities.filter((item) => !universityProvince || item.province === universityProvince).map((item) => item.city))].sort()
  const studentCities = [...new Set(demoStudents.filter((item) => !studentProvince || item.province === studentProvince).map((item) => item.city))].sort()
  const studentInstitutions = [...new Set(demoStudents.map((item) => item.institution))].sort((a, b) => a.localeCompare(b, 'fr'))
  const visibleStudents = useMemo(() => filterStudentProfiles(demoStudents, {
    query: studentQuery,
    province: studentProvince,
    city: studentCity,
    institution: studentInstitution,
  }), [studentQuery, studentProvince, studentCity, studentInstitution])
  const universityGroups = useMemo(() => {
    const grouped = new Map<string, DemoUniversity[]>()
    visibleUniversities.forEach((item) => {
      const key = `${item.province} · ${item.city}`
      grouped.set(key, [...(grouped.get(key) ?? []), item])
    })
    return Array.from(grouped.entries()).sort(([a], [b]) => a.localeCompare(b, 'fr'))
  }, [visibleUniversities])

  const toggleSaved = (id: number) => {
    const alreadySaved = saved.includes(id)
    setSaved((current) => toggleFavoriteIds(current, id))
    const opportunity = opportunities.find((item) => item.id === id)
    const feedback = alreadySaved
      ? `« ${opportunity?.title ?? 'Cette annonce'} » a été retirée de tes favoris.`
      : `« ${opportunity?.title ?? 'Cette annonce'} » a été ajoutée à tes favoris.`
    setSavedFeedback(feedback)
    setToast(feedback)
    if (!alreadySaved) notify(`Favori ajouté : ${opportunity?.title ?? 'une annonce'}.`, 'Favoris')
  }
  const notify = (text: string, page: string | null = null) => setNotifications((current) => addNotification(current, { text, page }))
  const baseUrl = () => `${window.location.pathname}${window.location.search}`
  const openOpportunity = (id: number) => {
    window.history.pushState({ nexoraDetail: true }, '', `${baseUrl()}${opportunityHash(id)}`)
    setSelectedOpportunityId(id)
    setMissingOpportunity(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const closeOpportunity = () => {
    if (window.history.state?.nexoraDetail) {
      window.history.back()
      return
    }
    window.history.replaceState({}, '', `${baseUrl()}${pageHash(activeNav)}`)
    setSelectedOpportunityId(null)
    setMissingOpportunity(false)
  }
  const goTo = (page: string) => {
    const targetHash = pageHash(page)
    if (window.location.hash !== targetHash) window.history.pushState({}, '', `${baseUrl()}${targetHash}`)
    setSelectedOpportunityId(null)
    setMissingOpportunity(false)
    setActiveNav(page)
    setMobileMenu(false)
    setNotificationsOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const showDiscoverResults = () => {
    setQuery(query.trim())
    document.getElementById('opportunites-du-moment')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
    setToast(isUpdate ? 'Ton profil a été mis à jour.' : 'Ton profil simple a été créé.')
    notify(isUpdate ? 'Profil mis à jour.' : `Profil créé : bienvenue ${validProfile.displayName} !`, 'Mon profil')
  }
  const openNotification = (item: AppNotification) => {
    setNotifications((current) => current.map((entry) => (entry.id === item.id ? { ...entry, read: true } : entry)))
    setNotificationsOpen(false)
    if (item.page) goTo(item.page)
  }
  const openAccount = (mode: 'login' | 'register') => { setAccountMode(mode); setAccountFeedback(''); setShowAccount(true) }
  const selectedOpportunity = opportunities.find((item) => item.id === selectedOpportunityId)

  const renderOpportunityCards = (items: Opportunity[], emptyTitle = 'Aucun résultat pour le moment', emptyDescription = 'Essaie un autre mot-clé ou une autre catégorie.') => (
    <section className="opportunity-list">
      {items.map((item) => (
        <article className="opportunity-card" key={item.id}>
          <div className={`org-avatar ${item.tone}`}>{item.initials}</div>
          <div className="opportunity-body">
            <div className="card-meta"><span className={`type-tag ${item.type === 'Emploi' ? 'job-tag' : 'uni-tag'}`}>{item.type}</span><span className="demo-label">EXEMPLE FICTIF</span><span className="posted"><Clock3 size={12} /> {item.date}</span></div>
            <h3>{item.title}</h3>
            <div className="org-name"><Building2 size={14} /> {item.organization}</div>
            <p>{item.description}</p>
            <button className="detail-link" onClick={() => openOpportunity(item.id)}>Voir les détails <ArrowRight size={15} /></button>
            <div className="card-footer"><span className="location-text"><MapPin size={13} /> {item.location}</span><span className="opportunity-tag">{item.tag}</span></div>
          </div>
          <button className={`save-btn ${saved.includes(item.id) ? 'is-saved' : ''}`} onClick={() => toggleSaved(item.id)} aria-pressed={saved.includes(item.id)} aria-label={`${saved.includes(item.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'} : ${item.title}`}><Bookmark size={18} fill={saved.includes(item.id) ? 'currentColor' : 'none'} /></button>
        </article>
      ))}
      {items.length === 0 && <div className="empty-state"><Search size={25} /><strong>{emptyTitle}</strong><span>{emptyDescription}</span></div>}
    </section>
  )

  const renderOpportunityDetail = (item: Opportunity) => (
    <section className="opportunity-detail">
      <button className="back-link" onClick={closeOpportunity}><ArrowRight size={16} className="back-arrow" /> Retour aux annonces</button>
      <div className="detail-heading">
        <div className={`org-avatar ${item.tone}`}>{item.initials}</div>
        <div className="detail-heading-copy">
          <div className="card-meta"><span className={`type-tag ${item.type === 'Emploi' ? 'job-tag' : 'uni-tag'}`}>{item.type}</span><span className="demo-label">EXEMPLE FICTIF</span><span className="posted"><Clock3 size={12} /> {item.date}</span></div>
          <h1>{item.title}</h1>
          <div className="org-name"><Building2 size={14} /> {item.organization}</div>
          <div className="detail-location"><MapPin size={14} /> {item.location}</div>
        </div>
        <button className={`save-btn detail-save ${saved.includes(item.id) ? 'is-saved' : ''}`} onClick={() => toggleSaved(item.id)} aria-pressed={saved.includes(item.id)} aria-label={`${saved.includes(item.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'} : ${item.title}`}><Bookmark size={18} fill={saved.includes(item.id) ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="detail-layout">
        <div className="detail-main">
          <section className="detail-section"><h2>À propos de cette opportunité</h2><p>{item.description}</p></section>
          <section className="detail-section"><h2>{item.type === 'Université' ? 'Ce que le programme propose' : 'Missions et activités'}</h2><ul>{item.details.highlights.map((entry) => <li key={entry}>{entry}</li>)}</ul></section>
          <section className="detail-section"><h2>Profil recherché ou critères</h2><ul>{item.details.profile.map((entry) => <li key={entry}>{entry}</li>)}</ul></section>
          <section className="detail-section"><h2>Conditions et informations utiles</h2><ul>{item.details.conditions.map((entry) => <li key={entry}>{entry}</li>)}</ul></section>
        </div>
        <aside className="detail-aside">
          <div className="detail-facts"><h2>Informations pratiques</h2><div><span>Durée / période</span><strong>{item.details.duration}</strong></div><div><span>Rémunération / avantages</span><strong>{item.details.benefits}</strong></div><div><span>Date limite</span><strong>{item.details.deadline}</strong></div></div>
          <div className="detail-apply"><h2>Comment postuler ?</h2><p>{item.details.application}</p><span className="detail-safety"><ShieldCheck size={15} /> Vérifie toujours l’identité du publieur avant de transmettre des informations personnelles ou de payer des frais.</span></div>
        </aside>
      </div>
      <DemoNotice text="Cette fiche est un exemple fictif destiné à montrer les informations que NEXORA affichera. Elle ne constitue pas une offre réelle et ne permet pas encore de candidater." />
    </section>
  )

  const renderDiscover = () => (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> TON AVENIR COMMENCE ICI</div>
          <h1>Chaque opportunité<br className="desktop-break" /> est un <span>nouveau départ.</span></h1>
          <p className="welcome-copy">Découvre des offres, des stages et des opportunités universitaires près de toi, partout en RDC.</p>
          <p className="guest-access-note">Tu peux parcourir les annonces et les universités sans créer de compte. Un compte sera nécessaire pour publier ou utiliser les services personnels.</p>
        </div>
        <div className="welcome-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-card"><GraduationCap size={35} /><span>Ton prochain<br />chapitre</span></div><div className="art-star star-one">✦</div><div className="art-star star-two">✧</div></div>
      </section>
      <section className="search-panel">
        <div className="search-field"><Search size={19} /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') showDiscoverResults() }} placeholder="Que recherches-tu aujourd’hui ?" aria-label="Rechercher une opportunité" /></div>
        <div className="search-divider" />
        <div className="geo-filter-group" aria-label="Filtrer par localisation">
          <MapPin size={17} aria-hidden="true" />
          <label className="sr-only" htmlFor="province-filter">Province</label>
          <select id="province-filter" value={selectedProvince} onChange={(event) => { setSelectedProvince(event.target.value); setSelectedCity('') }}>
            <option value="">Toute la RDC</option>
            {provinces.map((province) => <option key={province} value={province}>{province}</option>)}
          </select>
          <label className="sr-only" htmlFor="city-filter">Ville</label>
          <select id="city-filter" value={selectedCity} onChange={(event) => setSelectedCity(event.target.value)} disabled={!selectedProvince || !(demoCitiesByProvince[selectedProvince]?.length)}>
            <option value="">Toutes les villes</option>
            {(demoCitiesByProvince[selectedProvince] ?? []).map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>
        <button className="search-submit" onClick={showDiscoverResults}>Rechercher <ArrowRight size={16} /></button>
      </section>
      <div className="demo-data-heading"><span>APERÇU DE LA PLATEFORME</span><span className="demo-label">CONTENU FICTIF</span></div>
      <section className="stats-row">
        <div className="stat-item"><span className="stat-icon purple"><BriefcaseBusiness size={17} /></span><div><strong>Emplois & stages</strong><small>Explore de nouvelles expériences</small></div></div>
        <div className="stat-item"><span className="stat-icon green"><GraduationCap size={18} /></span><div><strong>Vie universitaire</strong><small>Bourses, formations et campus</small></div></div>
        <div className="stat-item"><span className="stat-icon orange"><MapPin size={17} /></span><div><strong>Près de chez toi</strong><small>Des offres selon ta ville</small></div></div>
      </section>
      <div className="section-heading" id="opportunites-du-moment"><div><div className="eyebrow muted">À NE PAS MANQUER</div><h2>Les opportunités du moment</h2><p>Des pistes pour avancer, apprendre et construire ton parcours.</p></div><button className="text-link" aria-label="Explorer toutes les offres d’emploi" onClick={() => goTo('Emplois & offres')}>Tout explorer <ArrowRight size={16} /></button></div>
      <div className="filter-row">{['Tout', 'Emploi', 'Université'].map((item) => <button key={item} className={`filter-chip ${category === item ? 'selected' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}<button className="advanced-filter" onClick={() => { setCategory('Tout'); setQuery(''); setSelectedProvince(''); setSelectedCity('') }}><X size={15} /> Réinitialiser</button></div>
      <p className="student-result-count" aria-live="polite">{visibleOpportunities.length} opportunité{visibleOpportunities.length > 1 ? 's' : ''} fictive{visibleOpportunities.length > 1 ? 's' : ''}</p>
      {renderOpportunityCards(visibleOpportunities)}
      <section className="publish-banner"><div className="publish-icon"><Plus size={23} /></div><div><strong>Tu connais une opportunité à partager ?</strong><p>Aide d’autres étudiants à découvrir de nouvelles possibilités.</p></div><button onClick={() => { setPublishFeedback(''); setShowPublish(true) }}>Publier une annonce <ArrowRight size={16} /></button></section>
      <section className="student-preview">
        <div className="section-heading"><div><div className="eyebrow muted">COMMUNAUTÉ ÉTUDIANTE</div><h2>Quelques profils de démonstration</h2><p>Recherche par établissement, domaine d’études ou localisation.</p></div><span className="demo-label">DONNÉES FICTIVES</span></div>
        <div className="student-filter-panel">
          <label className="student-search-field"><Search size={16} /><span className="sr-only">Rechercher un profil étudiant</span><input type="search" value={studentQuery} onChange={(event) => setStudentQuery(event.target.value)} placeholder="Établissement, domaine, ville..." /></label>
          <label className="sr-only" htmlFor="student-province">Province des profils</label>
          <select id="student-province" value={studentProvince} onChange={(event) => { setStudentProvince(event.target.value); setStudentCity('') }}><option value="">Toutes les provinces</option>{[...new Set(demoStudents.map((student) => student.province))].sort((a, b) => a.localeCompare(b, 'fr')).map((province) => <option key={province} value={province}>{province}</option>)}</select>
          <label className="sr-only" htmlFor="student-city">Ville des profils</label>
          <select id="student-city" value={studentCity} onChange={(event) => setStudentCity(event.target.value)} disabled={studentCities.length === 0}><option value="">Toutes les villes</option>{studentCities.map((city) => <option key={city} value={city}>{city}</option>)}</select>
          <label className="sr-only" htmlFor="student-institution">Établissement des profils</label>
          <select id="student-institution" value={studentInstitution} onChange={(event) => setStudentInstitution(event.target.value)}><option value="">Tous les établissements</option>{studentInstitutions.map((institution) => <option key={institution} value={institution}>{institution}</option>)}</select>
          <button className="advanced-filter" onClick={() => { setStudentQuery(''); setStudentProvince(''); setStudentCity(''); setStudentInstitution('') }}><X size={15} /> Réinitialiser</button>
        </div>
        <p className="student-result-count" aria-live="polite">{visibleStudents.length} profil{visibleStudents.length > 1 ? 's' : ''} fictif{visibleStudents.length > 1 ? 's' : ''}</p>
        {visibleStudents.length > 0 ? <div className="student-grid">{visibleStudents.map((student) => <article className="student-card" key={student.id}><div className={'org-avatar ' + student.tone}>{student.initials}</div><div className="student-card-body"><strong>{student.name}</strong><span><MapPin size={12} /> {student.city}, {student.province}, RDC</span><span><School size={12} /> {student.institution}</span><span><GraduationCap size={12} /> {student.study}</span><p>{student.goal}</p><button className="detail-link student-message-btn" onClick={() => startConversation(student)}><MessageCircle size={14} /> Écrire un message</button></div></article>)}</div> : <div className="empty-state student-empty-state"><Search size={22} /><strong>Aucun profil fictif trouvé</strong><span>Essaie un autre établissement, domaine ou lieu.</span></div>}
        <DemoNotice text="Ces profils sont inventés. Aucun vrai étudiant ni aucune coordonnée personnelle ne sont affichés." />
      </section>
    </>
  )

  const renderPage = () => {
    if (selectedOpportunity) return renderOpportunityDetail(selectedOpportunity)
    if (missingOpportunity) return <section className="opportunity-detail"><div className="empty-state"><Search size={25} /><strong>Cette fiche n’existe pas ou n’est plus disponible</strong><span>Le lien est peut-être incorrect.</span><button className="search-submit" onClick={() => goTo('Découvrir')}>Voir les opportunités <ArrowRight size={16} /></button></div></section>
    if (activeNav === 'Découvrir') return renderDiscover()
    if (activeNav === 'Emplois & offres') return (
      <PageIntro eyebrow="TROUVE TA PROCHAINE EXPÉRIENCE" title="Emplois & offres" description="Des stages, missions et opportunités professionnelles à explorer en RDC." icon={<BriefcaseBusiness size={22} />}>
        <section className="search-panel compact-search"><div className="search-field"><Search size={19} /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') setQuery(query.trim()) }} placeholder="Métier, compétence ou organisation..." aria-label="Rechercher un emploi, une compétence ou une organisation" /></div><button className="search-submit" onClick={() => setQuery(query.trim())}>Rechercher <ArrowRight size={16} /></button></section>
        <div className="geo-filter-group university-geo-filter" aria-label="Filtrer les offres par localisation">
          <MapPin size={17} aria-hidden="true" />
          <label className="sr-only" htmlFor="job-province">Province</label>
          <select id="job-province" value={selectedProvince} onChange={(event) => { setSelectedProvince(event.target.value); setSelectedCity('') }}>
            <option value="">Toute la RDC</option>
            {provinces.map((province) => <option key={province} value={province}>{province}</option>)}
          </select>
          <label className="sr-only" htmlFor="job-city">Ville</label>
          <select id="job-city" value={selectedCity} onChange={(event) => setSelectedCity(event.target.value)} disabled={!selectedProvince || !(demoCitiesByProvince[selectedProvince]?.length)}>
            <option value="">Toutes les villes</option>
            {(demoCitiesByProvince[selectedProvince] ?? []).map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
          <button className="advanced-filter" onClick={() => { setQuery(''); setSelectedProvince(''); setSelectedCity(''); setJobTag('Tout') }}><X size={15} /> Réinitialiser</button>
        </div>
        <div className="filter-row" role="group" aria-label="Type d’offre">{jobTags.map((item) => <button key={item} aria-pressed={jobTag === item} className={`filter-chip ${jobTag === item ? 'selected' : ''}`} onClick={() => setJobTag(item)}>{item === 'Tout' ? 'Toutes les offres' : item}</button>)}</div>
        <p className="student-result-count" aria-live="polite">{visibleJobs.length} offre{visibleJobs.length > 1 ? 's' : ''} fictive{visibleJobs.length > 1 ? 's' : ''}</p>
        {renderOpportunityCards(visibleJobs, 'Aucune offre trouvée', 'Essaie un autre mot-clé, une autre ville ou réinitialise les filtres.')}
        <DemoNotice text="Les annonces visibles sont des exemples de présentation. Les offres réelles seront ajoutées après mise en place de la publication et de la vérification." />
      </PageIntro>
    )
    if (activeNav === 'Universités') return (
      <PageIntro eyebrow="TON PARCOURS ACADÉMIQUE" title="Espace universités" description="Retrouve les informations universitaires et les opportunités liées à tes études." icon={<GraduationCap size={22} />}>
        <section className="search-panel compact-search"><div className="search-field"><Search size={19} /><input type="search" value={universityQuery} onChange={(e) => setUniversityQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') setUniversityQuery(universityQuery.trim()) }} placeholder="Rechercher une université ou une ville..." aria-label="Rechercher une université ou une ville" /></div><button className="search-submit" onClick={() => setUniversityQuery(universityQuery.trim())}>Rechercher <ArrowRight size={16} /></button></section>
        <div className="geo-filter-group university-geo-filter" aria-label="Filtrer les universités par localisation">
          <MapPin size={17} aria-hidden="true" />
          <label className="sr-only" htmlFor="university-province">Province</label>
          <select id="university-province" value={universityProvince} onChange={(event) => { setUniversityProvince(event.target.value); setUniversityCity('') }}>
            <option value="">Toutes les provinces</option>
            {provinces.map((province) => <option key={province} value={province}>{province}</option>)}
          </select>
          <label className="sr-only" htmlFor="university-city">Ville</label>
          <select id="university-city" value={universityCity} onChange={(event) => setUniversityCity(event.target.value)} disabled={universityCities.length === 0}>
            <option value="">Toutes les villes</option>
            {universityCities.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
          <button className="advanced-filter" onClick={() => { setUniversityQuery(''); setUniversityProvince(''); setUniversityCity('') }}><X size={15} /> Réinitialiser</button>
        </div>
        <div className="demo-data-heading"><span>ÉTABLISSEMENTS EXEMPLES</span><span className="demo-label">DONNÉES FICTIVES</span></div>
        {universityGroups.map(([location, institutions]) => <section className="university-location-group" key={location}><div className="university-group-heading"><MapPin size={15} /><h3>{location}</h3><span>{institutions.length} établissement{institutions.length > 1 ? 's' : ''}</span></div><div className="university-grid">{institutions.map((item) => <article className="university-card" key={item.id}><div className={`org-avatar ${item.tone}`}>{item.initials}</div><div className="university-card-body"><span className="demo-label">EXEMPLE</span><h3>{item.name}</h3><div className="university-meta"><span><GraduationCap size={13} /> {item.domain}</span></div><p>{item.description}</p></div></article>)}</div></section>)}
        {visibleUniversities.length === 0 && <div className="empty-state"><Search size={25} /><strong>Aucun établissement fictif trouvé</strong><span>Essaie une autre ville ou un autre mot-clé.</span></div>}
        <div className="section-heading scholarship-heading"><div><div className="eyebrow muted">OPPORTUNITÉS UNIVERSITAIRES</div><h2>Bourses et programmes</h2><p>Filtrées avec la même recherche et la même localisation.</p></div></div>
        {renderOpportunityCards(visibleScholarships, 'Aucune bourse fictive trouvée', 'Les bourses nationales apparaissent quand aucune province n’est choisie.')}
        <DemoNotice text="Tous les établissements affichés ici sont inventés. Ils servent uniquement à tester l’interface : aucun partenariat ni accréditation n’est affirmé." />
      </PageIntro>
    )
    if (activeNav === 'Messages') return (
      <PageIntro eyebrow="ÉCHANGE EN TOUTE SIMPLICITÉ" title="Messagerie" description="Discute avec les personnes et les organisations depuis NEXORA, sans afficher ton numéro de téléphone." icon={<MessageCircle size={22} />}>
        <div className="messaging-layout">
          <div className="conversation-list"><div className="conversation-search" role="note" aria-label="Recherche de conversation non disponible dans cette démonstration"><Search size={15} /><span>Recherche de conversation (aperçu)</span></div>{conversations.map((item) => <button key={item.id} className={`conversation-item ${currentConversation.id === item.id ? 'chosen' : ''}`} aria-pressed={currentConversation.id === item.id} onClick={() => { setSelectedMessage(item.id); setPhoneWarning('') }}><div className={`org-avatar ${item.tone}`}>{item.initials}</div><div><strong>{item.name}</strong><p>{(sentMessages[item.id] ?? []).slice(-1)[0] ?? item.preview}</p></div><small>{item.time}</small></button>)}</div>
          <div className="chat-panel"><div className="chat-header"><div className={`org-avatar ${currentConversation.tone}`}>{currentConversation.initials}</div><div><strong>{currentConversation.name}</strong><span>Conversation de démonstration · numéros de téléphone masqués</span></div></div><div className="chat-content" role="log" aria-live="polite" aria-relevant="additions">{currentConversation.messages.map((message, index) => <div className="chat-bubble received" key={`r${index}`}>{maskPhoneNumbers(message).text}</div>)}{(sentMessages[currentConversation.id] ?? []).map((message, index) => <div className="chat-bubble sent" key={`s${index}`}>{message}</div>)}<span className="chat-disclaimer">Aperçu local : les messages ne sont pas envoyés ni enregistrés sur un serveur.</span></div>{phoneWarning && <p className="phone-warning" role="status"><ShieldCheck size={14} /> {phoneWarning}</p>}<form className="chat-compose" onSubmit={(e) => { e.preventDefault(); sendMessage() }}><input value={messageText} maxLength={MAX_DEMO_MESSAGE_LENGTH} onChange={(e) => setMessageText(e.target.value)} placeholder="Écris un message de démonstration..." aria-label="Écrire un message de démonstration (1000 caractères maximum)" /><button type="submit" aria-label="Ajouter le message à l’aperçu"><Send size={17} /></button></form></div>
        </div>
        <DemoNotice text="La messagerie est uniquement une maquette interactive. Elle devra être reliée à un système sécurisé avant tout échange réel." />
      </PageIntro>
    )
    if (activeNav === 'Favoris') return <PageIntro eyebrow="TES ANNONCES ENREGISTRÉES" title="Mes favoris" description={`${saved.length} annonce${saved.length > 1 ? 's' : ''} enregistrée${saved.length > 1 ? 's' : ''} dans cet aperçu.`} icon={<Bookmark size={22} />}>{renderOpportunityCards(opportunities.filter((item) => saved.includes(item.id)), 'Tu n’as pas encore de favoris', 'Parcours les annonces et utilise le symbole marque-page pour enregistrer celles que tu souhaites retrouver ici.') }<DemoNotice text="Aperçu de démonstration : tes favoris sont conservés temporairement dans cette page et disparaîtront au rechargement. Aucun compte ni stockage permanent n’est actif." /></PageIntro>
    if (activeNav === 'Mon profil') return (
      <PageIntro eyebrow="TON ESPACE PERSONNEL" title="Mon profil étudiant" description="Un profil simple pour présenter ton parcours et recevoir des opportunités pertinentes." icon={<UserRound size={22} />}>
        {profile && !profileEditing ? (
          <div className="profile-panel"><div className="profile-cover"><div className="profile-avatar-large">{profile.displayName.charAt(0).toLocaleUpperCase('fr')}</div></div><div className="profile-details"><div><h3>{profile.displayName}</h3><p>Ton profil simple, visible uniquement dans cet aperçu.</p></div><div className="profile-fields"><div><span>Ville et province</span><strong>{profile.city}, {profile.province}</strong></div><div><span>Université ou établissement</span><strong>{profile.institution || 'Non renseigné'}</strong></div><div><span>Domaine ou filière</span><strong>{profile.study}</strong></div><div><span>Ce que tu recherches</span><strong>{profile.goal}</strong></div></div><p className="profile-simple-note">Aucun CV, aucun document et aucun numéro de téléphone ne sont demandés ni affichés.</p><button className="search-submit" onClick={() => { setProfileErrors({}); setProfileEditing(true) }}><PenLine size={16} /> Modifier mon profil</button></div></div>
        ) : (
          <div className="profile-panel"><div className="profile-cover"><div className="profile-avatar-large">É</div></div><div className="profile-details"><div><h3>{profile ? 'Modifier mon profil' : 'Créer mon profil simple'}</h3><p>Cinq informations suffisent. Aucun CV ni document à téléverser.</p></div>
            <form className="publish-form profile-form" noValidate onSubmit={(e) => { e.preventDefault(); saveProfile(e.currentTarget) }}>
              <label htmlFor="profile-name">Nom affiché<input id="profile-name" name="displayName" defaultValue={profile?.displayName} maxLength={40} autoComplete="nickname" aria-invalid={Boolean(profileErrors.displayName)} aria-describedby="profile-name-error" placeholder="Ex. Amina K." /></label>{profileErrors.displayName && <span id="profile-name-error" className="field-error">{profileErrors.displayName}</span>}
              <label htmlFor="profile-province">Province<select id="profile-province" name="province" defaultValue={profile?.province ?? ''} aria-invalid={Boolean(profileErrors.province)} aria-describedby="profile-province-error"><option value="">Choisir une province</option>{provinces.map((province) => <option key={province} value={province}>{province}</option>)}</select></label>{profileErrors.province && <span id="profile-province-error" className="field-error">{profileErrors.province}</span>}
              <label htmlFor="profile-city">Ville<input id="profile-city" name="city" defaultValue={profile?.city} maxLength={60} aria-invalid={Boolean(profileErrors.city)} aria-describedby="profile-city-error" placeholder="Ex. Goma" /></label>{profileErrors.city && <span id="profile-city-error" className="field-error">{profileErrors.city}</span>}
              <label htmlFor="profile-institution">Université ou établissement (facultatif)<input id="profile-institution" name="institution" defaultValue={profile?.institution} maxLength={80} aria-invalid={Boolean(profileErrors.institution)} aria-describedby="profile-institution-error" placeholder="Ex. Université Démo de Kinshasa" /></label>{profileErrors.institution && <span id="profile-institution-error" className="field-error">{profileErrors.institution}</span>}
              <label htmlFor="profile-study">Domaine ou filière<input id="profile-study" name="study" defaultValue={profile?.study} maxLength={60} aria-invalid={Boolean(profileErrors.study)} aria-describedby="profile-study-error" placeholder="Ex. Informatique" /></label>{profileErrors.study && <span id="profile-study-error" className="field-error">{profileErrors.study}</span>}
              <label htmlFor="profile-goal">Ce que tu recherches<select id="profile-goal" name="goal" defaultValue={profile?.goal ?? ''} aria-invalid={Boolean(profileErrors.goal)} aria-describedby="profile-goal-error"><option value="">Choisir</option>{PROFILE_GOALS.map((goal) => <option key={goal} value={goal}>{goal}</option>)}</select></label>{profileErrors.goal && <span id="profile-goal-error" className="field-error">{profileErrors.goal}</span>}
              <p className="publish-form-hint">N’indique pas de numéro de téléphone : il serait refusé. <button type="button" className="inline-link" onClick={() => openAccount('register')}>Créer mon compte (démo)</button></p>
              <div className="profile-form-actions"><button className="search-submit modal-ok" type="submit">{profile ? 'Enregistrer' : 'Créer mon profil'} <ArrowRight size={16} /></button>{profile && <button type="button" className="advanced-filter" onClick={() => { setProfileErrors({}); setProfileEditing(false) }}>Annuler</button>}</div>
            </form>
          </div></div>
        )}
        <DemoNotice text="Profil de démonstration : il reste dans cette page et disparaît au rechargement. Aucune donnée n’est envoyée à un serveur." />
      </PageIntro>
    )
    return <PageIntro eyebrow="CENTRE D’ASSISTANCE" title="Comment pouvons-nous t’aider ?" description="Les réponses et le support NEXORA seront disponibles ici." icon={<CircleHelp size={22} />}><div className="university-empty"><div className="university-illustration"><ShieldCheck size={35} /></div><h3>Un espace d’aide en préparation</h3><p>Tu pourras retrouver les règles de sécurité, les conseils pour repérer les annonces fiables et les moyens de signaler un problème.</p><span className="support-link"><Mail size={15} /> Support bientôt disponible</span></div></PageIntro>
  }

  return (
    <div className="app-shell">
      <aside id="main-navigation" className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <button className="brand brand-button" onClick={() => goTo('Découvrir')}><span className="brand-mark">N</span><span>NEXORA<span className="brand-dot">.</span></span></button>
        <div className="side-label">ESPACE PRINCIPAL</div>
        <nav className="side-nav" aria-label="Navigation principale">{navItems.map(({ label, icon: Icon }) => <button key={label} aria-current={activeNav === label ? 'page' : undefined} className={`nav-link ${activeNav === label ? 'active' : ''}`} onClick={() => goTo(label)}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></button>)}</nav>
        <div className="side-label explore-label">MON ESPACE</div>
        <button aria-current={activeNav === 'Favoris' ? 'page' : undefined} className={`nav-link ${activeNav === 'Favoris' ? 'active' : ''}`} onClick={() => goTo('Favoris')}><Bookmark size={18} /><span>Mes favoris</span>{saved.length > 0 && <span className="nav-count">{saved.length}</span>}</button>
        <button aria-current={activeNav === 'Mon profil' ? 'page' : undefined} className={`nav-link ${activeNav === 'Mon profil' ? 'active' : ''}`} onClick={() => goTo('Mon profil')}><Users size={18} /><span>Mon profil</span></button>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18} /></div><strong>Besoin d’aide ?</strong><p>On est là pour t’accompagner dans tes démarches.</p><button onClick={() => goTo('Centre d’aide')}>Centre d’aide <ArrowRight size={14} /></button></div><button className="profile-mini profile-mini-button" onClick={() => openAccount('login')}><div className="avatar">{profile ? profile.displayName.charAt(0).toLocaleUpperCase('fr') : 'É'}</div><div><strong>{profile ? profile.displayName : 'Ton espace étudiant'}</strong><span>Compte non connecté</span></div><ChevronDown size={16} /></button></div>
      </aside>
      {mobileMenu && <button className="mobile-backdrop" aria-label="Fermer le menu" onClick={() => setMobileMenu(false)} />}
      <main className="main-area">
        <header className="topbar"><button className="mobile-menu-btn icon-btn" aria-label={mobileMenu ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={mobileMenu} aria-controls="main-navigation" onClick={() => setMobileMenu((open) => !open)}><Menu size={21} /></button><div className="breadcrumb">Espace étudiant <span>/</span> <strong>{selectedOpportunity || missingOpportunity ? 'Fiche détaillée' : activeNav}</strong></div><div className="top-actions"><div className="location-pill"><MapPin size={15} /> Toute la RDC</div><div className="notifications-wrapper"><button className="icon-btn notification-btn" aria-label={unreadCount > 0 ? `Notifications : ${unreadCount} non lue${unreadCount > 1 ? 's' : ''}` : 'Notifications'} aria-expanded={notificationsOpen} aria-controls="notifications-panel" onClick={() => setNotificationsOpen((open) => !open)}><Bell size={19} />{unreadCount > 0 && <span className="notification-count" aria-hidden="true">{unreadCount}</span>}</button>{notificationsOpen && <div id="notifications-panel" className="notifications-panel" role="region" aria-label="Notifications"><div className="notifications-head"><strong>Notifications</strong><button type="button" onClick={() => setNotifications(markAllNotificationsRead)} disabled={unreadCount === 0}><CheckCheck size={14} /> Tout marquer comme lu</button></div>{notifications.length === 0 ? <p className="notifications-empty">Aucune notification pour le moment.</p> : <ul>{notifications.map((item) => <li key={item.id}><button type="button" className={item.read ? 'is-read' : ''} onClick={() => openNotification(item)}>{!item.read && <span className="unread-dot" aria-label="Non lue" />}<span>{item.text}</span></button></li>)}</ul>}<p className="notifications-note">Notifications locales de démonstration, sans envoi par SMS ni e-mail.</p></div>}</div><button className="icon-btn help-top-btn" aria-label="Ouvrir le centre d’aide" onClick={() => goTo('Centre d’aide')}><CircleHelp size={19} /></button><button className="account-button" onClick={() => openAccount('login')}><LogIn size={15} /> Connexion</button></div></header>
        <div className="page-content"><p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{savedFeedback}</p>{toast && <div className="toast" aria-hidden="true">{toast}</div>}{renderPage()}<footer className="footer"><span>© 2026 NEXORA</span><span>Les opportunités étudiantes en RDC.</span><span>Contact bientôt disponible</span></footer></div>
      </main>
      {showPublish && <div className="modal-backdrop" onClick={() => setShowPublish(false)}><div className="publish-modal publish-form-modal" role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="publish-modal-title" onClick={(e) => e.stopPropagation()}><button type="button" className="modal-close" onClick={() => setShowPublish(false)} aria-label="Fermer"><X size={20} /></button><div className="modal-symbol"><Plus size={23} /></div><h2 id="publish-modal-title">Préparer une annonce</h2><p>Teste les champs et leur validation. Cette maquette ne publie rien : aucune donnée n'est envoyée ni enregistrée.</p><form className="publish-form" onSubmit={(e) => { e.preventDefault(); setPublishFeedback('Vérification réussie : ton brouillon est complet dans ce formulaire. Il n’a pas été publié ni enregistré.') }}><label htmlFor="publish-direction">Que veux-tu faire ?<select id="publish-direction" name="direction" required value={publishDirection} onChange={(event) => setPublishDirection(event.target.value)}><option value="propose">Je propose une opportunité</option><option value="search">Je recherche une opportunité ou un service</option></select></label><label htmlFor="publish-category">Catégorie<select id="publish-category" name="category" required value={publishCategory} onChange={(event) => { setPublishCategory(event.target.value); setPublishSubcategory('') }}>{OPPORTUNITY_CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label><label htmlFor="publish-subcategory">Précision<select id="publish-subcategory" name="subcategory" required value={publishSubcategory} onChange={(event) => setPublishSubcategory(event.target.value)}><option value="">Choisir une précision</option>{OPPORTUNITY_CATEGORIES.find((item) => item.id === publishCategory)?.subcategories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label htmlFor="publish-title">Titre<input id="publish-title" name="title" required minLength={5} maxLength={90} placeholder="Ex. Recherche d'un vendeur à temps partiel" /></label><label htmlFor="publish-organization">Organisation ou nom public<input id="publish-organization" name="organization" required minLength={2} maxLength={80} placeholder="Nom de l'organisation ou du publieur" /></label><label htmlFor="publish-location">Ville et province<input id="publish-location" name="location" required minLength={2} maxLength={100} placeholder="Ex. Goma, Nord-Kivu" /></label><label htmlFor="publish-description">Description<textarea id="publish-description" name="description" required minLength={30} maxLength={1200} rows={4} placeholder="Décris les missions, le besoin, les critères et les informations utiles (30 caractères minimum)." /></label><p className="publish-form-hint">Ne saisis pas de numéro privé, de pièce d'identité ou de donnée personnelle dans cette démonstration.</p><button className="search-submit modal-ok" type="submit">Vérifier le brouillon (démo) <ArrowRight size={16} /></button>{publishFeedback && <p className="form-feedback" role="status">{publishFeedback}</p>}</form><p className="form-disclaimer">La publication réelle nécessitera un compte, une vérification de l'organisateur et une modération avant diffusion.</p></div></div>}{showAccount && <div className="modal-backdrop" onClick={() => setShowAccount(false)}><div className="publish-modal account-modal" role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="account-modal-title" onClick={(e) => e.stopPropagation()}><button type="button" className="modal-close" onClick={() => setShowAccount(false)} aria-label="Fermer"><X size={20} /></button><div className="modal-symbol"><LockKeyhole size={22} /></div><h2 id="account-modal-title">{accountMode === 'login' ? 'Content de te revoir' : 'Rejoins NEXORA'}</h2><p>{accountMode === 'login' ? 'Connecte-toi pour retrouver ton espace étudiant.' : 'Crée ton accès avec seulement ton e-mail et un mot de passe. Tu pourras compléter ton profil plus tard, si tu le souhaites.'}</p><form className="account-form" aria-describedby="account-form-disclaimer" onSubmit={(e) => { e.preventDefault(); setAccountFeedback('Démonstration uniquement : aucune connexion ni inscription n’a été effectuée.') }}><label>Adresse e-mail<input type="email" name="email" autoComplete="email" required placeholder="exemple@email.com" /></label><label>Mot de passe<input type="password" name="password" autoComplete={accountMode === 'login' ? 'current-password' : 'new-password'} required minLength={8} placeholder="Au moins 8 caractères" /></label>{accountMode === 'register' && <p className="form-hint">C’est tout pour commencer. La ville, la province, la filière et ton objectif pourront être ajoutés après la création du compte. Aucun CV ni document n’est demandé.</p>}<button className="search-submit modal-ok" type="submit">Tester le formulaire (démo) <ArrowRight size={16} /></button>{accountFeedback && <p className="form-feedback" role="status">{accountFeedback}</p>}</form><div className="account-switch">{accountMode === 'login' ? 'Pas encore de compte ?' : 'Tu as déjà un compte ?'} <button type="button" onClick={() => { setAccountMode(accountMode === 'login' ? 'register' : 'login'); setAccountFeedback('') }}>{accountMode === 'login' ? 'Créer un compte' : 'Se connecter'}</button></div><p id="account-form-disclaimer" className="form-disclaimer">Formulaire de démonstration uniquement : aucune connexion ni inscription réelle n’est effectuée.</p></div></div>}
    </div>
  )
}

function PageIntro({ eyebrow, title, description, icon, children }: { eyebrow: string; title: string; description: string; icon: ReactNode; children: ReactNode }) {
  return <><section className="page-intro"><div className="page-intro-icon">{icon}</div><div><div className="eyebrow muted">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div></section>{children}</>
}

function DemoNotice({ text }: { text: string }) {
  return <div className="demo-notice"><ShieldCheck size={17} /><span>{text}</span></div>
}

export default App
