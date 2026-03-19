import { useLiveQuery, eq } from '@tanstack/react-db'
import { profileCollection } from '#/lib/db'
import type {
  UserProfile,
  EducationEntry,
  WorkExperienceEntry,
  ProjectEntry,
  ResearchEntry,
  ContactInfo,
} from '#/lib/schemas'

type Props = {
  onContinue: () => void
  onBack: () => void
}

export default function ProfileEditor({ onContinue, onBack }: Props) {
  const { data: profile } = useLiveQuery((q) =>
    q
      .from({ p: profileCollection })
      .where(({ p }) => eq(p.id, 'default'))
      .findOne()
  )

  if (!profile) {
    return (
      <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-8 text-center">
        <p className="text-[var(--sea-ink-soft)]">No profile. Upload your resume first.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Back
        </button>
      </div>
    )
  }

  const updateContact = (updates: Partial<ContactInfo>) => {
    profileCollection.update('default', (draft) => {
      draft.contact = { ...draft.contact, ...updates }
    })
  }

  const updateEducation = (index: number, updates: Partial<EducationEntry>) => {
    profileCollection.update('default', (draft) => {
      if (draft.education[index]) {
        Object.assign(draft.education[index], updates)
      }
    })
  }

  const updateWork = (index: number, updates: Partial<WorkExperienceEntry>) => {
    profileCollection.update('default', (draft) => {
      if (draft.workExperience[index]) {
        Object.assign(draft.workExperience[index], updates)
      }
    })
  }

  const updateProject = (index: number, updates: Partial<ProjectEntry>) => {
    profileCollection.update('default', (draft) => {
      if (draft.projects[index]) {
        Object.assign(draft.projects[index], updates)
      }
    })
  }

  const updateResearch = (index: number, updates: Partial<ResearchEntry>) => {
    profileCollection.update('default', (draft) => {
      if (draft.research[index]) {
        Object.assign(draft.research[index], updates)
      }
    })
  }

  const addEducation = () => {
    profileCollection.update('default', (draft) => {
      draft.education.push({
        id: `edu-${Date.now()}`,
        school: '',
        degree: '',
      })
    })
  }

  const addWork = () => {
    profileCollection.update('default', (draft) => {
      draft.workExperience.push({
        id: `work-${Date.now()}`,
        company: '',
        title: '',
        bullets: [],
      })
    })
  }

  const addProject = () => {
    profileCollection.update('default', (draft) => {
      draft.projects.push({
        id: `proj-${Date.now()}`,
        name: '',
        bullets: [] as string[],
      })
    })
  }

  const removeEducation = (index: number) => {
    profileCollection.update('default', (draft) => {
      draft.education.splice(index, 1)
    })
  }

  const removeWork = (index: number) => {
    profileCollection.update('default', (draft) => {
      draft.workExperience.splice(index, 1)
    })
  }

  const removeProject = (index: number) => {
    profileCollection.update('default', (draft) => {
      draft.projects.splice(index, 1)
    })
  }

  const updateSkills = (skills: string[]) => {
    profileCollection.update('default', (draft) => {
      draft.skills = skills
    })
  }

  const saveProfile = () => {
    profileCollection.update('default', (draft) => {
      draft.savedAt = new Date().toISOString()
    })
    onContinue()
  }

  const isSaved = Boolean(profile.savedAt)
  const savedDate = profile.savedAt
    ? new Date(profile.savedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null

  const inputClass =
    'w-full rounded-lg border border-[var(--line)] bg-[var(--bg-base)]/50 px-3 py-2 text-sm text-[var(--sea-ink)] focus:border-[var(--accent)]/50 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20'

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--chip-bg)]/30 p-6">
      <p className="mb-6 text-sm text-[var(--sea-ink-soft)]">
        Review and edit your profile.
      </p>

      <section className="mb-8">
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-[var(--sea-ink-soft)]">
          Contact
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {(['name', 'email', 'phone', 'linkedin', 'github', 'location'] as const).map(
            (field) => (
              <div key={field}>
                <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                </label>
                <input
                  type="text"
                  value={profile.contact?.[field] ?? ''}
                  onChange={(e) =>
                    updateContact({ [field]: e.target.value })
                  }
                  placeholder={field === 'name' ? 'Full name' : field === 'email' ? 'email@example.com' : undefined}
                  className={inputClass}
                />
              </div>
            )
          )}
        </div>
      </section>

      <section className="mb-8">
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-[var(--sea-ink-soft)]">
          Education
        </h3>
        {profile.education?.map((edu, i) => (
          <div key={edu.id} className="mb-4 rounded-xl border border-[var(--line)] bg-[var(--bg-base)]/20 p-4">
            <div className="mb-3">
              <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">School</label>
              <input
                value={edu.school}
                onChange={(e) => updateEducation(i, { school: e.target.value })}
                placeholder="University name"
                className={inputClass}
              />
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Degree</label>
              <input
                value={edu.degree}
                onChange={(e) => updateEducation(i, { degree: e.target.value })}
                placeholder="e.g. B.S. Computer Science"
                className={inputClass}
              />
            </div>
            <div className="mb-3 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Start</label>
                <input
                  type="text"
                  value={edu.startDate ?? ''}
                  onChange={(e) => updateEducation(i, { startDate: e.target.value })}
                  placeholder="2020"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">End</label>
                <input
                  type="text"
                  value={edu.endDate ?? ''}
                  onChange={(e) => updateEducation(i, { endDate: e.target.value })}
                  placeholder="2024 or Present"
                  className={inputClass}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => removeEducation(i)}
              className="text-sm text-red-400 hover:text-red-300 hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addEducation}
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          + Add education
        </button>
      </section>

      <section className="mb-8">
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-[var(--sea-ink-soft)]">
          Work Experience
        </h3>
        {profile.workExperience?.map((work, i) => (
          <div key={work.id} className="mb-4 rounded-xl border border-[var(--line)] bg-[var(--bg-base)]/20 p-4">
            <div className="mb-3">
              <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Company</label>
              <input
                value={work.company}
                onChange={(e) => updateWork(i, { company: e.target.value })}
                placeholder="Company name"
                className={inputClass}
              />
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Title</label>
              <input
                value={work.title}
                onChange={(e) => updateWork(i, { title: e.target.value })}
                placeholder="Job title"
                className={inputClass}
              />
            </div>
            <div className="mb-3 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Start</label>
                <input
                  type="text"
                  value={work.startDate ?? ''}
                  onChange={(e) => updateWork(i, { startDate: e.target.value })}
                  placeholder="Jan 2020"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">End</label>
                <input
                  type="text"
                  value={work.endDate ?? ''}
                  onChange={(e) => updateWork(i, { endDate: e.target.value })}
                  placeholder="Present or Dec 2024"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Bullet points (one per line)</label>
              <textarea
                value={work.bullets?.join('\n') ?? ''}
                onChange={(e) =>
                  updateWork(i, {
                    bullets: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                  })
                }
                placeholder="Achievement or responsibility..."
                rows={4}
                className={inputClass}
              />
            </div>
            <button
              type="button"
              onClick={() => removeWork(i)}
              className="text-sm text-red-400 hover:text-red-300 hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addWork}
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          + Add experience
        </button>
      </section>

      <section className="mb-8">
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-[var(--sea-ink-soft)]">
          Projects
        </h3>
        {profile.projects?.map((proj, i) => (
          <div key={proj.id} className="mb-4 rounded-xl border border-[var(--line)] bg-[var(--bg-base)]/20 p-4">
            <div className="mb-3">
              <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Project name</label>
              <input
                value={proj.name}
                onChange={(e) => updateProject(i, { name: e.target.value })}
                placeholder="Project name"
                className={inputClass}
              />
            </div>
            <div className="mb-3">
              <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Bullet points (one per line)</label>
              <textarea
                value={proj.bullets?.join('\n') ?? ''}
                onChange={(e) =>
                  updateProject(i, {
                    bullets: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                  })
                }
                placeholder="What you built, tech used..."
                rows={3}
                className={inputClass}
              />
            </div>
            <button
              type="button"
              onClick={() => removeProject(i)}
              className="text-sm text-red-400 hover:text-red-300 hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addProject}
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          + Add project
        </button>
      </section>

      <section className="mb-8">
        <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-[var(--sea-ink-soft)]">
          Skills
        </h3>
        <div>
          <label className="mb-1 block text-xs text-[var(--sea-ink-soft)]">Comma-separated</label>
          <input
            type="text"
            value={profile.skills?.join(', ') ?? ''}
            onChange={(e) =>
              updateSkills(
                e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
              )
            }
            placeholder="Python, TypeScript, React, SQL..."
            className={inputClass}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--sea-ink)] transition hover:bg-[var(--line)]/20"
        >
          Back
        </button>
        <button
          type="button"
          onClick={saveProfile}
          className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
        >
          Save Profile
        </button>
        {isSaved && savedDate && (
          <span className="text-xs text-[var(--sea-ink-soft)]">
            Saved {savedDate}
          </span>
        )}
      </div>
    </div>
  )
}
