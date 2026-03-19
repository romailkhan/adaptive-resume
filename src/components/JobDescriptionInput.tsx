import { useState } from 'react'
import { useLiveQuery, eq } from '@tanstack/react-db'
import { profileCollection, agentOutputsCollection } from '#/lib/db'
import { z } from 'zod'

const GenerateResumeResponseSchema = z.object({
  content: z.string().optional().default(''),
  error: z.string().optional(),
})

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

type Props = {
  onGenerate: (outputId: string) => void
  onBack?: () => void
}

export default function JobDescriptionInput({ onGenerate, onBack }: Props) {
  const [jobText, setJobText] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { data: profile } = useLiveQuery((q) =>
    q
      .from({ p: profileCollection })
      .where(({ p }) => eq(p.id, 'default'))
      .findOne()
  )

  const handleGenerate = async () => {
    if (!profile || !jobText.trim()) return

    setError(null)
    setIsGenerating(true)

    try {
      const res = await fetch('/api/ai/generate-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          jobDescription: jobText.trim(),
        }),
      })

      const data = GenerateResumeResponseSchema.parse(await res.json())

      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to generate')
      }

      const content = data.content
      const createdAt = new Date().toISOString()
      const outputId = `output-${Date.now()}`
      const name = formatTimestamp(createdAt)

      agentOutputsCollection.insert({
        id: outputId,
        name,
        content,
        jobDescriptionText: jobText.trim(),
        profileId: profile.id,
        createdAt,
      })

      onGenerate(outputId)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-[var(--sea-ink-soft)]">
        Paste the job description below to get tailored project ideas for your resume.
      </p>

      <textarea
        value={jobText}
        onChange={(e) => setJobText(e.target.value)}
        placeholder="Paste the job description here..."
        rows={10}
        className="w-full resize-y rounded-lg border border-[var(--line)] bg-[var(--bg-base)]/50 px-4 py-3 text-sm text-[var(--sea-ink)] placeholder:text-[var(--sea-ink-soft)]/60 focus:border-[var(--accent)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 disabled:opacity-60"
        disabled={isGenerating}
      />

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            disabled={isGenerating}
            className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--sea-ink)] transition hover:bg-[var(--line)]/20 disabled:opacity-50"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!jobText.trim() || isGenerating}
          className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {isGenerating ? 'Generating…' : 'Generate Projects'}
        </button>
      </div>
    </div>
  )
}
