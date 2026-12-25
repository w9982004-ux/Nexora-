import { ArrowRight, CircleHelp, FileText, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CONTACT_SUBJECTS, validateContactMessage, type ContactMessage } from '../contactForm.js'
import { DemoNotice, PageIntro } from '../components/ui'

type Go = (page: string) => void

const FAQ: { q: string; a: string; link?: [string, string] }[] = [
  { q: 'Qu’est-ce que NEXORA ?', a: 'NEXORA est une plateforme de mise en relation en RDC pour proposer ou rechercher des opportunités : emplois et stages, bourses, formations, services, ventes, locations, partenariats, projets et événements. Elle s’adresse aux étudiants, particuliers, indépendants, commerçants et organisations.' },
  { q: 'Les annonces affichées sont-elles réelles ?', a: 'Non. Cette version est un aperçu de démonstration : toutes les annonces, organisations, établissements et profils sont inventés et portent la mention « Exemple fictif ». Ne contacte personne et n’envoie aucun document sur la base de ces exemples.' },
  { q: 'Dois-je payer pour chercher une opportunité ?', a: 'Non. Consulter et rechercher des opportunités reste gratuit. NEXORA ne prélève rien sur le salaire d’un travailleur ou d’un étudiant, et aucun frais ne doit être demandé pour accéder à une offre d’emploi.' },
  { q: 'Faut-il un compte ?', a: 'Tu peux parcourir les annonces sans compte. Un compte sera nécessaire pour publier, écrire des messages ou enregistrer tes favoris durablement. La création de compte n’est pas encore active : les formulaires actuels sont des démonstrations.' },
  { q: 'Dois-je fournir un CV ?', a: 'Non. NEXORA prévoit un profil simple : nom affiché, localisation, établissement facultatif, domaine et objectif. Aucun CV ni document n’est demandé.' },
  { q: 'Pourquoi les numéros de téléphone sont-ils masqués ?', a: 'Pour protéger ta vie privée, NEXORA n’affiche aucun numéro personnel. Les échanges sont prévus dans la messagerie interne et les numéros détectés y sont masqués.' },
  { q: 'Comment repérer une annonce douteuse ?', a: 'Méfie-toi si l’on te demande de payer pour obtenir un emploi, un stage ou une bourse, d’envoyer une pièce d’identité avant toute vérification, ou de quitter la plateforme très vite. Vérifie l’identité du publieur et, en cas de doute, ne donne pas suite.' },
  { q: 'Comment publier une annonce ?', a: 'Le bouton « Publier une annonce » ouvre un formulaire de préparation. Il vérifie les champs mais ne publie rien pour l’instant. La publication réelle demandera un compte, une vérification du publieur et une modération avant diffusion.' },
  { q: 'Comment signaler un problème ?', a: 'Le formulaire de contact permet de préparer un signalement, mais il n’est pas encore relié à un service d’envoi. Le traitement réel des signalements sera mis en place avec la modération.', link: ['Contact', 'Ouvrir le formulaire de contact'] },
  { q: 'Quelles régions sont couvertes ?', a: 'Les filtres proposent les 26 provinces de la RDC. Les villes proposées dépendent pour l’instant des exemples de démonstration.' },
  { q: 'Que deviennent mes données ?', a: 'Dans cette démonstration, rien n’est envoyé à un serveur : profil, favoris, messages et brouillons restent dans la page et disparaissent au rechargement.', link: ['Politique de confidentialité', 'Lire la politique de confidentialité'] },
]

export function HelpPage({ goTo }: { goTo: Go }) {
  return (
    <PageIntro eyebrow="CENTRE D’ASSISTANCE" title="Aide et FAQ" description="Les réponses aux questions fréquentes et les règles de sécurité pour utiliser NEXORA sereinement." icon={<CircleHelp size={22} />}>
      <section className="faq-list" aria-label="Questions fréquentes">
        {FAQ.map((item) => (
          <details className="faq-item" key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
            {item.link && <button type="button" className="text-link visible-link" onClick={() => goTo(item.link![0])}>{item.link[1]} <ArrowRight size={14} aria-hidden="true" /></button>}
          </details>
        ))}
      </section>
      <section className="info-card-grid">
        <button type="button" className="info-card" onClick={() => goTo('Contact')}><Mail size={18} aria-hidden="true" /><strong>Contact</strong><span>Préparer une question ou un signalement</span></button>
        <button type="button" className="info-card" onClick={() => goTo('Conditions d’utilisation')}><FileText size={18} aria-hidden="true" /><strong>Conditions d’utilisation</strong><span>Les règles prévues pour la plateforme</span></button>
        <button type="button" className="info-card" onClick={() => goTo('Politique de confidentialité')}><LockKeyhole size={18} aria-hidden="true" /><strong>Confidentialité</strong><span>Ce que NEXORA fait de tes données</span></button>
      </section>
    </PageIntro>
  )
}

