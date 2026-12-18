# MediGPT Frontend

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS frontend for **MediGPT** — delivering the Patient Workspace (streaming AI medical chat, PDF/image attachments, medical profile/memory, and hands-free multilingual voice assistant) and the RBAC-protected Admin Console (Knowledge Base & RAG versioning and Revenue & AI Cost Analytics).

> **Backend Repository:** [Alok-jena-tech/mediGPT-backend](https://github.com/Alok-jena-tech/mediGPT-backend)

---

## Tech Stack

- **Framework:** Next.js 16 (`App Router`), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, Radix UI primitives (`dialog`, `slot`, `toast`, `tooltip`), `lucide-react`, `framer-motion`
- **State & Data:** TanStack React Query v5, Zustand (`authStore`), Axios ([`apiClient.ts`](./src/constants/endpoints/apiClient.ts))
- **Forms & Content:** React Hook Form + Zod, `react-markdown` + `remark-gfm`
- **Testing & Linting:** Vitest, ESLint (`eslint-config-next`), TypeScript (`tsc --noEmit`)

---

## Repository Layout

```text
frontend/
├── src/
│   ├── apis/                    # Axios request helpers (auth, patient, chat, kb, voice, adminOps)
│   ├── app/
│   │   ├── (auth)/              # /login, /register
│   │   ├── (dashboard)/         # /dashboard, /dashboard/chat/[id], /dashboard/profile, /dashboard/voice
│   │   ├── (admin)/             # /admin, /admin/knowledge-base, /admin/analytics
│   │   └── page.tsx             # Landing / entry page
│   ├── components/              # UI primitives, AdminShell, ProtectedRoute, Can, chat & voice components
│   ├── constants/endpoints/     # apiClient.ts & ENDPOINTS map
│   ├── hooks/                   # Toast and confirmation hooks
│   ├── lib/                     # Auth permission guards & helpers
│   ├── querys/                  # React Query hooks
│   ├── store/                   # Zustand session & permission store
│   ├── types/                   # TypeScript interfaces matching backend schemas
│   └── validations/             # Zod schemas for forms
├── tests/                       # Vitest unit tests
├── .env.example
├── Dockerfile
└── package.json
```

---

## Application Routes

### Auth & Patient Workspace
- `/login`, `/register` — Patient and Admin authentication
- `/dashboard` — AI Medical Chat home & recent conversations
- `/dashboard/chat/[id]` — SSE streaming chat with emergency banners, citations, follow-ups, PDF/TXT/MD upload, and PNG/JPG/WEBP image analysis
- `/dashboard/profile` — Allergies, chronic conditions, medications, and AI Memory toggle
- `/dashboard/voice` — Multilingual Voice Assistant with browser recording, pause auto-send, hands-free loop, auto-detect language, and stored audio playback

### Admin Console
- `/admin` — Admin Overview with module access and assigned RBAC permission matrix
- `/admin/knowledge-base` — Knowledge Base version manager, document uploads, indexing status polling, and RAG query preview (`kb:manage`)
- `/admin/analytics` — Revenue & AI Cost Analytics dashboard (`ai_config:manage`) with 7D/30D/90D window, adjustable Plan (`$/mo`) ARPU input, daily cost/volume bars, feature & model breakdowns, and recent `ai_usage_logs`

---

## Local Setup

### 1. Install Dependencies
```powershell
npm install
```

### 2. Configure Environment Variables
```powershell
Copy-Item .env.example .env.local
```

Available variables in [`.env.example`](./.env.example):
- `NEXT_PUBLIC_API_BASE_URL` — Backend API base URL (default: `http://localhost:8000/api/v1`)
- `NEXT_PUBLIC_APP_NAME` — Application display name (default: `MediGPT`)

### 3. Start the Development Server
```powershell
npm run dev
```

Make sure the [MediGPT Backend API](https://github.com/Alok-jena-tech/mediGPT-backend) is running on `http://localhost:8000` (or update `NEXT_PUBLIC_API_BASE_URL`), then open `http://localhost:3000`.

---

## Scripts, Typecheck & Tests

```powershell
npx next typegen     # Regenerate Next.js App Router route types (run after adding/removing routes)
npm run typecheck    # TypeScript strict check (tsc --noEmit)
npm run lint         # ESLint check
npm test             # Run Vitest unit tests
npm run build        # Production Next.js build
npm start            # Serve production build on port 3000
```

---

## Docker

```powershell
docker build -t medigpt-frontend .
docker run -e NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1 -p 3000:3000 medigpt-frontend
```
