import {
  createCollection,
  localStorageCollectionOptions,
} from '@tanstack/react-db'
import {
  UserProfileSchema,
  ResumeContentSchema,
  AISuggestionsSchema,
  type UserProfile,
} from './schemas'
import { z } from 'zod'

// Re-export for convenience
export { useLiveQuery, eq } from '@tanstack/react-db'

// ============================================================================
// Stored types for collections (include id for keying)
// ============================================================================

const StoredProfileSchema = UserProfileSchema
export type StoredProfile = UserProfile

const JobDescriptionEntrySchema = z.object({
  id: z.string(),
  text: z.string(),
  createdAt: z.string(), // ISO date string
})
export type JobDescriptionEntry = z.infer<typeof JobDescriptionEntrySchema>

const GeneratedResumeEntrySchema = z.object({
  id: z.string(),
  profileId: z.string(),
  jobDescriptionId: z.string(),
  jobDescriptionText: z.string(),
  resumeContent: ResumeContentSchema,
  suggestions: AISuggestionsSchema,
  createdAt: z.string(),
})
export type GeneratedResumeEntry = z.infer<typeof GeneratedResumeEntrySchema>

const AgentOutputEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  content: z.string(),
  jobDescriptionText: z.string().optional(),
  profileId: z.string().optional(),
  createdAt: z.string(),
})
export type AgentOutputEntry = z.infer<typeof AgentOutputEntrySchema>

// ============================================================================
// Collections
// ============================================================================

export const profileCollection = createCollection(
  localStorageCollectionOptions({
    id: 'resume-profiles',
    storageKey: 'resume-profiles',
    getKey: (item: StoredProfile) => item.id,
    schema: StoredProfileSchema,
  })
)

export const jobDescriptionCollection = createCollection(
  localStorageCollectionOptions({
    id: 'resume-jobs',
    storageKey: 'resume-jobs',
    getKey: (item: JobDescriptionEntry) => item.id,
    schema: JobDescriptionEntrySchema,
  })
)

export const resumeCollection = createCollection(
  localStorageCollectionOptions({
    id: 'resume-generated',
    storageKey: 'resume-generated',
    getKey: (item: GeneratedResumeEntry) => item.id,
    schema: GeneratedResumeEntrySchema,
  })
)

const AGENT_OUTPUTS_STORAGE_KEY = 'agent-outputs'

export const agentOutputsCollection = createCollection(
  localStorageCollectionOptions({
    id: 'agent-outputs',
    storageKey: AGENT_OUTPUTS_STORAGE_KEY,
    getKey: (item: AgentOutputEntry) => item.id,
    schema: AgentOutputEntrySchema,
  })
)

/** Decode storage key (matches TanStack DB format) */
function decodeStorageKey(encodedKey: string): string | number {
  if (encodedKey.startsWith('n:')) return Number(encodedKey.slice(2))
  if (encodedKey.startsWith('s:')) return encodedKey.slice(2)
  return encodedKey
}

/** Persist delete of an agent output to localStorage. Use when collection.delete() does not persist. */
export function persistDeleteAgentOutput(outputId: string): void {
  if (typeof window === 'undefined') return
  try {
    const raw = window.localStorage.getItem(AGENT_OUTPUTS_STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Record<string, { versionKey?: string; data?: { id?: string } }>
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return

    let changed = false
    for (const encodedKey of Object.keys(parsed)) {
      const entry = parsed[encodedKey]
      const decodedKey = decodeStorageKey(encodedKey)
      const match =
        decodedKey === outputId ||
        (entry?.data && typeof entry.data === 'object' && entry.data.id === outputId)
      if (match) {
        delete parsed[encodedKey]
        changed = true
        break
      }
    }
    if (changed) {
      window.localStorage.setItem(AGENT_OUTPUTS_STORAGE_KEY, JSON.stringify(parsed))
    }
  } catch {
    // ignore
  }
}
