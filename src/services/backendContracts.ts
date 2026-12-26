/**
 * Contracts the frontend expects from a future secured backend.
 * Nothing here is connected: every screen currently uses in-memory demo
 * functions (see docs/PREPARATION_BACKEND.md). A real implementation must
 * re-validate every input server-side and enforce access rules per user.
 */
import type { SimpleProfile } from '../simpleProfile.js'
import type { PublicationValue } from '../publicationForm.js'
import type { PublicationStatusId } from '../publicationStatus.js'
import type { FavoriteRecord } from '../favorites.js'
import type { AppNotification } from '../notifications.js'
import type { ChatConversation, ChatMessage } from '../messaging.js'
import type { Organization } from '../organizations.js'
import type { ModerationDecision, ModerationHistoryEntry } from '../moderation.js'

/** Single switch the UI can read to keep its wording honest. */
export const BACKEND_CONNECTED = false as const

export type Session = { userId: string; email: string }

export interface AuthService {
  register(email: string, password: string): Promise<{ needsEmailConfirmation: boolean }>
  login(email: string, password: string): Promise<Session>
  logout(): Promise<void>
  /** Must answer the same way whether the address exists or not. */
  requestPasswordReset(email: string): Promise<void>
  currentSession(): Promise<Session | null>
}

export interface ProfileService {
  getMine(): Promise<SimpleProfile | null>
  saveMine(profile: SimpleProfile): Promise<SimpleProfile>
  /** Returns only the fields allowed by the owner's visibility settings; never contact details. */
  getPublic(userId: string): Promise<Partial<SimpleProfile> | null>
}

export interface PublicationService {
  listMine(): Promise<{ id: number; status: PublicationStatusId; value: PublicationValue; createdAt: string; updatedAt: string }[]>
  saveDraft(value: PublicationValue, id?: number): Promise<number>
  submit(id: number): Promise<void>
  withdraw(id: number): Promise<void>
  remove(id: number): Promise<void>
}

export interface FavoriteService {
  list(): Promise<FavoriteRecord[]>
  add(opportunityId: number): Promise<void>
  remove(opportunityId: number): Promise<void>
}

export interface NotificationService {
  list(): Promise<AppNotification[]>
  setRead(id: number, read: boolean): Promise<void>
  markAllRead(): Promise<void>
}

export interface MessagingService {
  listConversations(): Promise<ChatConversation[]>
  openAbout(opportunityId: number): Promise<number>
  send(conversationId: number, text: string): Promise<ChatMessage>
  block(userId: string, blocked: boolean): Promise<void>
  report(conversationId: number, reason: string, details: string): Promise<void>
}

/**
 * Organisations. Le statut de vérification est en lecture seule pour le client :
 * le serveur seul écrit verification.status et confirmedBy.
 */
export interface OrganizationService {
  list(filters?: { query?: string; type?: string }): Promise<(Organization & { id: number })[]>
  get(id: number): Promise<(Organization & { id: number }) | null>
  saveMine(profile: Omit<Organization, 'verification'>): Promise<Organization & { id: number }>
  /** Crée une demande « en_attente » ; les justificatifs passent par un stockage privé. */
  requestVerification(organizationId: number): Promise<void>
}

/**
 * Modération. Chaque appel doit être refusé par le serveur si la session n’a pas
 * le rôle modérateur (rôle stocké dans une table dédiée, jamais dans le profil
 * ni dans le navigateur) ; chaque décision est journalisée côté serveur.
 */
export interface ModerationService {
  /** Indique seulement s’il faut afficher l’interface : le serveur revérifie à chaque action. */
  canModerate(): Promise<boolean>
  queue(status: 'en_attente' | 'publie' | 'refuse'): Promise<{ id: number; title: string; status: PublicationStatusId }[]>
  reports(state?: 'ouvert' | 'classe' | 'traite'): Promise<{ id: number; target: string; reason: string; state: string }[]>
  users(): Promise<{ id: number; pseudonym: string; accountKind: 'personnel' | 'organisation'; state: 'actif' | 'suspendu' }[]>
  decide(decision: ModerationDecision): Promise<void>
  history(): Promise<ModerationHistoryEntry[]>
}