export function ContactPage({ goTo }: { goTo: Go }) {
  const [errors, setErrors] = useState<Partial<Record<keyof ContactMessage, string>>>({})
  const [ready, setReady] = useState<ContactMessage | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const result = validateContactMessage(Object.fromEntries(new FormData(form).entries()))
    setErrors(result.errors)
    setReady(result.message)
    if (!result.message) {
      const first = Object.keys(result.errors)[0]
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
    }
  }

  return (
    <PageIntro eyebrow="NOUS ÉCRIRE" title="Contact" description="Prépare une question, une suggestion ou un signalement d’annonce." icon={<Mail size={22} />}>
      <div className="info-layout">
        <section className="form-card">
          {ready ? (
            <div className="form-success" role="status">
              <ShieldCheck size={22} aria-hidden="true" />
              <h2>Ton message est complet</h2>
              <p>Il n’a pas été envoyé : le formulaire de contact n’est pas encore relié à un service d’envoi. Aucune donnée n’a quitté cette page.</p>
              <p className="form-success-summary"><strong>Sujet :</strong> {ready.subject}</p>
              <button type="button" className="advanced-filter" onClick={() => setReady(null)}>Modifier le message</button>
            </div>
          ) : (
            <form className="publish-form" noValidate onSubmit={submit}>
              <label htmlFor="contact-name">Ton nom (facultatif)<input id="contact-name" name="name" maxLength={60} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} /></label>
              {errors.name && <span id="contact-name-error" className="field-error">{errors.name}</span>}
              <label htmlFor="contact-email">Adresse e-mail pour la réponse (facultatif)<input id="contact-email" name="email" type="email" autoComplete="email" inputMode="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} placeholder="exemple@email.com" /></label>
              {errors.email && <span id="contact-email-error" className="field-error">{errors.email}</span>}
              <label htmlFor="contact-subject">Sujet<select id="contact-subject" name="subject" defaultValue="" aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? 'contact-subject-error' : undefined}><option value="">Choisir un sujet</option>{CONTACT_SUBJECTS.map((subject) => <option key={subject} value={subject}>{subject}</option>)}</select></label>
              {errors.subject && <span id="contact-subject-error" className="field-error">{errors.subject}</span>}
              <label htmlFor="contact-body">Message<textarea id="contact-body" name="body" rows={5} maxLength={1000} aria-invalid={Boolean(errors.body)} aria-describedby={errors.body ? 'contact-body-error' : 'contact-body-hint'} placeholder="Décris ta question ou le problème rencontré (20 caractères minimum)." /></label>
              {errors.body ? <span id="contact-body-error" className="field-error">{errors.body}</span> : <span id="contact-body-hint" className="publish-form-hint">N’indique ni numéro de téléphone ni document d’identité.</span>}
              <button className="search-submit modal-ok" type="submit">Vérifier mon message <ArrowRight size={16} aria-hidden="true" /></button>
            </form>
          )}
        </section>
        <aside className="info-aside">
          <h2>Avant d’écrire</h2>
          <p>La plupart des réponses se trouvent dans l’aide.</p>
          <button type="button" className="text-link visible-link" onClick={() => goTo('Aide et FAQ')}>Consulter l’aide et la FAQ <ArrowRight size={14} aria-hidden="true" /></button>
          <p>Aucune adresse ni aucun numéro de contact officiel n’est encore publié. Méfie-toi de toute personne qui se présenterait comme le support NEXORA.</p>
        </aside>
      </div>
      <DemoNotice text="Formulaire de démonstration : il vérifie ton message mais ne l’envoie pas." />
    </PageIntro>
  )
}

function DraftBanner() {
  return <div className="draft-banner" role="note"><strong>Document de travail — non en vigueur.</strong> Ce texte présente les règles prévues pour NEXORA. Il devra être complété et validé juridiquement avant le lancement public.</div>
}

