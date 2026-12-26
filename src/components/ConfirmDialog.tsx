import { useEffect, useRef, type ReactNode } from 'react'
import { TriangleAlert, X } from 'lucide-react'

type Props = {
  title: string
  children: ReactNode
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
  danger?: boolean
  /** Contenu supplémentaire (par exemple un champ « motif ») placé avant les boutons. */
  extra?: ReactNode
}

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'

/**
 * Fenêtre de confirmation accessible : focus piégé, Échap pour annuler,
 * retour du focus à l’élément d’origine. Le bouton par défaut est « Annuler »
 * pour éviter une validation accidentelle avec la touche Entrée.
 */
export function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel, danger = false, extra }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  // Référence stable : un rendu du parent (saisie du motif) ne doit pas déplacer le focus.
  const cancelRef = useRef(onCancel)
  cancelRef.current = onCancel
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = ref.current
    const items = () => Array.from(dialog?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
    const initial = dialog?.querySelector<HTMLElement>('textarea, select, input') ?? dialog?.querySelector<HTMLElement>('[data-cancel]')
    initial?.focus()
    document.body.classList.add('no-scroll')
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.stopPropagation(); cancelRef.current(); return }
      if (event.key !== 'Tab') return
      const list = items()
      if (list.length === 0) return
      const first = list[0]
      const last = list[list.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey, true)
    return () => { window.removeEventListener('keydown', onKey, true); document.body.classList.remove('no-scroll'); previous?.focus() }
  }, [])
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div ref={ref} className="publish-modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onCancel} aria-label="Fermer"><X size={20} /></button>
        <div className={`modal-symbol${danger ? ' is-danger' : ''}`} aria-hidden="true"><TriangleAlert size={22} /></div>
        <h2 id="confirm-title">{title}</h2>
        <div id="confirm-body" className="confirm-body">{children}</div>
        {extra}
        <div className="confirm-actions">
          <button type="button" className="advanced-filter" data-cancel onClick={onCancel}>Annuler</button>
          <button type="button" className={danger ? 'search-submit danger' : 'search-submit'} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}
