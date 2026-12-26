import { ArrowRight, MapPin, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Opportunity } from '../data/demoContent'
import { citiesFor, provinces } from '../data/demoContent'
import { filterOpportunityListings, listingInstitutions } from '../opportunityDirectory.js'
import { OPPORTUNITY_CATEGORIES } from '../opportunityTaxonomy.js'
import { todayIso } from '../publicationStatus.js'
import { PUBLICATION_TYPES } from '../publicationTypes.js'
import { OpportunityCards } from './OpportunityCards'

export type ListingFilters = { query: string; kind: string; categoryId: string; province: string; city: string; institution: string; includeExpired: boolean }
export const EMPTY_FILTERS: ListingFilters = { query: '', kind: 'Tout', categoryId: '', province: '', city: '', institution: '', includeExpired: false }

type Props = {
  id: string
  items: Opportunity[]
  /** Types visibles sur cette page ; vide = tous les types. */
  kinds: string[]
  filters: ListingFilters
  onChange: (next: ListingFilters) => void
  saved: number[]
  onOpen: (id: number) => void
  onToggleSaved: (id: number) => void
  placeholder?: string
  resultLabel?: [string, string]
}

export function countActiveFilters(filters: ListingFilters) {
  return [filters.query.trim() !== '', filters.kind !== 'Tout', filters.categoryId !== '', filters.province !== '', filters.city !== '', filters.institution !== '', filters.includeExpired].filter(Boolean).length
}

