import { ArrowRight, BriefcaseBusiness, CalendarDays, GraduationCap, Handshake, Home, MapPin, Plus, Search, ShieldCheck, Sparkles, Store, Award } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { Opportunity } from '../data/demoContent'
import { provinces } from '../data/demoContent'
import { typesForPage } from '../publicationTypes.js'
import { OpportunityCards } from '../components/OpportunityCards'

export const CATEGORY_PAGES: { page: string; description: string; icon: ReactNode; tone: string }[] = [
  { page: 'Emplois et stages', description: 'Petits boulots, emplois, stages', icon: <BriefcaseBusiness size={19} />, tone: 'purple' },
  { page: 'Universités et formations', description: 'Établissements, formations, orientation', icon: <GraduationCap size={19} />, tone: 'green' },
  { page: 'Bourses', description: 'Bourses et aides aux études', icon: <Award size={19} />, tone: 'green' },
  { page: 'Services et ventes', description: 'Prestations et produits', icon: <Store size={19} />, tone: 'orange' },
  { page: 'Locations', description: 'Logements, équipements, salles', icon: <Home size={19} />, tone: 'orange' },
  { page: 'Partenariats et projets', description: 'Partenaires et collaborations', icon: <Handshake size={19} />, tone: 'purple' },
  { page: 'Événements', description: 'Ateliers, conférences, rencontres', icon: <CalendarDays size={19} />, tone: 'green' },
]

type Props = {
  items: Opportunity[]
  saved: number[]
  goTo: (page: string) => void
  onSearch: (query: string, province: string) => void
  onOpen: (id: number) => void
  onToggleSaved: (id: number) => void
  onPublish: () => void
}

export function HomePage({ items, saved, goTo, onSearch, onOpen, onToggleSaved, onPublish }: Props) {
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('')
  const latest = [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3)

  return (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><Sparkles size={14} aria-hidden="true" /> OPPORTUNITÉS EN RDC</div>
          <h1>Chaque opportunité<br className="desktop-break" /> est un <span>nouveau départ.</span></h1>
          <p className="welcome-copy">Propose ou recherche un emploi, un stage, une bourse, un service, une location, un partenariat ou un événement, partout en RDC.</p>
          <p className="guest-access-note">Tu peux parcourir les annonces sans compte. Un compte sera nécessaire pour publier ou utiliser les services personnels.</p>
        </div>
        <div className="welcome-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-card"><GraduationCap size={35} /><span>Ton prochain<br />chapitre</span></div><div className="art-star star-one">✦</div><div className="art-star star-two">✧</div></div>
      </section>
      <form className="search-panel" role="search" onSubmit={(event) => { event.preventDefault(); onSearch(query.trim(), province) }}>
        <label className="search-field" htmlFor="home-query"><Search size={19} aria-hidden="true" /><span className="sr-only">Que recherches-tu ?</span><input id="home-query" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Que recherches-tu aujourd’hui ?" autoComplete="off" /></label>
        <div className="search-divider" />
        <div className="geo-filter-group"><MapPin size={17} aria-hidden="true" /><label className="sr-only" htmlFor="home-province">Province</label><select id="home-province" value={province} onChange={(event) => setProvince(event.target.value)}><option value="">Toute la RDC</option>{provinces.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>
        <button className="search-submit" type="submit">Rechercher <ArrowRight size={16} aria-hidden="true" /></button>
      </form>
      <div className="section-heading"><div><div className="eyebrow muted">PARCOURIR</div><h2>Les rubriques</h2></div><button type="button" className="text-link visible-link" onClick={() => goTo('Découvrir')}>Tout découvrir <ArrowRight size={16} aria-hidden="true" /></button></div>
      <nav className="category-grid" aria-label="Rubriques">
        {CATEGORY_PAGES.map((item) => {
          const count = items.filter((entry) => typesForPage(item.page).includes(entry.kind)).length
          return <button type="button" className="category-tile" key={item.page} onClick={() => goTo(item.page)}><span className={`stat-icon ${item.tone}`} aria-hidden="true">{item.icon}</span><span className="category-tile-text"><strong>{item.page}</strong><small>{item.description}</small></span><span className="category-count">{count} exemple{count > 1 ? 's' : ''}</span></button>
        })}
      </nav>
      <div className="section-heading home-latest"><div><div className="eyebrow muted">À NE PAS MANQUER</div><h2>Dernières annonces</h2><p>Exemples fictifs pour découvrir la présentation.</p></div><span className="demo-label">CONTENU FICTIF</span></div>
      <OpportunityCards items={latest} saved={saved} onOpen={onOpen} onToggleSaved={onToggleSaved} />
      <section className="publish-banner"><div className="publish-icon" aria-hidden="true"><Plus size={23} /></div><div><strong>Tu as une opportunité à partager ?</strong><p>Prépare ton annonce : emploi, service, vente, location, événement…</p></div><button type="button" onClick={onPublish}>Publier une annonce <ArrowRight size={16} aria-hidden="true" /></button></section>
      <section className="safety-card"><ShieldCheck size={20} aria-hidden="true" /><div><strong>Reste prudent</strong><p>Aucun frais ne doit être demandé pour accéder à un emploi. Ne transmets pas de pièce d’identité avant d’avoir vérifié le publieur.</p></div><button type="button" className="text-link visible-link" onClick={() => goTo('Aide et FAQ')}>Conseils de sécurité <ArrowRight size={14} aria-hidden="true" /></button></section>
    </>
  )
}
