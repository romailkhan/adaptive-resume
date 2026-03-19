import type { UserProfile, ContactInfo } from './schemas'

const SECTION_HEADERS = [
  'education',
  'academic',
  'work experience',
  'experience',
  'employment',
  'professional experience',
  'skills',
  'technical skills',
  'projects',
  'research',
  'publications',
  'summary',
  'objective',
  'certifications',
  'honors',
  'interests',
]

function createSectionRegex(): RegExp {
  const pattern = SECTION_HEADERS.join('|').replace(/\s+/g, '\\s+')
  return new RegExp(`\\b(${pattern})\\b`, 'gi')
}

const SECTION_REGEX = createSectionRegex()

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
const PHONE_REGEX = /(?:\+?1[-.]?)?\(?[0-9]{3}\)?[-.]?[0-9]{3}[-.]?[0-9]{4}/g
const LINKEDIN_REGEX = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s\)]+/gi
const GITHUB_REGEX = /(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s\)]+/gi
const URL_REGEX = /https?:\/\/[^\s\)]+/g
const DATE_RANGE_REGEX = /(\d{4}|\w+\s*\d{4})\s*[-–—]\s*(\d{4}|present|current|now)/gi
const BULLET_REGEX = /^[\s]*[•\-*▪▸►]\s*/gm

function extractContact(text: string): ContactInfo {
  const lines = text.split(/\r?\n/)
  const firstChunk = lines.slice(0, 8).join('\n')

  const emails = firstChunk.match(EMAIL_REGEX) ?? []
  const phones = firstChunk.match(PHONE_REGEX) ?? []
  const linkedins = firstChunk.match(LINKEDIN_REGEX) ?? []
  const githubs = firstChunk.match(GITHUB_REGEX) ?? []
  const urls = firstChunk.match(URL_REGEX) ?? []

  const contact: ContactInfo = {
    name: '',
    email: emails[0] ?? '',
    phone: phones[0] ?? '',
    linkedin: linkedins[0] ?? '',
    github: githubs[0] ?? '',
    website: urls.find((u) => !u.includes('linkedin') && !u.includes('github')) ?? '',
    location: '',
  }

  const topLines = lines.slice(0, 5).filter((l) => l.trim().length > 0)
  if (topLines.length > 0 && !topLines[0].match(EMAIL_REGEX) && !topLines[0].match(PHONE_REGEX)) {
    contact.name = topLines[0].trim()
  }

  const locationPatterns = [
    /(?:^|\n)\s*([A-Za-z\s,]+,\s*[A-Z]{2}(?:\s+\d{5})?)\s*$/m,
    /(?:^|\n)\s*([A-Za-z\s]+,\s*[A-Za-z\s]+)\s*$/m,
  ]
  for (const pattern of locationPatterns) {
    const m = text.match(pattern)
    if (m) {
      contact.location = m[1].trim()
      break
    }
  }

  return contact
}

function findSections(text: string): Map<string, string> {
  const sections = new Map<string, string>()
  const normalized = text.replace(/\r\n/g, '\n')

  let lastHeader = 'preamble'
  let lastIndex = 0

  const matches = [...normalized.matchAll(SECTION_REGEX)]

  for (const match of matches) {
    const header = match[1].toLowerCase().trim()
    const idx = match.index ?? 0

    const content = normalized.slice(lastIndex, idx).trim()
    if (content.length > 2) {
      sections.set(lastHeader, content)
    }

    lastHeader = header
    lastIndex = idx
  }

  const remainder = normalized.slice(lastIndex).trim()
  if (remainder.length > 2) {
    sections.set(lastHeader, remainder)
  }

  return sections
}

function parseEducation(sectionText: string): UserProfile['education'] {
  const entries: UserProfile['education'] = []
  const blocks = sectionText.split(/\n(?=[A-Z][^a-z]*\s|[\w\s]+\s+\d{4})/).filter(Boolean)

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i].trim()
    if (block.length < 10) continue

    const lines = block.split(/\n/).map((l) => l.trim()).filter(Boolean)
    if (lines.length === 0) continue

    const dateMatch = block.match(DATE_RANGE_REGEX)
    const dates = dateMatch ? dateMatch[0] : ''
    const school = lines[0]
    const degree = lines[1] ?? ''
    const rest = lines.slice(2)

    entries.push({
      id: `edu-${i}-${Date.now()}`,
      school,
      degree,
      startDate: dates.split(/\s*[-–—]\s*/)[0]?.trim(),
      endDate: dates.split(/\s*[-–—]\s*/)[1]?.trim(),
      coursework: rest.length > 0 ? rest : undefined,
    })
  }

  return entries
}

