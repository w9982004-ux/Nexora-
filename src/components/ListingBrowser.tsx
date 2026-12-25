import { ArrowRight, MapPin, Search, X } from 'lucide-react'
import { useMemo } from 'react'
import type { Opportunity } from '../data/demoContent'
import { demoCitiesByProvince, provinces } from '../data/demoContent'
import { filterOpportunityListings } from '../opportunityDirectory.js'
import { PUBLICATION_TYPES } from '../publicationTypes.js'
import { OpportunityCards } from './OpportunityCards'

export type ListingFilters = { query: string; kind: string; province: string; city: string }
export const EMPTY_FILTERS: ListingFilters = { query: '', kind: 'Tout', province: '', city: '' }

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

export function ListingBrowser({ id, items, kinds, filters, onChange, saved, onOpen, onToggleSaved, placeholder = 'Mot-clé, organisation, ville…', resultLabel = ['annonce fictive', 'annonces fictives'] }: Props) {
  const typeOptions = PUBLICATION_TYPES.filter((type) => kinds.length === 0 || kinds.includes(type.id))
  const results = useMemo(() => filterOpportunityListings(items, { kinds, kind: filters.kind, query: filters.query, province: filters.province, city: filters.city }), [items, kinds, filters])
  const cities = demoCitiesByProvince[filters.province] ?? []
  const active = filters.query.trim() !== '' || filters.kind !== 'Tout' || filters.province !== '' || filters.city !== ''
  const reset = () => onChange(EMPTY_FILTERS)
  const set = (patch: Partial<ListingFilters>) => onChange({ ...filters, ...patch })

  return (
    <>
      <form className="search-panel compact-search" role="search" onSubmit={(event) => { event.preventDefault(); set({ query: filters.query.trim() }) }}>
        <label className="search-field" htmlFor={`${id}-query`}><Search size={19} aria-hidden="true" /><span className="sr-only">Rechercher</span><input id={`${id}-query`} type="search" value={filters.query} onChange={(event) => set({ query: event.target.value })} placeholder={placeholder} autoComplete="off" /></label>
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
          <select id={`${id}-city`} value={filters.city} onChange={(event) => set({ city: event.target.value })} disabled={cities.length === 0}>
            <option value="">{filters.province && cities.length === 0 ? 'Aucune ville en démo' : 'Toutes les villes'}</option>
            {cities.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>
        <button type="button" className="advanced-filter" onClick={reset} disabled={!active}><X size={15} aria-hidden="true" /> Réinitialiser</button>
      </div>
      {typeOptions.length > 1 && (
        <div className="filter-row chip-scroller" role="group" aria-label="Type d’annonce">
          {['Tout', ...typeOptions.map((type) => type.id)].map((value) => {
            const label = value === 'Tout' ? 'Tout' : typeOptions.find((type) => type.id === value)?.label
            return <button type="button" key={value} aria-pressed={filters.kind === value} className={`filter-chip ${filters.kind === value ? 'selected' : ''}`} onClick={() => set({ kind: value })}>{label}</button>
          })}
        </div>
      )}
      <p className="student-result-count" aria-live="polite">{results.length} {results.length > 1 ? resultLabel[1] : resultLabel[0]}</p>
      <OpportunityCards
        items={results}
        saved={saved}
        onOpen={onOpen}
        onToggleSaved={onToggleSaved}
        emptyTitle={items.some((item) => kinds.length === 0 || kinds.includes(item.kind)) ? 'Aucune annonce ne correspond à ta recherche' : 'Aucune annonce dans cette rubrique pour le moment'}
        emptyDescription={active ? 'Essaie un autre mot-clé, une autre province ou réinitialise les filtres.' : 'Les annonces réelles apparaîtront ici après la mise en place de la publication et de la vérification.'}
        emptyAction={active ? <button type="button" className="search-submit" onClick={reset}><X size={15} aria-hidden="true" /> Réinitialiser les filtres</button> : undefined}
      />
    </>
  )
}