export function ListingBrowser({ id, items, kinds, filters, onChange, saved, onOpen, onToggleSaved, placeholder = 'Mot-clé, organisation, établissement, ville…', resultLabel = ['annonce vérifiée', 'annonces vérifiées'] }: Props) {
  const [moreOpen, setMoreOpen] = useState(filters.institution !== '' || filters.includeExpired || filters.categoryId !== '')
  const today = todayIso()
  const pageItems = useMemo(() => items.filter((item) => kinds.length === 0 || kinds.includes(item.kind)), [items, kinds])
  const categoryOptions = OPPORTUNITY_CATEGORIES.filter((category) => pageItems.some((item) => item.category === category.id) || kinds.length === 0)
  const typeOptions = PUBLICATION_TYPES.filter((type) => (kinds.length === 0 || kinds.includes(type.id)) && (!filters.categoryId || type.category === filters.categoryId))
  const institutions = listingInstitutions(pageItems)
  const results = useMemo(() => filterOpportunityListings(items, { kinds, kind: filters.kind, categoryId: filters.categoryId || undefined, query: filters.query, province: filters.province, city: filters.city, institution: filters.institution, includeExpired: filters.includeExpired, today }), [items, kinds, filters, today])
  const hiddenExpired = filters.includeExpired ? 0 : filterOpportunityListings(items, { kinds, kind: filters.kind, categoryId: filters.categoryId || undefined, query: filters.query, province: filters.province, city: filters.city, institution: filters.institution, includeExpired: true, today }).length - results.length
  const cities = citiesFor(filters.province)
  const activeCount = countActiveFilters(filters)
  const reset = () => onChange(EMPTY_FILTERS)
  const set = (patch: Partial<ListingFilters>) => onChange({ ...filters, ...patch })
  const showCategory = kinds.length === 0

  return (
    <>
      <form className="search-panel compact-search" role="search" onSubmit={(event) => { event.preventDefault(); set({ query: filters.query.trim() }) }}>
        <label className="search-field" htmlFor={`${id}-query`}><Search size={19} aria-hidden="true" /><span className="sr-only">Rechercher par mot-clé</span><input id={`${id}-query`} type="search" value={filters.query} onChange={(event) => set({ query: event.target.value })} placeholder={placeholder} autoComplete="off" /></label>
        <button className="search-submit" type="submit">Rechercher <ArrowRight size={16} aria-hidden="true" /></button>
      </form>
      <div className="filter-bar" role="group" aria-label="Filtres">
        <div className="geo-filter-group">
          <MapPin size={17} aria-hidden="true" />
          <label className="sr-only" htmlFor={`${id}-province`}>Province</label>
          <select id={`${id}-province`} value={filters.province} onChange={(event) => set({ province: event.target.value, city: '' })}>
            <option value="">Toute la RDC</option>
            {provinces.map((province) => <option key={province} value={province}>{province}</option>)}
          </select>
          <label className="sr-only" htmlFor={`${id}-city`}>Ville</label>
          <select id={`${id}-city`} value={filters.city} onChange={(event) => set({ city: event.target.value })} disabled={!filters.province}>
            <option value="">{filters.province ? 'Toutes les villes' : 'Choisis une province'}</option>
            {cities.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>
        <button type="button" className={`advanced-filter ${moreOpen ? 'is-open' : ''}`} aria-expanded={moreOpen} aria-controls={`${id}-more`} onClick={() => setMoreOpen((open) => !open)}><SlidersHorizontal size={15} aria-hidden="true" /> Plus de filtres</button>
        <button type="button" className="advanced-filter" onClick={reset} disabled={activeCount === 0}><X size={15} aria-hidden="true" /> Réinitialiser{activeCount > 0 ? ` (${activeCount})` : ''}</button>
      </div>
      {moreOpen && (
        <div className="more-filters" id={`${id}-more`}>
          {showCategory && <label htmlFor={`${id}-category`}>Catégorie<select id={`${id}-category`} value={filters.categoryId} onChange={(event) => set({ categoryId: event.target.value, kind: 'Tout' })}><option value="">Toutes les catégories</option>{categoryOptions.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}</select></label>}
          <label htmlFor={`${id}-institution`}>Université ou établissement<select id={`${id}-institution`} value={filters.institution} onChange={(event) => set({ institution: event.target.value })} disabled={institutions.length === 0}><option value="">{institutions.length === 0 ? 'Aucun établissement cité ici' : 'Tous les établissements'}</option>{institutions.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
          <label className="check-label" htmlFor={`${id}-expired`}><input id={`${id}-expired`} type="checkbox" checked={filters.includeExpired} onChange={(event) => set({ includeExpired: event.target.checked })} /> Afficher aussi les annonces expirées</label>
        </div>
      )}
      {typeOptions.length > 1 && (
        <div className="filter-row chip-scroller" role="group" aria-label="Type d’opportunité">
          {['Tout', ...typeOptions.map((type) => type.id)].map((value) => {
            const label = value === 'Tout' ? 'Tous les types' : typeOptions.find((type) => type.id === value)?.label
            return <button type="button" key={value} aria-pressed={filters.kind === value} className={`filter-chip ${filters.kind === value ? 'selected' : ''}`} onClick={() => set({ kind: value })}>{label}</button>
          })}
        </div>
      )}
      <p className="student-result-count" aria-live="polite">{results.length} {results.length > 1 ? resultLabel[1] : resultLabel[0]}{hiddenExpired > 0 && <> · <button type="button" className="inline-link" onClick={() => { setMoreOpen(true); set({ includeExpired: true }) }}>{hiddenExpired} expirée{hiddenExpired > 1 ? 's' : ''} masquée{hiddenExpired > 1 ? 's' : ''}</button></>}</p>
      <OpportunityCards
        items={results}
        saved={saved}
        onOpen={onOpen}
        onToggleSaved={onToggleSaved}
        emptyTitle={pageItems.length > 0 ? 'Aucune annonce ne correspond à ta recherche' : 'Aucune annonce dans cette rubrique pour le moment'}
        emptyDescription={activeCount > 0 ? 'Essaie un autre mot-clé (avec ou sans accents), une autre province ou retire un filtre.' : 'Les annonces réelles apparaîtront ici après la mise en place de la publication et de la vérification.'}
        emptyAction={activeCount > 0 ? <button type="button" className="search-submit" onClick={reset}><X size={15} aria-hidden="true" /> Réinitialiser les filtres</button> : undefined}
      />
    </>
  )
}
