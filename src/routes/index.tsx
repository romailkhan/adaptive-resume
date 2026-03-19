import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useLiveQuery, eq } from '@tanstack/react-db'
import { profileCollection } from '#/lib/db'
import JobDescriptionInput from '#/components/JobDescriptionInput'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/')({
  ssr: false,
  component: LandingPage,
})

function LandingPage() {
  const navigate = useNavigate()

  const { data: profile } = useLiveQuery((q) =>
    q
      .from({ p: profileCollection })
      .where(({ p }) => eq(p.id, 'default'))
      .findOne()
  )

  const hasProfile = Boolean(
    profile?.contact?.name ||
    profile?.education?.length ||
    profile?.workExperience?.length
  )

  const handleGenerate = (outputId: string) => {
    navigate({ to: '/build', search: { step: 'output', output: outputId } })
  }

  return (
    <div className="flex flex-col">
      <div className="border-b border-[var(--line)] bg-[var(--chip-bg)]/50 px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <h1 className="text-lg font-semibold tracking-tight text-[var(--sea-ink)]">
            Adaptive Resume
          </h1>
          <Link
            to="/build"
            search={hasProfile ? { step: 'upload' } : undefined}
            className={cn(
              'rounded-lg px-4 py-2 text-sm font-medium transition',
              hasProfile
                ? 'border border-[var(--line)] text-[var(--sea-ink)] hover:bg-[var(--line)]/20'
                : 'bg-[var(--accent)] text-white hover:opacity-90'
            )}
          >
            {hasProfile ? 'New Resume' : 'Get Started'}
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        {hasProfile && profile ? (
          <div className="space-y-10">
            <section className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-6">
              <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-[var(--sea-ink-soft)]">
                Your Profile
              </h2>
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                {profile.contact?.name && (
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Name</span>
                    <p className="font-medium text-[var(--sea-ink)]">
                      {profile.contact.name}
                    </p>
                  </div>
                )}
                {profile.contact?.email && (
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Email</span>
                    <p className="font-medium text-[var(--sea-ink)]">
                      {profile.contact.email}
                    </p>
                  </div>
                )}
                {profile.education?.length ? (
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Education</span>
                    <p className="font-medium text-[var(--sea-ink)]">
                      {profile.education.length} entries
                    </p>
                  </div>
                ) : null}
                {profile.workExperience?.length ? (
                  <div>
                    <span className="text-[var(--sea-ink-soft)]">Experience</span>
                    <p className="font-medium text-[var(--sea-ink)]">
                      {profile.workExperience.length} roles
                    </p>
                  </div>
                ) : null}
                {profile.skills?.length ? (
                  <div className="sm:col-span-2">
                    <span className="text-[var(--sea-ink-soft)]">Skills</span>
                    <p className="font-medium text-[var(--sea-ink)]">
                      {profile.skills.slice(0, 6).join(' · ')}
                      {profile.skills.length > 6 ? ' …' : ''}
                    </p>
                  </div>
                ) : null}
              </div>
              <Link
                to="/build"
                search={{ step: 'edit' }}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
              >
                Edit profile
                <span aria-hidden>→</span>
              </Link>
            </section>

            <section className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-6">
              <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-[var(--sea-ink-soft)]">
                Generate Project Suggestions
              </h2>
              <JobDescriptionInput onGenerate={handleGenerate} />
            </section>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="mb-6 max-w-md text-[var(--sea-ink-soft)]">
              Upload your resume to build your profile, then get tailored project
              ideas for any job description.
            </p>
            <Link
              to="/build"
              className="rounded-xl bg-[var(--accent)] px-8 py-3.5 text-base font-semibold text-white no-underline transition hover:opacity-90"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
