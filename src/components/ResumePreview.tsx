import { lazy, Suspense, useState } from 'react'
import { useLiveQuery } from '@tanstack/react-db'
import { resumeCollection } from '#/lib/db'
import type { GeneratedResumeEntry } from '#/lib/db'

const ResumePDF = lazy(() => import('./ResumePDF'))

type Props = {
  initialResumeId?: string | null
  onBackToEdit: () => void
  onBackToJob: () => void
}

function truncate(s: string, len: number) {
  if (s.length <= len) return s
  return s.slice(0, len).trim() + '…'
}

export default function ResumePreview({ initialResumeId, onBackToEdit, onBackToJob }: Props) {
  const { data: resumes } = useLiveQuery((q) =>
    q.from({ r: resumeCollection }).select(({ r }) => r)
  )

  const list: GeneratedResumeEntry[] = Array.isArray(resumes)
    ? [...resumes].sort((a, b) =>
        (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
      )
    : resumes
      ? [resumes]
      : []

  const [selectedId, setSelectedId] = useState<string | null>(initialResumeId ?? null)
  const selectedResume =
    list.find((r) => r.id === selectedId) ?? list[0] ?? null
  const effectiveSelectedId = selectedId ?? list[0]?.id

  if (!selectedResume) {
    return (
      <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-8 text-center">
        <p className="text-[var(--sea-ink-soft)]">No resume yet. Generate one first.</p>
        <button
          type="button"
          onClick={onBackToJob}
          className="mt-4 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Back
        </button>
      </div>
    )
  }

  const { resumeContent, suggestions } = selectedResume

  return (
    <div className="space-y-6">
      {list.length > 1 && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-4">
          <p className="mb-2 text-xs font-medium text-[var(--sea-ink-soft)]">
            Saved resumes ({list.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {list.map((r) => {
              const date = r.createdAt
                ? new Date(r.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })
                : ''
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={`rounded border px-3 py-1.5 text-left text-sm ${
                    effectiveSelectedId === r.id
                      ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--sea-ink)]'
                      : 'border-[var(--line)] hover:border-[var(--sea-ink-soft)]'
                  }`}
                >
                  {date ? `${date} — ` : ''}
                  {truncate(r.jobDescriptionText || 'Untitled', 35)}
                </button>
              )
            })}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-start gap-2">
        <Suspense fallback={<span className="text-sm text-[var(--sea-ink-soft)]">Loading…</span>}>
          <ResumePDF resumeContent={resumeContent} />
        </Suspense>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onBackToEdit}
            className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--sea-ink)] transition hover:bg-[var(--line)]/20"
          >
            Edit Profile
          </button>
          <button
            type="button"
            onClick={onBackToJob}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            New Job
          </button>
        </div>
      </div>
      <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-6">
          <div className="prose prose-sm prose-invert max-w-none">
            <div className="text-center">
              <h1 className="mb-1 text-2xl font-bold">
                {resumeContent?.header?.name ?? 'Your Name'}
              </h1>
              <p className="text-sm text-[var(--sea-ink-soft)]">
                {resumeContent?.header?.contactLine ?? ''}
              </p>
            </div>

            {resumeContent?.education?.length ? (
              <section className="mt-6">
                <h2 className="border-b-2 border-[var(--sea-ink)] pb-1 text-sm font-bold uppercase tracking-wider">
                  Education
                </h2>
                {resumeContent.education.map((edu, i) => (
                  <div key={`edu-${edu.school}-${edu.dates}-${i}`} className="mt-3">
                    <div className="flex justify-between">
                      <strong>{edu.school}</strong>
                      <span className="text-sm">{edu.dates}</span>
                    </div>
                    <p className="text-sm">
                      {edu.degree}
                      {edu.field ? `, ${edu.field}` : ''}
                      {edu.location ? ` — ${edu.location}` : ''}
                    </p>
                  </div>
                ))}
              </section>
            ) : null}

            {resumeContent?.experience?.length ? (
              <section className="mt-6">
                <h2 className="border-b-2 border-[var(--sea-ink)] pb-1 text-sm font-bold uppercase tracking-wider">
                  Experience
                </h2>
                {resumeContent.experience.map((exp, i) => (
                  <div key={`exp-${exp.company}-${exp.dates}-${i}`} className="mt-3">
                    <div className="flex justify-between">
                      <strong>{exp.company}</strong>
                      <span className="text-sm">{exp.dates}</span>
                    </div>
                    <p className="text-sm italic">
                      {exp.title}
                      {exp.location ? ` — ${exp.location}` : ''}
                    </p>
                    <ul className="mt-1 list-disc pl-5 text-sm">
                      {exp.bullets?.map((b, j) => (
                        <li key={`${exp.company}-bullet-${j}`}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            ) : null}

            {resumeContent?.projects?.length ? (
              <section className="mt-6">
                <h2 className="border-b-2 border-[var(--sea-ink)] pb-1 text-sm font-bold uppercase tracking-wider">
                  Projects
                </h2>
                {resumeContent.projects.map((proj, i) => (
                  <div key={`proj-${proj.name}-${i}`} className="mt-3">
                    <strong>{proj.name}</strong>
                    {proj.techStack ? (
                      <span className="text-sm"> — {proj.techStack}</span>
                    ) : null}
                    <ul className="mt-1 list-disc pl-5 text-sm">
                      {proj.bullets?.map((b, j) => (
                        <li key={`${proj.name}-bullet-${j}`}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            ) : null}

            {resumeContent?.skills &&
            Object.keys(resumeContent.skills).length > 0 ? (
              <section className="mt-6">
                <h2 className="border-b-2 border-[var(--sea-ink)] pb-1 text-sm font-bold uppercase tracking-wider">
                  Technical Skills
                </h2>
                <div className="mt-2 space-y-1 text-sm">
                  {Object.entries(resumeContent.skills).map(([cat, items]) => (
                    <p key={cat}>
                      <strong>{cat}:</strong>{' '}
                      {Array.isArray(items) ? items.join(', ') : items}
                    </p>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
      </div>

      {suggestions && (suggestions.recommendedProjects?.length || suggestions.skillsToHighlight?.length || suggestions.overallTips?.length) ? (
      <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-4">
        <p className="mb-3 text-xs font-medium text-[var(--sea-ink-soft)]">Suggestions</p>
          {suggestions?.recommendedProjects?.length ? (
            <div className="mb-4">
              <h4 className="mb-2 text-sm font-medium">Recommended Projects</h4>
              <ul className="space-y-2 text-sm text-[var(--sea-ink-soft)]">
                {suggestions.recommendedProjects.map((p, i) => (
                  <li key={`rec-${p.name}-${i}`} className="rounded bg-[var(--chip-bg)] p-2">
                    <strong>{p.name}</strong>
                    <p className="mt-1">{p.relevanceReason}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {suggestions?.skillsToHighlight?.length ? (
            <div className="mb-4">
              <h4 className="mb-2 text-sm font-medium">Skills to Highlight</h4>
              <p className="text-sm text-[var(--sea-ink-soft)]">
                {suggestions.skillsToHighlight.join(', ')}
              </p>
            </div>
          ) : null}
          {suggestions?.overallTips?.length ? (
            <div>
              <h4 className="mb-2 text-sm font-medium">Tips</h4>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--sea-ink-soft)]">
                {suggestions.overallTips.map((tip, i) => (
                  <li key={`tip-${i}`}>{tip}</li>
                ))}
              </ul>
            </div>
          ) : null}
      </div>
      ) : null}
    </div>
  )
}
