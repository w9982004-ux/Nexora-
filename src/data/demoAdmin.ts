/**
 * Données de démonstration pour l’administration et les organisations.
 * Tout est inventé : structures, comptes, signalements et historique servent
 * uniquement à tester l’interface. Aucune structure n’est « Vérifiée » :
 * ce statut ne pourra venir que d’un serveur (voir src/organizations.js).
 */
import type { Organization } from '../organizations.js'
import type { ModerationHistoryEntry } from '../moderation.js'
import type { PublicationStatusId } from '../publicationStatus.js'
import type { PublicationTypeId } from '../publicationTypes.js'

export type DemoOrganization = Organization & { id: number; initials: string; tone: string; demo: true }

export const demoOrganizations: DemoOrganization[] = [
  { id: 1, name: 'Université Démo de Kinshasa', type: 'universite', description: 'Université entièrement fictive utilisée pour tester les profils d’établissements, la recherche et les filtres.', province: 'Kinshasa', city: 'Kinshasa', domain: 'Sciences et gestion', publicInfo: 'Informations publiques fictives : inscriptions de septembre à octobre.', verification: { status: 'non_verifie' }, initials: 'UDK', tone: 'lavender', demo: true },
  { id: 2, name: 'Institut Démo du Numérique', type: 'formation', description: 'Établissement de formation fictif orienté vers les compétences numériques, créé pour tester l’interface.', province: 'Kinshasa', city: 'Kinshasa', domain: 'Informatique et numérique', publicInfo: 'Sessions de formation fictives toute l’année.', verification: { status: 'en_attente', requestedAt: '2026-12-20' }, initials: 'IDN', tone: 'mint', demo: true },
  { id: 3, name: 'Académie Démo du Kongo', type: 'formation', description: 'Établissement de formation fictif servant à tester les fiches hors de Kinshasa et un refus de vérification.', province: 'Kongo-Central', city: 'Matadi', domain: 'Économie et administration', publicInfo: '', verification: { status: 'refuse', reviewNote: 'Exemple fictif : les documents fournis ne correspondaient pas au nom de la structure.' }, initials: 'ADK', tone: 'peach', demo: true },
  { id: 4, name: 'Hub Démo Kivu', type: 'entreprise', description: 'Entreprise fictive qui propose des emplois à temps partiel dans les données de démonstration.', province: 'Kinshasa', city: 'Kinshasa', domain: 'Services administratifs', publicInfo: 'Recrutements fictifs : candidature via la messagerie NEXORA uniquement.', verification: { status: 'en_attente', requestedAt: '2026-12-22' }, initials: 'HK', tone: 'lavender', demo: true },
  { id: 5, name: 'Tech Démo RDC', type: 'entreprise', description: 'Entreprise fictive du secteur numérique, utilisée pour tester les stages et les profils non vérifiés.', province: 'Nord-Kivu', city: 'Goma', domain: 'Support informatique', publicInfo: '', verification: { status: 'non_verifie' }, initials: 'TD', tone: 'mint', demo: true },
  { id: 6, name: 'Fondation Démo Avenir', type: 'organisation', description: 'Organisation fictive qui publie des bourses de démonstration. Elle n’existe pas.', province: 'Lualaba', city: 'Kolwezi', domain: 'Éducation et bourses', publicInfo: 'Aucune bourse réelle n’est proposée par cette organisation fictive.', verification: { status: 'non_verifie' }, initials: 'FA', tone: 'peach', demo: true },
  { id: 7, name: 'Association démo', type: 'association', description: 'Association fictive qui cherche des partenaires pour des activités communautaires de démonstration.', province: 'Kasaï-Central', city: 'Kananga', domain: 'Action communautaire', publicInfo: '', verification: { status: 'refuse', reviewNote: 'Exemple fictif : aucune preuve d’enregistrement de l’association.' }, initials: 'AD', tone: 'lavender', demo: true },
]

/** Annonces fictives à modérer (en plus des annonces soumises dans la session). */
export type ModerationItem = { id: number; title: string; kind: PublicationTypeId; organization: string; location: string; submittedAt: string; status: PublicationStatusId; summary: string; flags: string[]; refusalReason?: string; demo: true }

