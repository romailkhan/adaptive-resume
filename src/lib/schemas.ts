import { z } from 'zod'

// ============================================================================
// Contact & Basic Info
// ============================================================================

export const ContactInfoSchema = z.object({
  name: z.string().default(''),
  email: z.string().default(''),
  phone: z.string().default(''),
  linkedin: z.string().default(''),
  github: z.string().default(''),
  website: z.string().default(''),
  location: z.string().default(''),
})

export type ContactInfo = z.infer<typeof ContactInfoSchema>

// ============================================================================
// User Profile (parsed from resume, editable)
// ============================================================================

export const EducationEntrySchema = z.object({
  id: z.string(),
  school: z.string(),
  degree: z.string(),
  field: z.string().optional(),
  location: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  gpa: z.string().optional(),
  coursework: z.array(z.string()).optional(),
  honors: z.array(z.string()).optional(),
})

export const WorkExperienceEntrySchema = z.object({
  id: z.string(),
  company: z.string(),
  title: z.string(),
  location: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  current: z.boolean().default(false),
  bullets: z.array(z.string()),
})

export const ProjectEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  techStack: z.array(z.string()).optional(),
  url: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  bullets: z.array(z.string()).optional(),
})

export const ResearchEntrySchema = z.object({
  id: z.string(),
  title: z.string(),
  institution: z.string().optional(),
  description: z.string().optional(),
  publication: z.string().optional(),
  date: z.string().optional(),
})

export const UserProfileSchema = z.object({
  id: z.string(),
  contact: ContactInfoSchema,
  education: z.array(EducationEntrySchema).default([]),
  workExperience: z.array(WorkExperienceEntrySchema).default([]),
  skills: z.array(z.string()).default([]),
  projects: z.array(ProjectEntrySchema).default([]),
  research: z.array(ResearchEntrySchema).default([]),
  interests: z.array(z.string()).default([]),
  savedAt: z.string().optional(), // ISO date when profile was last saved
})

export type UserProfile = z.infer<typeof UserProfileSchema>
export type EducationEntry = z.infer<typeof EducationEntrySchema>
export type WorkExperienceEntry = z.infer<typeof WorkExperienceEntrySchema>
export type ProjectEntry = z.infer<typeof ProjectEntrySchema>
export type ResearchEntry = z.infer<typeof ResearchEntrySchema>

// ============================================================================
// Resume Content (AI-generated, Jake's template structure)
// ============================================================================

export const ResumeHeaderSchema = z.object({
  name: z.string(),
  contactLine: z.string(), // "phone | email | linkedin | github"
})

export const ResumeEducationEntrySchema = z.object({
  school: z.string(),
  degree: z.string(),
  field: z.string().optional(),
  location: z.string().optional(),
  dates: z.string(),
  gpa: z.string().optional(),
  coursework: z.array(z.string()).optional(),
  honors: z.array(z.string()).optional(),
})

export const ResumeExperienceEntrySchema = z.object({
  company: z.string(),
  title: z.string(),
  location: z.string().optional(),
  dates: z.string(),
  bullets: z.array(z.string()),
})

export const ResumeProjectEntrySchema = z.object({
  name: z.string(),
  techStack: z.string().optional(),
  bullets: z.array(z.string()),
})

export const ResumeContentSchema = z.object({
  header: ResumeHeaderSchema,
  education: z.array(ResumeEducationEntrySchema).default([]),
  experience: z.array(ResumeExperienceEntrySchema).default([]),
  projects: z.array(ResumeProjectEntrySchema).default([]),
  skills: z.record(z.string(), z.array(z.string())).default({}), // e.g. { "Languages": ["Python", "TypeScript"], "Tools": ["Git", "Docker"] }
})

export type ResumeContent = z.infer<typeof ResumeContentSchema>

// ============================================================================
// AI Suggestions
// ============================================================================

export const AISuggestionsSchema = z.object({
  recommendedProjects: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      relevanceReason: z.string(),
      suggestedBullets: z.array(z.string()).optional(),
    })
  ).default([]),
  skillsToHighlight: z.array(z.string()).default([]),
  keywordsToInclude: z.array(z.string()).default([]),
  overallTips: z.array(z.string()).default([]),
})

export type AISuggestions = z.infer<typeof AISuggestionsSchema>
