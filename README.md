# Adaptive Resume Builder

Generate tailored project suggestions for any job description. Upload your resume, paste a job listing, and get industry-standard project ideas that match your skills and the role.

## What It Does

1. **Upload** your resume (PDF) — parse and extract education, experience, skills, and projects
2. **Edit** your profile — refine parsed data before generating suggestions
3. **Generate** project ideas — paste a job description and get 5–7 actionable projects tailored to that role and your background
4. **Browse outputs** — view past suggestions in a side panel, organized by generation time

The AI prioritizes your existing skills while bridging toward job requirements, favoring industry-standard patterns (distributed systems, observability, CI/CD, etc.) that hiring managers recognize.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | TanStack Start (React 19, Vite 7) |
| **Routing** | TanStack Router |
| **Data / State** | TanStack DB (localStorage collections, live queries) |
| **AI** | TanStack AI + OpenRouter (OpenAI-compatible API) |
| **Styling** | Tailwind CSS v4 |
| **PDF Parsing** | pdf-parse |
| **Validation** | Zod |
| **Language** | TypeScript |
| **Package Manager** | Bun |

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (runtime and package manager)

### Install

```bash
bun install
```

### Environment

Create a `.env` file in the project root:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
```

Get an API key at [openrouter.ai](https://openrouter.ai) (free tier available).

### Run

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
bun run build
```

## Project Structure

```
src/
├── components/     # UI components (OutputsPanel, JobDescriptionInput, ProfileEditor, etc.)
├── lib/            # Schemas, DB collections, AI config, resume parser
├── routes/         # File-based routes (pages and API handlers)
│   ├── api.ai.generate-resume.ts   # AI project generation endpoint
│   └── api.ai.parse-resume.ts      # PDF resume parsing endpoint
└── styles.css      # Global styles and Tailwind
```

## Data & Privacy

- **User data** (profile, outputs) is stored in **localStorage** — nothing leaves the browser except when generating (profile + job description sent to the AI API) or parsing (PDF sent to the parse endpoint)