import { useState, useRef } from 'react'
import { useLiveQuery, eq } from '@tanstack/react-db'
import { profileCollection } from '#/lib/db'
import { UserProfileSchema } from '#/lib/schemas'

type Props = {
  onComplete: () => void
}

export default function ResumeUpload({ onComplete }: Props) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: existingProfile } = useLiveQuery((q) =>
    q
      .from({ p: profileCollection })
      .where(({ p }) => eq(p.id, 'default'))
      .findOne()
  )

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file')
      return
    }

    setError(null)
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/ai/parse-resume', {
        method: 'POST',
        body: formData,
      })

      const data = (await res.json()) as { profile?: unknown; error?: string }

      if (!res.ok) {
        throw new Error(data?.error ?? 'Failed to parse resume')
      }

      const parsed = UserProfileSchema.safeParse(data.profile)
      if (!parsed.success) {
        throw new Error('Invalid profile format from parser')
      }
      const profile = { ...parsed.data, id: 'default' as const }

      try {
        profileCollection.update('default', (draft) => {
          Object.assign(draft, profile)
        })
      } catch {
        profileCollection.insert(profile)
      }

      onComplete()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to parse PDF')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-6">
      <p className="mb-4 text-sm text-[var(--sea-ink-soft)]">
        Drop a PDF here or click to browse.
      </p>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed transition ${
          isDragging
            ? 'border-[var(--accent)] bg-[var(--accent)]/15'
            : 'border-[var(--line)] hover:border-[var(--accent)]/60'
        } ${isUploading ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleInputChange}
          className="hidden"
        />
        {isUploading ? (
          <span className="text-sm text-[var(--sea-ink-soft)]">Parsing resume…</span>
        ) : (
          <>
            <svg className="size-10 text-[var(--sea-ink-soft)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="text-sm font-medium text-[var(--sea-ink)]">PDF only</span>
          </>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {existingProfile && (
        <p className="mt-4 text-sm text-[var(--sea-ink-soft)]">
          Existing profile found. Upload a new PDF to replace it.
        </p>
      )}
    </div>
  )
}
