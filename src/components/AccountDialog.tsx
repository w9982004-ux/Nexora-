import { useEffect, useRef, useState } from 'react'
import { ArrowRight, KeyRound, LockKeyhole, UserPlus, X } from 'lucide-react'
import { validateLogin, validateRegister, validateResetRequest } from '../authForms.js'
import { ACCOUNT_KINDS } from '../organizations.js'

type Mode = 'login' | 'register' | 'reset'
type Props = { mode: Mode; onModeChange: (mode: Mode) => void; onClose: () => void; onCreateProfile: () => void; onCreateOrganization: () => void }

const COPY: Record<Mode, { title: string; intro: string; submit: string; icon: typeof LockKeyhole }> = {
  login: { title: 'Content de te revoir', intro: 'Connecte-toi pour retrouver ton espace.', submit: 'Se connecter (démo)', icon: LockKeyhole },
  register: { title: 'Rejoins NEXORA', intro: 'Crée ton accès avec seulement ton e-mail et un mot de passe. Tu pourras compléter ton profil plus tard, si tu le souhaites.', submit: 'Créer mon compte (démo)', icon: UserPlus },
  reset: { title: 'Mot de passe oublié', intro: 'Indique l’adresse e-mail de ton compte : un lien de réinitialisation y sera envoyé.', submit: 'Recevoir le lien (démo)', icon: KeyRound },
}

const SUCCESS: Record<Mode, string> = {
  login: 'Formulaire correct. Démonstration : aucune connexion n’a lieu, car les comptes ne sont pas encore reliés à un serveur.',
  register: 'Formulaire correct. Démonstration : aucun compte n’a été créé et rien n’est enregistré. Tu peux déjà essayer le profil simple dans cet aperçu.',
  reset: 'Si un compte existait avec cette adresse, un lien de réinitialisation lui serait envoyé. Démonstration : aucun e-mail n’est envoyé.',
}

export function AccountDialog({ mode, onModeChange, onClose, onCreateProfile, onCreateOrganization }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const [kind, setKind] = useState('personnel')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.focus(); const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [onClose])
  const copy = COPY[mode]
  const Icon = copy.icon
  const err = (name: string) => errors[name] && <span id={`account-${name}-error`} className="field-error">{errors[name]}</span>
  const aria = (name: string) => ({ 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `account-${name}-error` : undefined })
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div ref={ref} className="publish-modal account-modal" role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="account-modal-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer"><X size={20} /></button>
        <div className="modal-symbol" aria-hidden="true"><Icon size={22} /></div>
        <h2 id="account-modal-title">{copy.title}</h2>
        <p>{copy.intro}</p>
        <form className="account-form" noValidate aria-describedby="account-form-disclaimer" onSubmit={(e) => {
          e.preventDefault()
          const data = Object.fromEntries(new FormData(e.currentTarget).entries())
          const result = mode === 'login' ? validateLogin(data) : mode === 'register' ? validateRegister(data) : validateResetRequest(data)
          setErrors(result.errors as Record<string, string>)
          setDone(result.ok)
          if (result.ok && 'accountKind' in result.value) setKind(String(result.value.accountKind))
          if (!result.ok) e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
        }}>
          <label>Adresse e-mail<input type="email" name="email" autoComplete="email" placeholder="exemple@email.com" {...aria('email')} /></label>{err('email')}
          {mode !== 'reset' && <><label>Mot de passe<input type="password" name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'register' ? '8 caractères, une lettre et un chiffre' : 'Ton mot de passe'} {...aria('password')} /></label>{err('password')}</>}
          {mode === 'register' && <fieldset className="visibility-options account-kind-options"><legend>Type de compte</legend>{ACCOUNT_KINDS.map((item) => <label key={item.id}><input type="radio" name="accountKind" value={item.id} defaultChecked={item.id === 'personnel'} /><span>{item.label}<small>{item.description}</small></span></label>)}{err('accountKind')}</fieldset>}
          {mode === 'register' && <><label>Confirmer le mot de passe<input type="password" name="confirm" autoComplete="new-password" {...aria('confirm')} /></label>{err('confirm')}
            <label className="check-inline"><input type="checkbox" name="acceptTerms" {...aria('acceptTerms')} /> J’accepte les conditions d’utilisation et la politique de confidentialité</label>{err('acceptTerms')}
            <p className="form-hint">C’est tout pour commencer. Ville, province, filière et objectif pourront être ajoutés ensuite. Aucun CV ni document n’est demandé, et ton numéro de téléphone n’est jamais requis.</p></>}
          {mode === 'login' && <button type="button" className="inline-link account-forgot" onClick={() => { onModeChange('reset') }}>Mot de passe oublié ?</button>}
          <button className="search-submit modal-ok" type="submit">{copy.submit} <ArrowRight size={16} aria-hidden="true" /></button>
          {done && <p className="form-feedback" role="status">{SUCCESS[mode]}{mode === 'register' && <> <button type="button" className="inline-link" onClick={kind === 'organisation' ? onCreateOrganization : onCreateProfile}>{kind === 'organisation' ? 'Préparer le profil de l’organisation' : 'Essayer le profil simple'}</button></>}</p>}
        </form>
        <div className="account-switch">
          {mode === 'reset' ? <>Tu te souviens de ton mot de passe ? <button type="button" onClick={() => onModeChange('login')}>Se connecter</button></>
            : <>{mode === 'login' ? 'Pas encore de compte ?' : 'Tu as déjà un compte ?'} <button type="button" onClick={() => onModeChange(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Créer un compte' : 'Se connecter'}</button></>}
        </div>
        <p id="account-form-disclaimer" className="form-disclaimer">Formulaire de démonstration : les vérifications se font seulement dans ton navigateur. Aucune connexion, inscription ou envoi d’e-mail réel n’a lieu.</p>
      </div>
    </div>
  )
}