export const demoModerationQueue: ModerationItem[] = [
  { id: 101, title: 'Agent(e) d’accueil pour un salon étudiant', kind: 'emploi', organization: 'Bureau Démo Horizon', location: 'Matadi, Kongo-Central', submittedAt: '2026-12-24', status: 'en_attente', summary: 'Mission fictive de deux jours, horaires et rémunération indiqués.', flags: [], demo: true },
  { id: 102, title: 'Bourse « 100 % garantie » — frais de dossier à payer', kind: 'bourse', organization: 'Programme inconnu (fictif)', location: 'Kinshasa', submittedAt: '2026-12-25', status: 'en_attente', summary: 'Annonce fictive qui demande un paiement avant la candidature.', flags: ['Demande d’argent', 'Organisation non vérifiée'], demo: true },
  { id: 103, title: 'Recrutement rapide sans entretien', kind: 'emploi', organization: 'Annonceur fictif', location: 'Lubumbashi, Haut-Katanga', submittedAt: '2026-12-19', status: 'refuse', summary: 'Annonce fictive refusée pour l’exemple.', flags: ['Demande d’argent'], refusalReason: 'Exemple fictif : l’annonce demandait des frais d’inscription aux candidats.', demo: true },
]

export type DemoReport = { id: number; target: string; targetKind: 'annonce' | 'conversation' | 'profil'; reason: string; details: string; at: string; state: 'ouvert' | 'classe' | 'traite'; demo: true }

export const demoReports: DemoReport[] = [
  { id: 201, target: 'Bourse « 100 % garantie » — frais de dossier à payer', targetKind: 'annonce', reason: 'Demande d’argent', details: 'Exemple fictif : l’annonce demande 20 USD avant de postuler.', at: '2026-12-25', state: 'ouvert', demo: true },
  { id: 202, target: 'Conversation avec « Annonceur fictif »', targetKind: 'conversation', reason: 'Demande de coordonnées personnelles', details: 'Exemple fictif : insistance pour obtenir un numéro privé.', at: '2026-12-23', state: 'ouvert', demo: true },
  { id: 203, target: 'Vente d’un ordinateur portable (exemple)', targetKind: 'annonce', reason: 'Information trompeuse', details: 'Exemple fictif classé sans suite après examen.', at: '2026-12-18', state: 'classe', demo: true },
]

/** Comptes fictifs : aucune adresse e-mail ni aucun numéro n’est affiché. */
export type DemoUser = { id: number; pseudonym: string; accountKind: 'personnel' | 'organisation'; province: string; joinedAt: string; publications: number; reports: number; state: 'actif' | 'suspendu'; demo: true }

export const demoUsers: DemoUser[] = [
  { id: 301, pseudonym: 'Utilisateur démo A.', accountKind: 'personnel', province: 'Kinshasa', joinedAt: '2026-11-02', publications: 1, reports: 0, state: 'actif', demo: true },
  { id: 302, pseudonym: 'Utilisatrice démo B.', accountKind: 'personnel', province: 'Nord-Kivu', joinedAt: '2026-11-15', publications: 0, reports: 0, state: 'actif', demo: true },
  { id: 303, pseudonym: 'Hub Démo Kivu (compte fictif)', accountKind: 'organisation', province: 'Kinshasa', joinedAt: '2026-10-28', publications: 1, reports: 0, state: 'actif', demo: true },
  { id: 304, pseudonym: 'Annonceur fictif', accountKind: 'personnel', province: 'Haut-Katanga', joinedAt: '2026-12-10', publications: 2, reports: 2, state: 'suspendu', demo: true },
]

export const demoModerationHistory: ModerationHistoryEntry[] = [
  { id: 'demo-1', at: '2026-12-19T10:15:00.000Z', action: 'refuser', label: 'Refuser la publication', target: 'Recrutement rapide sans entretien', reason: 'Frais d’inscription demandés aux candidats.', executed: true, demo: true },
  { id: 'demo-2', at: '2026-12-18T15:40:00.000Z', action: 'classer', label: 'Classer le signalement sans suite', target: 'Vente d’un ordinateur portable (exemple)', reason: 'Informations conformes après vérification.', executed: true, demo: true },
  { id: 'demo-3', at: '2026-12-12T09:05:00.000Z', action: 'suspendre', label: 'Suspendre le compte', target: 'Annonceur fictif', reason: 'Plusieurs annonces demandant de l’argent.', executed: true, demo: true },
]
