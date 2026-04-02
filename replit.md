# AI Charades Card Game

## Overview

Mobile-first progressive web app (PWA) for playing AI-generated charades. Players choose a topic, AI generates 8 fresh cards per round, teams compete with a countdown timer, and scores are tracked across rounds. No accounts needed.

## Architecture

Thin-server architecture — bulk of game logic lives client-side. The backend is solely an API proxy that keeps the Claude API key server-side.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 18 + Vite + Tailwind CSS + Framer Motion
- **Routing**: Wouter (client-side)
- **API framework**: Express 5
- **AI**: Claude Haiku (claude-haiku-4-5) via Replit AI Integrations proxy
- **Validation**: Zod (zod/v4), drizzle-zod
- **API codegen**: Orval (from OpenAPI spec)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/          # Express API server (AI proxy)
│   └── charades/            # React + Vite PWA frontend
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval codegen config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   ├── db/                  # Drizzle ORM schema + DB connection
│   └── integrations-anthropic-ai/  # Anthropic SDK wrapper
├── scripts/                 # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Key Endpoints

- `POST /api/charades/generate-deck` — Generate 8 AI cards for topic + difficulty
- `GET /api/healthz` — Health check

## Game Flow

Home → Setup (3 steps: Teams → Topic → Settings) → Loading (AI generates cards) → Game (timer + Got It/Skip) → Round End → Game End

## Features

- AI card generation via Claude Haiku (claude-haiku-4-5)
- Offline caching of last 3 decks in localStorage (LRU eviction)
- Countdown timer synced to Date.now() (no drift)
- Timer pulse warning at ≤10 seconds remaining
- Haptic feedback on timer expiry (navigator.vibrate)
- Team scoring across multiple rounds
- Confetti celebration on round/game end
- Content safety via system prompt

## Environment Variables

- `AI_INTEGRATIONS_ANTHROPIC_BASE_URL` — Replit AI Integrations proxy URL (auto-set)
- `AI_INTEGRATIONS_ANTHROPIC_API_KEY` — Replit AI Integrations key (auto-set)
- `PORT` — Service port (auto-set per artifact)
- `BASE_PATH` — URL base path for Vite (auto-set)

## Development Commands

- `pnpm --filter @workspace/charades run dev` — Frontend dev server
- `pnpm --filter @workspace/api-server run dev` — API server
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate API client
- `pnpm run typecheck` — Full TypeScript check

## Security

- Claude API key never exposed to client — all calls go through backend proxy
- Custom topic input sanitized (strips `<>"'\`` and special chars, max 60 chars)
- System prompt enforces family-friendly content
- Rate limiting: max concurrency controlled by serverless function