export function TermsPage({ goTo }: { goTo: Go }) {
  return (
    <PageIntro eyebrow="RÈGLES DE LA PLATEFORME" title="Conditions d’utilisation" description="Les principes prévus pour utiliser NEXORA." icon={<FileText size={22} />}>
      <article className="legal-text">
        <DraftBanner />
        <h2>1. Objet</h2>
        <p>NEXORA met en relation des personnes et des organisations en République démocratique du Congo qui proposent ou recherchent des opportunités : emplois, stages, bourses, formations, services, ventes, locations, partenariats, projets et événements.</p>
        <h2>2. Accès</h2>
        <p>Les annonces publiques peuvent être consultées sans compte. La publication d’annonces, la messagerie et les services personnels nécessiteront un compte et les contrôles nécessaires.</p>
        <h2>3. Gratuité pour les personnes qui recherchent</h2>
        <ul><li>Consulter et rechercher une opportunité est gratuit.</li><li>Aucun prélèvement n’est fait sur le salaire d’un travailleur ou d’un étudiant.</li><li>Aucun frais ne peut être demandé à un candidat pour accéder à une offre d’emploi.</li><li>Une commission limitée pourra s’appliquer uniquement à certaines transactions éligibles, selon des règles qui seront publiées avant leur mise en place. Une simple publication n’entraîne aucune commission automatique.</li></ul>
        <h2>4. Règles de publication</h2>
        <ul><li>Les informations publiées doivent être exactes : prix, rémunération, conditions, lieu, durée et échéance lorsqu’ils s’appliquent.</li><li>Les annonces trompeuses, les tentatives d’extorsion et les demandes de frais injustifiées sont interdites.</li><li>Aucun numéro de téléphone personnel ne doit figurer dans les annonces ou les messages.</li><li>Les annonces peuvent être vérifiées et modérées avant leur diffusion publique, selon le risque et la catégorie.</li></ul>
        <h2>5. Signalement et modération</h2>
        <p>Chaque utilisateur pourra signaler une annonce ou un comportement abusif. Les annonces non conformes pourront être refusées, retirées ou expirées.</p>
        <h2>6. Profils</h2>
        <p>Les profils restent simples : aucun CV ni document n’est exigé, et aucun numéro personnel n’est rendu public.</p>
        <h2>7. Évolution</h2>
        <p>Ces conditions évolueront avec la plateforme. La version définitive sera datée et publiée avant l’ouverture des comptes.</p>
        <button type="button" className="text-link visible-link" onClick={() => goTo('Politique de confidentialité')}>Lire la politique de confidentialité <ArrowRight size={14} aria-hidden="true" /></button>
      </article>
    </PageIntro>
  )
}

export function PrivacyPage({ goTo }: { goTo: Go }) {
  return (
    <PageIntro eyebrow="TES DONNÉES" title="Politique de confidentialité" description="Ce que NEXORA collecte, aujourd’hui et à l’avenir." icon={<LockKeyhole size={22} />}>
      <article className="legal-text">
        <DraftBanner />
        <h2>1. Dans cette démonstration</h2>
        <ul><li>Aucune donnée n’est envoyée à un serveur NEXORA : aucun compte, profil, message, favori ou brouillon n’est enregistré.</li><li>Ce que tu saisis reste dans la page et disparaît au rechargement.</li><li>L’application n’utilise ni cookie ni stockage local.</li><li>L’aperçu est hébergé par GitHub Pages, qui peut enregistrer des données techniques de connexion selon sa propre politique.</li></ul>
        <h2>2. Données prévues après le lancement</h2>
        <ul><li>Compte : adresse e-mail et mot de passe.</li><li>Profil simple : nom affiché, localisation, établissement facultatif, domaine et objectif. Pas de CV.</li><li>Annonces publiées, messages échangés dans la messagerie interne et favoris.</li></ul>
        <h2>3. Principes</h2>
        <ul><li>Collecter uniquement ce qui est nécessaire au service.</li><li>Ne jamais afficher de numéro de téléphone personnel.</li><li>Ne pas vendre les données personnelles.</li><li>Permettre de consulter, corriger et supprimer ses données, selon des modalités qui seront précisées.</li></ul>
        <h2>4. Durée de conservation et contact</h2>
        <p>Les durées de conservation et le contact chargé des questions de confidentialité seront indiqués dans la version définitive, avant l’ouverture des comptes.</p>
        <button type="button" className="text-link visible-link" onClick={() => goTo('Conditions d’utilisation')}>Lire les conditions d’utilisation <ArrowRight size={14} aria-hidden="true" /></button>
      </article>
    </PageIntro>
  )
}
