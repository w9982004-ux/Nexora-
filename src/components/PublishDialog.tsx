import { ArrowLeft, ArrowRight, Info, Plus, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useDialogAccessibility } from '../useDialogAccessibility.js'
import { citiesFor, provinces } from '../data/demoContent'
import { PUBLICATION_LIMITS, validatePublication, type PublicationInput, type PublicationValue } from '../publicationForm.js'
import { todayIso } from '../publicationStatus.js'
import { PUBLICATION_TYPES, getPublicationType, type PublicationField } from '../publicationTypes.js'

type Props = {
  initial?: PublicationValue | null
  editing?: boolean
  onClose: () => void
  onSaveDraft: (value: PublicationValue) => void
  onSubmit: (value: PublicationValue) => void
}

const EMPTY: PublicationInput = { kind: '', direction: 'propose', title: '', description: '', organization: '', province: '', city: '', institution: '', deadline: '', conditions: '', fields: {} }

export function PublishDialog({ initial, editing = false, onClose, onSaveDraft, onSubmit }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogAccessibility(dialogRef, onClose)
  const [input, setInput] = useState<PublicationInput>(() => (initial ? { ...initial, fields: { ...initial.fields } } : EMPTY))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [summary, setSummary] = useState('')
  const today = todayIso()
  const type = getPublicationType(input.kind)
  const set = (patch: Partial<PublicationInput>) => setInput((current) => ({ ...current, ...patch }))
  const setField = (id: string, value: string) => setInput((current) => ({ ...current, fields: { ...current.fields, [id]: value } }))
  const knownCities = citiesFor(input.province ?? '')

  const run = (mode: 'draft' | 'submit') => {
    const result = validatePublication(input, { mode, today })
    setErrors(result.errors)
    if (!result.ok) {
      const count = Object.keys(result.errors).length
      setSummary(`${count} champ${count > 1 ? 's' : ''} à corriger avant de ${mode === 'draft' ? 'enregistrer le brouillon' : 'soumettre'}.`)
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.publish-form [aria-invalid="true"]')?.focus())
      return
    }
    setSummary('')
    if (mode === 'draft') onSaveDraft(result.value)
    else onSubmit(result.value)
  }

  const err = (key: string) => errors[key] ? <span id={`err-${key.replace('.', '-')}`} className="field-error">{errors[key]}</span> : null
  const aria = (key: string) => ({ 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `err-${key.replace('.', '-')}` : undefined })
  const req = <span className="req" aria-hidden="true"> *</span>

  const renderField = (field: PublicationField): ReactNode => {
    const id = `pub-field-${field.id}`
    const key = `field.${field.id}`
    const value = input.fields?.[field.id] ?? ''
    const label = <>{field.label}{field.required ? req : <span className="optional"> (facultatif)</span>}</>
    let control: ReactNode
    if (field.kind === 'select') control = <select id={id} value={value} required={field.required} onChange={(e) => setField(field.id, e.target.value)} {...aria(key)}><option value="">Choisir</option>{field.options?.map((option) => <option key={option} value={option}>{option}</option>)}</select>
    else if (field.kind === 'textarea') control = <textarea id={id} rows={3} value={value} maxLength={PUBLICATION_LIMITS.field[1]} placeholder={field.placeholder} required={field.required} onChange={(e) => setField(field.id, e.target.value)} {...aria(key)} />
    else if (field.kind === 'date') control = <input id={id} type="date" min={today} value={value} required={field.required} onChange={(e) => setField(field.id, e.target.value)} {...aria(key)} />
    else control = <input id={id} value={value} maxLength={PUBLICATION_LIMITS.field[1]} placeholder={field.placeholder} required={field.required} onChange={(e) => setField(field.id, e.target.value)} {...aria(key)} />
    return <div className="form-field" key={field.id}><label htmlFor={id}>{label}</label>{control}{err(key)}</div>
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div ref={dialogRef} className="publish-modal publish-form-modal" role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="publish-modal-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer"><X size={20} /></button>
        <div className="modal-symbol" aria-hidden="true"><Plus size={23} /></div>
        <h2 id="publish-modal-title">{editing ? 'Modifier mon annonce' : type ? `Nouvelle annonce : ${type.label}` : 'Que veux-tu publier ?'}</h2>
        <p>Démonstration : ton annonce reste dans cette session uniquement. Rien n’est envoyé ni enregistré durablement, et rien n’est publié.</p>

        {!type ? (
          <div className="type-picker" role="group" aria-label="Type d’annonce">
            <div className="direction-switch" role="radiogroup" aria-label="Je propose ou je recherche">
              {[['propose', 'Je propose'], ['search', 'Je recherche']].map(([value, label]) => <button type="button" role="radio" key={value} aria-checked={input.direction === value} className={`filter-chip ${input.direction === value ? 'selected' : ''}`} onClick={() => set({ direction: value })}>{label}</button>)}
            </div>
            <div className="type-grid">
              {PUBLICATION_TYPES.map((item) => <button type="button" key={item.id} className="type-option" onClick={() => { set({ kind: item.id, fields: {} }); setErrors({}); setSummary('') }}><strong>{item.label}</strong><small>{item.page}</small></button>)}
            </div>
            {errors.kind && <span className="field-error">{errors.kind}</span>}
          </div>
        ) : (
          <form className="publish-form" noValidate onSubmit={(e) => { e.preventDefault(); run('submit') }}>
            {!editing && <button type="button" className="back-link small" onClick={() => { set({ kind: '' }); setErrors({}); setSummary('') }}><ArrowLeft size={15} aria-hidden="true" /> Changer de type</button>}
            <p className="publish-form-hint">Les champs marqués d’un astérisque (*) sont obligatoires pour soumettre. Un brouillon n’exige qu’un titre.</p>
            <fieldset><legend>Informations générales</legend>
              <div className="form-field"><label htmlFor="pub-direction">Je…</label><select id="pub-direction" value={input.direction} onChange={(e) => set({ direction: e.target.value })}><option value="propose">propose : {type.label.toLowerCase()}</option><option value="search">recherche : {type.label.toLowerCase()}</option></select></div>
              <div className="form-field"><label htmlFor="pub-title">Titre{req}</label><input id="pub-title" value={input.title} maxLength={PUBLICATION_LIMITS.title[1]} required placeholder="Un titre court et précis" onChange={(e) => set({ title: e.target.value })} {...aria('title')} /><small className="counter">{(input.title ?? '').length}/{PUBLICATION_LIMITS.title[1]}</small>{err('title')}</div>
              <div className="form-field"><label htmlFor="pub-description">Description{req}</label><textarea id="pub-description" rows={4} value={input.description} maxLength={PUBLICATION_LIMITS.description[1]} required placeholder={`Décris l’annonce (${PUBLICATION_LIMITS.description[0]} caractères minimum).`} onChange={(e) => set({ description: e.target.value })} {...aria('description')} /><small className="counter">{(input.description ?? '').length}/{PUBLICATION_LIMITS.description[1]}</small>{err('description')}</div>
              <div className="form-field"><label htmlFor="pub-organization">Organisation ou nom public{req}</label><input id="pub-organization" value={input.organization} maxLength={PUBLICATION_LIMITS.organization[1]} required placeholder="Nom de l’organisation ou ton nom public" onChange={(e) => set({ organization: e.target.value })} {...aria('organization')} />{err('organization')}</div>
            </fieldset>
            <fieldset><legend>Localisation</legend>
              <div className="form-row">
                <div className="form-field"><label htmlFor="pub-province">Province{req}</label><select id="pub-province" value={input.province} required onChange={(e) => set({ province: e.target.value, city: '' })} {...aria('province')}><option value="">Choisir une province</option>{provinces.map((p) => <option key={p} value={p}>{p}</option>)}</select>{err('province')}</div>
                <div className="form-field"><label htmlFor="pub-city">Ville ou localité{req}</label><input id="pub-city" list="pub-city-list" value={input.city} maxLength={60} required placeholder={knownCities[0] ? `Ex. ${knownCities[0]}` : 'Choisis d’abord la province'} onChange={(e) => set({ city: e.target.value })} {...aria('city')} /><datalist id="pub-city-list">{knownCities.map((c) => <option key={c} value={c} />)}</datalist>{err('city')}</div>
              </div>
              <div className="form-field"><label htmlFor="pub-institution">Université ou établissement{type.id === 'universitaire' ? req : <span className="optional"> (facultatif)</span>}</label><input id="pub-institution" value={input.institution} maxLength={100} placeholder="Si l’annonce concerne un établissement" onChange={(e) => set({ institution: e.target.value })} {...aria('institution')} />{err('institution')}</div>
            </fieldset>
            <fieldset><legend>Détails : {type.label}</legend>
              {type.fields.map(renderField)}
              <div className="form-field"><label htmlFor="pub-deadline">{type.id === 'evenement' ? 'Date limite d’inscription' : 'Date limite ou échéance'}{type.deadline === 'required' ? req : <span className="optional"> (facultatif)</span>}</label><input id="pub-deadline" type="date" min={today} value={input.deadline} onChange={(e) => set({ deadline: e.target.value })} {...aria('deadline')} />{err('deadline')}<small className="field-hint">Après cette date, l’annonce sera marquée « Expiré ».</small></div>
            </fieldset>
            <fieldset><legend>Conditions et informations complémentaires</legend>
              <div className="form-field"><label htmlFor="pub-conditions">Conditions, pièces demandées, précisions<span className="optional"> (facultatif)</span></label><textarea id="pub-conditions" rows={3} value={input.conditions} maxLength={PUBLICATION_LIMITS.conditions[1]} onChange={(e) => set({ conditions: e.target.value })} {...aria('conditions')} />{err('conditions')}</div>
              <p className="publish-form-hint"><Info size={14} aria-hidden="true" /> Les pièces jointes (photos, documents) ne sont pas encore prises en charge. N’indique ni numéro de téléphone ni donnée personnelle : les contacts passeront par la messagerie NEXORA.</p>
            </fieldset>
            {summary && <p className="form-feedback is-error" role="alert">{summary}</p>}
            <div className="form-actions">
              <button type="button" className="advanced-filter" onClick={() => run('draft')}>Enregistrer comme brouillon</button>
              <button className="search-submit" type="submit">Soumettre pour vérification <ArrowRight size={16} aria-hidden="true" /></button>
            </div>
          </form>
        )}
        <p className="form-disclaimer">La publication réelle nécessitera un compte, une vérification du publieur et une modération avant diffusion.</p>
      </div>
    </div>
  )
}