function parseExperience(sectionText: string): UserProfile['workExperience'] {
  const entries: UserProfile['workExperience'][] = []
  const blocks = sectionText.split(/\n\s*\n/).filter((b) => b.trim().length > 20)

  for (let i = 0; i < blocks.length; i++) {
    const parsed = parseExperienceBlock(blocks[i].trim(), i)
    if (parsed && parsed.company) entries.push(parsed)
  }

  if (entries.length === 0) {
    const fallback = parseExperienceBlock(sectionText, 0)
    if (fallback && (fallback.company || fallback.bullets.length > 0)) {
      entries.push(fallback)
    }
  }

  return entries
}

function parseExperienceBlock(block: string, idx: number): UserProfile['workExperience'] | null {
  const lines = block.split(/\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length === 0) return null

  const first = lines[0]
  const dateRangeMatch = first.match(/(\d{4}|\w+\s*\d{4})\s*[-–—]\s*(\d{4}|present|current|now)/i)
  const datePart = dateRangeMatch ? dateRangeMatch[0] : ''
  const companyLine = dateRangeMatch ? first.replace(dateRangeMatch[0], '').trim() : first
  const company = companyLine.split(/\s+[-–—]\s+/)[0]?.trim() ?? companyLine

  const title = lines[1] && lines[1] !== company ? lines[1] : ''

  const bullets = block
    .split(/\n/)
    .map((l) => l.replace(BULLET_REGEX, '').trim())
    .filter((l) => l.length > 15 && !/^\d{4}/.test(l) && l !== company && l !== title)

  return {
    id: `work-${idx}-${Date.now()}`,
    company: company || 'Unknown',
    title,
    startDate: datePart ? datePart.split(/\s*[-–—]\s*/)[0]?.trim() : undefined,
    endDate: datePart ? datePart.split(/\s*[-–—]\s*/)[1]?.trim() : undefined,
    bullets: bullets.slice(0, 8),
  }
}

function parseSkills(sectionText: string): string[] {
  const text = sectionText.replace(BULLET_REGEX, ' ')
  const separators = /[,;•\|\n]/
  const parts = text.split(separators).map((s) => s.trim()).filter((s) => s.length > 1 && s.length < 50)
  return [...new Set(parts)]
}

function parseProjects(sectionText: string): UserProfile['projects'] {
  const entries: UserProfile['projects'] = []
  const blocks = sectionText.split(/\n(?=[A-Z\[\(])/).filter((b) => b.trim().length > 15)

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i].trim()
    const lines = block.split(/\n/).map((l) => l.trim()).filter(Boolean)
    const name = lines[0] ?? ''
    const bullets = lines
      .slice(1)
      .map((l) => l.replace(BULLET_REGEX, '').trim())
      .filter((l) => l.length > 5)

    if (name) {
      entries.push({
        id: `proj-${i}-${Date.now()}`,
        name,
        bullets: bullets.length > 0 ? bullets : undefined,
      })
    }
  }

  return entries
}

function parseResearch(sectionText: string): UserProfile['research'] {
  const entries: UserProfile['research'] = []
  const blocks = sectionText.split(/\n(?=[A-Z\[\("])/).filter((b) => b.trim().length > 15)

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i].trim()
    const lines = block.split(/\n/).map((l) => l.trim()).filter(Boolean)
    const title = lines[0] ?? ''
    if (title) {
      entries.push({
        id: `res-${i}-${Date.now()}`,
        title,
        description: lines.slice(1).join(' ').slice(0, 500) || undefined,
      })
    }
  }

  return entries
}

export function parseResumeText(text: string): UserProfile {
  const contact = extractContact(text)
  const sections = findSections(text)

  const getSection = (...keys: string[]): string => {
    for (const k of keys) {
      for (const [header, content] of sections) {
        if (header.toLowerCase().includes(k) && content.length > 3) return content
      }
    }
    return ''
  }

  if (sections.size === 0) {
    sections.set('preamble', text)
  }

  const education = parseEducation(
    getSection('education', 'academic')
  )
  const workExperience = parseExperience(
    getSection('experience', 'work experience', 'employment', 'professional')
  )
  const skills = parseSkills(
    getSection('skills', 'technical skills')
  )
  const projects = parseProjects(
    getSection('projects')
  )
  const research = parseResearch(
    getSection('research', 'publications')
  )

  return {
    id: 'default',
    contact,
    education,
    workExperience,
    skills,
    projects,
    research,
    interests: [],
  }
}
