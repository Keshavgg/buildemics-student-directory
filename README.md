# Buildemics Student Public Directory

A public, consent-first, LLM-indexable directory of Buildemics student researchers and builders.

## Features Implemented
- **Auth & Consent (`lib/auth.ts`, `app/login`, `app/profile`):** Signed HTTP-only session cookie with 1-click Demo Student Login (`arjun.mehta@buildemics.edu`) and open email signup. Explicit opt-in consent toggle (`"Show my profile in the Buildemics public directory"`) + per-field privacy controls (`hideSchool`, `hideEmail`).
- **AI Profile Card Builder (`app/api/generate-card`, `lib/ai.ts`):** Extracts text from uploaded PDF resumes (`unpdf`) + pasted project descriptions/links and structures them into an editable profile card (`name`, `school`, `grade`, `headline`, `bio`, `subjects`, `skills`, `researchAndProjects`, `links`) using OpenRouter/OpenAI LLM with a deterministic fallback parser.
- **Featured Buildemics Researchers (`lib/seed.ts`, `lib/store.ts`):** Students who completed a Buildemics research programme carry the **"Buildemics Researcher"** badge and are sorted first in the directory.
- **Public Searchable Directory (`app/page.tsx`, `components/DirectoryClient.tsx`):** Searchable and filterable by subject, skill, grade, and natural semantic queries (e.g. `"students who did climate research"`), with zero login required.
- **LLM-Indexable Architecture:**
  - Server-rendered profile pages (`/students/[slug]`) with clean URLs
  - `schema.org` `Person` + `CreativeWork` JSON-LD embedded in every profile page
  - Dynamic XML sitemap (`/sitemap.xml`)
  - `/llms.txt` index + clean Markdown endpoints (`/api/students/[slug]`)
  - `robots.txt` explicitly welcoming `GPTBot`, `OAI-SearchBot`, `PerplexityBot`, `Google-Extended`, and `ClaudeBot`
  - Dynamic Open Graph preview images (`/students/[slug]/opengraph-image`) + Share button

## Running Locally
```bash
npm install
npm run dev
```
Optional env vars: `OPENROUTER_API_KEY` (or `OPENAI_API_KEY`), `NEXT_PUBLIC_SITE_URL`, `SESSION_SECRET`.
