# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

AI 命理网页应用 — a zero-dependency, mobile-first Chinese fortune-telling SPA. Users select a divination module, answer guided questions, then receive an AI-generated reading (core result → analysis → advice) with a follow-up chat. Seven modules: 梅花易数, 四柱八字, 六爻占卜, 紫微斗数, 奇门遁甲, 姓名解析, 生辰推算.

- **Stack**: Vanilla HTML/CSS/JS (ES Modules) frontend + Node.js native `http` backend (no npm runtime dependencies). DeepSeek API for readings, Supabase (PostgreSQL) for anonymous record storage.
- **Requires**: Node.js >= 18, `DEEPSEEK_API_KEY` in `.env` for real AI (falls back to local demo logic otherwise).

## Commands

```bash
node server.js       # Start on http://localhost:3000
npm run dev          # Start with --watch for auto-reload
npm start            # Production start
```

No build step, no linter, no test suite.

## Architecture

### Server (`server.js` → `src/`)

```
server.js                    # Entry: loads .env, creates http.Server
  └─ src/app.js              # Request router (static + 4 API routes)
       ├─ src/config/env.js  # .env parser (hand-written, no dotenv dep)
       ├─ src/utils/static.js # Static file serving + SPA fallback to index.html
       ├─ src/utils/http.js   # JSON body reader, response helpers
       └─ src/controllers/fortune-controller.js  # 3 endpoints below
            └─ src/services/fortune-service.js   # Orchestration layer
                 ├─ src/templates/question-flow.js   # Question definitions per module
                 ├─ src/templates/system-prompts.js  # AI prompts + JSON output schemas
                 ├─ src/services/openai-service.js   # DeepSeek API client (structured JSON)
                 ├─ src/services/local-fortune-service.js  # Demo fallback (keyword-based)
                 └─ src/services/reading-record-service.js # Save readings to Supabase
                      └─ src/services/supabase-service.js   # Supabase REST client
```

### API Routes

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/fortune/next-question` | Get next question for current module (body: `{module, answers}`) |
| POST | `/api/fortune/interpret` | Generate reading when all questions answered |
| POST | `/api/fortune/follow-up` | Follow-up question about an existing reading |
| GET | `/api/config/public` | Public runtime config (Supabase credentials) |

All API responses use `{success: boolean, message?, data?}` envelope. Static files are served from `public/` with SPA fallback (any path without a file extension returns `index.html`).

### Frontend (`public/`)

Single-page app, full re-render from state on every change:

```
public/index.html              # Mount point <div id="app">
  └─ public/scripts/main.js    # Event binding + app orchestration
       ├─ modules/state-manager.js  # Single mutable state object (no framework)
       ├─ modules/renderers.js      # Renders all views from state as HTML strings
       ├─ modules/question-metadata.js # Frontend mirror of question flow definitions
       ├─ services/api-service.js   # Backend API client
       ├─ services/supabase-service.js # Frontend Supabase config cache
       └─ utils/dom.js              # HTML escaping, text formatting
```

**Key pattern**: `state-manager.js` holds the single source of truth. `renderers.js` reads state and produces innerHTML. `main.js` binds events, calls API, mutates state via state-manager functions, then triggers `renderApp()`.

**State flow**: home → select module → question loop (get question → answer → get next) → review → loading (API call) → result (core + analysis + advice + follow-up chat).

### Question Flow System

Each module has a defined sequence of questions in `src/templates/question-flow.js` (`MODULE_FLOWS`). Questions can be: `single-select`, `text`, `textarea`, or `number`. Some are conditional (e.g., `timeDetail` only appears when `timeMode === 'specific'`). The frontend duplicates these flow definitions in `public/scripts/modules/question-metadata.js`.

### Services Not Currently Used

`src/services/{bazi,liuyao,ziwei,qimen,name,age}-service.js` exist as algorithm stubs but are **not wired in** — the app sends all interpretation requests directly to the DeepSeek API with domain knowledge embedded in the system prompt.

## Environment Variables

- `DEEPSEEK_API_KEY` — Required for real AI readings
- `DEEPSEEK_MODEL` — Default `deepseek-chat`
- `ENABLE_LOCAL_FALLBACK` — Default `true`; uses keyword-matching demo logic when API is unavailable
- `PORT` — Default `3000`
- `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` — For anonymous reading record storage; both must be set to enable

## Database

Supabase table `public.fortune_readings` (schema at `supabase/schema.sql`). Only INSERT via anon key (RLS policy allows anonymous inserts, no public read). Records are anonymous — no user authentication.
