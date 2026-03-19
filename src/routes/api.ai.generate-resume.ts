import { createFileRoute } from '@tanstack/react-router'
import { chat } from '@tanstack/ai'
import { z } from 'zod'
import { createAIAdapter } from '#/lib/ai-config'
import { UserProfileSchema } from '#/lib/schemas'

const GenerateResumeRequestSchema = z.object({
  profile: UserProfileSchema,
  jobDescription: z.string().min(1, 'Job description is required'),
})

const SYSTEM_PROMPT = `You are an expert technical project designer who produces industry-standard, resume-worthy project ideas.

INDUSTRY-STANDARD means projects that:
- Hiring managers immediately recognize and value (no obscure or gimmicky ideas)
- Mirror real production systems: distributed services, observability stacks, CI/CD pipelines, API gateways
- Are common interview topics and frequently appear in job requirements (e.g. URL shortener, rate limiter, cache layer, K8s deployment, Prometheus/Grafana stack)
- Use mainstream tools: Postgres, Redis, Kubernetes, Docker, Grafana, Prometheus, OpenAPI, GitLab/GitHub CI, Terraform, etc.

PRIORITIZE THE CANDIDATE'S SKILLS: Use their profile (skills, work experience, education, existing projects) as the PRIMARY foundation. Every project should:
- Lean heavily on technologies they already know — prefer their stack over tools they haven't used
- Bridge from their strengths toward job requirements (use their skills to demonstrate what the role wants)
- Be achievable: a candidate with their background could realistically build it
- Only introduce 1–2 new technologies per project if needed to hit job requirements; never overload with unfamiliar tools

Given the candidate's profile and job description, produce exactly 5–7 projects that:
- Directly target required skills and bonus items from the job description
- Are concrete and actionable (specific tech choices, clear scope)
- Prefer proven patterns: distributed systems, observability, CI/CD, API design, data pipelines — adjust to the role domain and their background
- Avoid one-off novelty projects; every project should be something a senior engineer would expect to see in production

OUTPUT FORMAT (follow exactly):

[Section Header — e.g., "Core Infrastructure & Scalability Projects"]
1. [Project Title]
[One paragraph: what to build, concrete tech choices, and how it maps to job requirements. End with which required/bonus items it hits.]
2. [Project Title]
[Same format.]

[Next Section Header]
3. [Project Title]
[Paragraph.]
...continue for 5–7 total projects across 2–4 logical sections.

Group into 2–4 thematic sections. End each project with a sentence like "Hits X, Y, and Z from the job description."`

export const Route = createFileRoute('/api/ai/generate-resume')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const parsed = GenerateResumeRequestSchema.safeParse(body)
          if (!parsed.success) {
            const message = parsed.error.issues.map((e) => e.message).join(', ') || 'Invalid request'
            return new Response(
              JSON.stringify({ error: message }),
              { status: 400, headers: { 'Content-Type': 'application/json' } }
            )
          }
          const { profile, jobDescription } = parsed.data

          const adapter = createAIAdapter()

          const context = {
            profile: {
              contact: profile.contact,
              education: profile.education,
              workExperience: profile.workExperience,
              skills: profile.skills,
              projects: profile.projects,
              research: profile.research,
              interests: profile.interests,
            },
            jobDescription,
          }

          const content = (await chat({
            adapter,
            messages: [
              {
                role: 'user',
                content: `Using the candidate's SAVED PROFILE and the JOB DESCRIPTION below, produce 5–7 industry-standard project ideas.

## SAVED PROFILE — PRIORITIZE THIS (skills, work experience, education, projects)
Use their existing skills as the primary tech foundation. Prefer their stack; bridge from their strengths toward the role. Projects must be achievable for someone with their background.
${JSON.stringify(context.profile, null, 2)}

## JOB DESCRIPTION (extract required skills, tech stack, and bonus items)
${context.jobDescription}

Produce exactly 5–7 projects that lean on the candidate's skills while targeting the job. Use proven patterns (distributed systems, observability, CI/CD, etc.). Group into 2–4 sections, each project with a title and a paragraph. Be specific about tech stack — favor tools they already know.`,
              },
            ],
            systemPrompts: [SYSTEM_PROMPT],
            stream: false,
            maxTokens: 6000,
          })) as string

          return new Response(JSON.stringify({ content }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : 'Failed to generate resume'
          console.error('Generate resume error:', error)
          return new Response(
            JSON.stringify({ error: message }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            }
          )
        }
      },
    },
  },
})
