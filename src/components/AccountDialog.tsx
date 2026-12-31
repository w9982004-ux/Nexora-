import { useEffect, useRef, useState } from 'react'
import { ArrowRight, KeyRound, LockKeyhole, UserPlus, X } from 'lucide-react'
import { validateLogin, validateRegister, validateResetRequest } from '../authForms.js'
import { ACCOUNT_KINDS } from '../organizations.js'
import { useDialogAccessibility } from '../useDialogAccessibility.js'
import { getSupabaseClient } from '../lib/supabase.js'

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
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [authError, setAuthError] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  useDialogAccessibility(ref, onClose)
  useEffect(() => { setErrors({}); setDone(false); setFeedback(''); setAuthError('') }, [mode])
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
        <form className="account-form" noValidate aria-describedby="account-form-disclaimer" onSubmit={async (e) => {
          e.preventDefault()
          const data = Object.fromEntries(new FormData(e.currentTarget).entries())
          const result = mode === 'login' ? validateLogin(data) : mode === 'register' ? validateRegister(data) : validateResetRequest(data)
          setErrors(result.errors as Record<string, string>)
          setDone(false)
          setAuthError('')
          setFeedback('')
          if (result.ok && 'accountKind' in result.value) setKind(String(result.value.accountKind))
          if (!result.ok) { e.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return }
          const supabase = getSupabaseClient()
          if (!supabase) { setAuthError('Connexion non configurée : ajoute VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans les variables d’environnement du projet.'); return }
          setBusy(true)
          try {
            const email = String(data.email ?? '').trim()
            const password = String(data.password ?? '')
            if (mode === 'login') {
              const { error } = await supabase.auth.signInWithPassword({ email, password })
              if (error) throw error
              setFeedback('Connexion réussie. Ton compte NEXORA est maintenant connecté.')
              window.setTimeout(onClose, 700)
            } else if (mode === 'register') {
              const { data: created, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
              if (error) throw error
              setFeedback(created.session ? 'Compte créé et connecté.' : 'Inscription enregistrée. Consulte ta boîte e-mail pour confirmer ton adresse avant de te connecter.')
              setDone(true)
            } else {
              const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
              if (error) throw error
              setFeedback('Si cette adresse correspond à un compte, un e-mail de réinitialisation vient d’être demandé. Vérifie aussi les courriers indésirables.')
              setDone(true)
            }
          } catch (error) {
            setAuthError(error instanceof Error ? error.message : 'Une erreur est survenue. Réessaie.')
          } finally { setBusy(false) }
        }}>
          <label>Adresse e-mail<input type="email" name="email" autoComplete="email" placeholder="exemple@email.com" {...aria('email')} /></label>{err('email')}
          {mode !== 'reset' && <><label>Mot de passe<input type="password" name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'register' ? '8 caractères, une lettre et un chiffre' : 'Ton mot de passe'} {...aria('password')} /></label>{err('password')}</>}
          {mode === 'register' && <fieldset className="visibility-options account-kind-options"><legend>Type de compte</legend>{ACCOUNT_KINDS.map((item) => <label key={item.id}><input type="radio" name="accountKind" value={item.id} defaultChecked={item.id === 'personnel'} /><span>{item.label}<small>{item.description}</small></span></label>)}{err('accountKind')}</fieldset>}
          {mode === 'register' && <><label>Confirmer le mot de passe<input type="password" name="confirm" autoComplete="new-password" {...aria('confirm')} /></label>{err('confirm')}
            <label className="check-inline"><input type="checkbox" name="acceptTerms" {...aria('acceptTerms')} /> J’accepte les conditions d’utilisation et la politique de confidentialité</label>{err('acceptTerms')}
            <p className="form-hint">C’est tout pour commencer. Ville, province, filière et objectif pourront être ajoutés ensuite. Aucun CV ni document n’est demandé, et ton numéro de téléphone n’est jamais requis.</p></>}
          {mode === 'login' && <button type="button" className="inline-link account-forgot" onClick={() => { onModeChange('reset') }}>Mot de passe oublié ?</button>}
          <button className="search-submit modal-ok" type="submit" disabled={busy}>{busy ? "Patiente…" : mode === "login" ? "Se connecter" : mode === "register" ? "Créer mon compte" : "Recevoir le lien"} <ArrowRight size={16} aria-hidden="true" /></button>
          {authError && <p className="field-error" role="alert">{authError}</p>}{feedback && <p className="form-feedback" role="status">{feedback}{mode === 'register' && done && <> <button type="button" className="inline-link" onClick={kind === 'organisation' ? onCreateOrganization : onCreateProfile}>{kind === 'organisation' ? 'Préparer le profil de l’organisation' : 'Essayer le profil simple'}</button></>}</p>}
        </form>
        <div className="account-switch">
          {mode === 'reset' ? <>Tu te souviens de ton mot de passe ? <button type="button" onClick={() => onModeChange('login')}>Se connecter</button></>
            : <>{mode === 'login' ? 'Pas encore de compte ?' : 'Tu as déjà un compte ?'} <button type="button" onClick={() => onModeChange(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Créer un compte' : 'Se connecter'}</button></>}
        </div>
        <p id="account-form-disclaimer" className="form-disclaimer">Authentification sécurisée par Supabase. La confirmation par e-mail dépend des réglages du projet.</p>
      </div>
    </div>
  )
}
