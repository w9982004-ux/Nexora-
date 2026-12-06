import { useMemo, useState } from 'react'
import {
  ArrowRight, Bell, Bookmark, BriefcaseBusiness, Building2, ChevronDown,
  CircleHelp, Compass, GraduationCap, MapPin, Menu, MessageCircle,
  Search, SlidersHorizontal, Sparkles, Users, X, Plus, Clock3,
} from 'lucide-react'

type Opportunity = {
  id: number
  type: 'Emploi' | 'Université'
  title: string
  organization: string
  location: string
  description: string
  tag: string
  date: string
  initials: string
  tone: string
}

const opportunities: Opportunity[] = [
  {
    id: 1, type: 'Emploi', title: 'Assistant(e) administratif(ve) à temps partiel',
    organization: 'Kivu Innovation Hub', location: 'Gombe, Kinshasa',
    description: 'Une opportunité pour un étudiant organisé qui souhaite apprendre tout en poursuivant ses études.',
    tag: 'Temps partiel', date: 'Publié récemment', initials: 'KH', tone: 'lavender',
  },
  {
    id: 2, type: 'Université', title: 'Bourse d’excellence — année académique 2026–2027',
    organization: 'Programme Avenir RDC', location: 'Kinshasa · Candidature nationale',
    description: 'Un programme d’accompagnement destiné aux étudiants motivés de plusieurs filières.',
    tag: 'Bourse', date: 'Il y a 2 jours', initials: 'AR', tone: 'mint',
  },
  {
    id: 3, type: 'Emploi', title: 'Stage en communication digitale',
    organization: 'Studio Mosaïque', location: 'Lingwala, Kinshasa',
    description: 'Participe à des projets créatifs et développe tes compétences en communication.',
    tag: 'Stage', date: 'Il y a 3 jours', initials: 'SM', tone: 'peach',
  },
]

const navItems = [
  { label: 'Découvrir', icon: Compass },
  { label: 'Emplois & offres', icon: BriefcaseBusiness },
  { label: 'Universités', icon: GraduationCap },
  { label: 'Messages', icon: MessageCircle },
]

