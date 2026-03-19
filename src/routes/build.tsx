import { useState } from 'react'
import { createFileRoute, Link, useSearch, useNavigate } from '@tanstack/react-router'
import { useLiveQuery, eq } from '@tanstack/react-db'
import ResumeUpload from '#/components/ResumeUpload'
import ProfileEditor from '#/components/ProfileEditor'
import ResumePreview from '#/components/ResumePreview'
import {
  agentOutputsCollection,
  persistDeleteAgentOutput,
} from '#/lib/db'

export const Route = createFileRoute('/build')({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    step: (search.step === 'upload' || search.step === 'edit' || search.step === 'preview' || search.step === 'output'
      ? search.step
      : undefined) as 'upload' | 'edit' | 'preview' | 'output' | undefined,
    resume: typeof search.resume === 'string' ? search.resume : undefined,
    output: typeof search.output === 'string' ? search.output : undefined,
  }),
  component: BuildPage,
})

type Step = 'upload' | 'edit' | 'preview' | 'output'

function OutputView({ outputId, onBack }: { outputId: string; onBack: () => void }) {
  const { data: output } = useLiveQuery((q) =>
    q
      .from({ o: agentOutputsCollection })
      .where(({ o }) => eq(o.id, outputId))
      .findOne()
  )

  const handleDelete = () => {
    agentOutputsCollection.delete(outputId)
    persistDeleteAgentOutput(outputId)
    onBack()
  }

  if (!output) {
    return (
      <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-8 text-center">
        <p className="text-[var(--sea-ink-soft)]">Output not found.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Back to Home
        </button>
      </div>
    )
  }
  const date = output.createdAt
    ? new Date(output.createdAt).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : ''
  return (
    <article className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-6 md:p-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--sea-ink)]">
          {output.name || 'Project suggestions'}
        </h1>
        {date && (
          <span className="text-sm text-[var(--sea-ink-soft)]">{date}</span>
        )}
      </header>
      <div className="prose prose-invert max-w-none">
        <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[var(--sea-ink)]">
          {output.content}
        </pre>
      </div>
      <footer className="mt-8 flex gap-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--sea-ink)] transition hover:bg-[var(--line)]/20"
        >
          Back to Home
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className="rounded-lg px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          Delete
        </button>
      </footer>
    </article>
  )
}

const STEP_LABELS: Record<Exclude<Step, 'output'>, string> = {
  upload: 'Put Resume',
  edit: 'Parse and Edit',
  preview: 'Preview',
}

function BuildPage() {
  const navigate = useNavigate()
  const search = useSearch({ from: '/build' })
  const isViewingResume = search.step === 'preview' && search.resume
  const isViewingOutput = search.step === 'output' && search.output
  const initialStep: Step =
    search.step === 'preview' ? 'preview'
    : search.step === 'output' ? 'output'
    : search.step === 'edit' ? 'edit'
    : 'upload'
  const [step, setStep] = useState<Step>(initialStep)

  return (
    <div className="flex flex-col">
      <div className="border-b border-[var(--line)] bg-[var(--chip-bg)]/50 px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
          >
            <span aria-hidden>←</span>
            Home
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        {isViewingOutput && search.output ? (
          <OutputView
            outputId={search.output}
            onBack={() => navigate({ to: '/' })}
          />
        ) : isViewingResume ? (
          <ResumePreview
            initialResumeId={search.resume}
            onBackToEdit={() => navigate({ to: '/build', search: { step: 'edit' } })}
            onBackToJob={() => navigate({ to: '/' })}
          />
        ) : (
          <>
            <div className="mb-8 flex gap-1 rounded-lg border border-[var(--line)] p-1">
              {(['upload', 'edit'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStep(s)}
                  className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                    step === s
                      ? 'bg-[var(--line)]/30 text-[var(--sea-ink)]'
                      : 'text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]'
                  }`}
                >
                  {STEP_LABELS[s]}
                </button>
              ))}
            </div>

            {step === 'upload' && (
              <ResumeUpload onComplete={() => setStep('edit')} />
            )}
            {step === 'edit' && (
              <ProfileEditor
                onContinue={() => navigate({ to: '/' })}
                onBack={() => setStep('upload')}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
