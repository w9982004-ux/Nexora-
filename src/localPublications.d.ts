import type { PublicationStatusId } from './publicationStatus.js'
import type { PublicationValue } from './publicationForm.js'
export type LocalPublication = { id: number; status: PublicationStatusId; value: PublicationValue; createdAt: string; updatedAt: string }
export function createLocalPublication(list: LocalPublication[], value: PublicationValue, options?: { status?: PublicationStatusId; now?: string }): LocalPublication[]
export function updateLocalPublication(list: LocalPublication[], id: number, value: PublicationValue, options?: { now?: string }): LocalPublication[]
export function changeLocalPublicationStatus(list: LocalPublication[], id: number, to: PublicationStatusId, options?: { now?: string }): LocalPublication[]
export function deleteLocalPublication(list: LocalPublication[], id: number): LocalPublication[]
export function toListing(publication: LocalPublication): import('./data/demoContent').Opportunity