function App() {
  const [activeNav, setActiveNav] = useState('Découvrir')
  const [category, setCategory] = useState('Tout')
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState<number[]>([])
  const [showPublish, setShowPublish] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)

  const visibleOpportunities = useMemo(() => opportunities.filter((item) => {
    const matchesCategory = category === 'Tout' || item.type === category
    const searchText = `${item.title} ${item.organization} ${item.location} ${item.description}`.toLowerCase()
    return matchesCategory && searchText.includes(query.toLowerCase())
  }), [category, query])

  const toggleSaved = (id: number) => {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#" onClick={() => setActiveNav('Découvrir')}>
          <span className="brand-mark">N</span><span>NEXORA<span className="brand-dot">.</span></span>
        </a>
        <div className="side-label">ESPACE PRINCIPAL</div>
        <nav className="side-nav">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-link ${activeNav === label ? 'active' : ''}`} onClick={() => { setActiveNav(label); setMobileMenu(false) }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === 'Messages' && <span className="nav-count">2</span>}
            </button>
          ))}
        </nav>
        <div className="side-label explore-label">MON ESPACE</div>
        <button className="nav-link" onClick={() => setActiveNav('Favoris')}><Bookmark size={18} /><span>Mes favoris</span></button>
        <button className="nav-link" onClick={() => setActiveNav('Mon profil')}><Users size={18} /><span>Mon profil</span></button>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={18} /></div>
            <strong>Besoin d’aide ?</strong>
            <p>On est là pour t’accompagner dans tes démarches.</p>
            <button onClick={() => setActiveNav('Centre d’aide')}>Centre d’aide <ArrowRight size={14} /></button>
          </div>
          <div className="profile-mini">
            <div className="avatar">É</div>
            <div><strong>Ton espace étudiant</strong><span>Compte de démonstration</span></div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      {mobileMenu && <button className="mobile-backdrop" aria-label="Fermer le menu" onClick={() => setMobileMenu(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu-btn icon-btn" aria-label="Ouvrir le menu" onClick={() => setMobileMenu(true)}><Menu size={21} /></button>
          <div className="breadcrumb">Espace étudiant <span>/</span> <strong>{activeNav}</strong></div>
          <div className="top-actions">
            <button className="location-pill"><MapPin size={15} /> Kinshasa, RDC <ChevronDown size={14} /></button>
            <button className="icon-btn notification-btn" aria-label="Notifications"><Bell size={19} /><i /></button>
            <div className="avatar top-avatar">É</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><Sparkles size={14} /> TON AVENIR COMMENCE ICI</div>
              <h1>Chaque opportunité<br className="desktop-break" /> est un <span>nouveau départ.</span></h1>
              <p className="welcome-copy">Découvre des offres, des stages et des opportunités universitaires près de toi, partout en RDC.</p>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
              <div className="art-card"><GraduationCap size={35} /><span>Ton prochain<br />chapitre</span></div>
              <div className="art-star star-one">✦</div><div className="art-star star-two">✧</div>
            </div>
          </section>

          <section className="search-panel">
            <div className="search-field"><Search size={19} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Que recherches-tu aujourd’hui ?" aria-label="Rechercher une opportunité" /></div>
            <div className="search-divider" />
            <button className="filter-location"><MapPin size={17} /><span>Partout en RDC</span><ChevronDown size={15} /></button>
            <button className="search-submit" onClick={() => setActiveNav('Résultats')}>Rechercher <ArrowRight size={16} /></button>
          </section>

          <section className="stats-row">
            <div className="stat-item"><span className="stat-icon purple"><BriefcaseBusiness size={17} /></span><div><strong>Emplois & stages</strong><small>Explore de nouvelles expériences</small></div></div>
            <div className="stat-item"><span className="stat-icon green"><GraduationCap size={18} /></span><div><strong>Vie universitaire</strong><small>Bourses, formations et campus</small></div></div>
            <div className="stat-item"><span className="stat-icon orange"><MapPin size={17} /></span><div><strong>Près de chez toi</strong><small>Des offres selon ta ville</small></div></div>
          </section>

          <div className="section-heading">
            <div><div className="eyebrow muted">À NE PAS MANQUER</div><h2>Les opportunités du moment</h2><p>Des pistes pour avancer, apprendre et construire ton parcours.</p></div>
            <button className="text-link" onClick={() => setCategory('Tout')}>Tout explorer <ArrowRight size={16} /></button>
          </div>

          <div className="filter-row">
            {['Tout', 'Emploi', 'Université'].map((item) => <button key={item} className={`filter-chip ${category === item ? 'selected' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}
            <button className="advanced-filter"><SlidersHorizontal size={15} /> Filtres</button>
          </div>

          <section className="opportunity-list">
            {visibleOpportunities.map((item) => (
              <article className="opportunity-card" key={item.id}>
                <div className={`org-avatar ${item.tone}`}>{item.initials}</div>
                <div className="opportunity-body">
                  <div className="card-meta"><span className={`type-tag ${item.type === 'Emploi' ? 'job-tag' : 'uni-tag'}`}>{item.type}</span><span className="posted"><Clock3 size={12} /> {item.date}</span></div>
                  <h3>{item.title}</h3>
                  <div className="org-name"><Building2 size={14} /> {item.organization}</div>
                  <p>{item.description}</p>
                  <div className="card-footer"><span className="location-text"><MapPin size={13} /> {item.location}</span><span className="opportunity-tag">{item.tag}</span></div>
                </div>
                <button className={`save-btn ${saved.includes(item.id) ? 'is-saved' : ''}`} onClick={() => toggleSaved(item.id)} aria-label="Ajouter aux favoris"><Bookmark size={18} fill={saved.includes(item.id) ? 'currentColor' : 'none'} /></button>
              </article>
            ))}
            {visibleOpportunities.length === 0 && <div className="empty-state"><Search size={25} /><strong>Aucun résultat pour le moment</strong><span>Essaie un autre mot-clé ou une autre catégorie.</span></div>}
          </section>

          <section className="publish-banner">
            <div className="publish-icon"><Plus size={23} /></div>
            <div><strong>Tu connais une opportunité à partager ?</strong><p>Aide d’autres étudiants à découvrir de nouvelles possibilités.</p></div>
            <button onClick={() => setShowPublish(true)}>Publier une annonce <ArrowRight size={16} /></button>
          </section>

          <footer className="footer"><span>© 2026 NEXORA</span><span>Les opportunités étudiantes en RDC.</span><a href="mailto:contact@nexora.cd">Nous contacter</a></footer>
        </div>
      </main>

      {showPublish && <div className="modal-backdrop" onClick={() => setShowPublish(false)}><div className="publish-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setShowPublish(false)} aria-label="Fermer"><X size={20} /></button><div className="modal-symbol"><Plus size={23} /></div><h2>Partager une opportunité</h2><p>La publication d’annonces sera activée avec les comptes et la vérification NEXORA. Cette première version sert à préparer l’interface.</p><button className="search-submit modal-ok" onClick={() => setShowPublish(false)}>J’ai compris</button></div></div>}
    </div>
  )
}

export default App