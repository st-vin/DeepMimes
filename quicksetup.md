# AI Charades Card Game — Local Setup Guide

This guide walks you through running the AI Charades Card Game on your own laptop from scratch. No prior experience with this codebase is assumed.

---

## What You Are Running

This is a **monorepo** (a single repository containing multiple apps) with two services that must both be running at the same time:

| Service | What it does | Runs on |
|---------|-------------|---------|
| **API Server** | Backend that calls the AI to generate charades cards | `http://localhost:3001` |
| **Frontend** | The actual game UI you see in the browser | `http://localhost:5173` |

The frontend calls the backend, and the backend calls an AI provider (Anthropic Claude or Google Gemini) to generate cards.

---

## Prerequisites

You need to install these tools before anything else. Skip any you already have.

### 1. Node.js (version 20 or higher)

Download and install from: https://nodejs.org

Verify it works:
```bash
node --version
# Should print v20.x.x or higher
```

### 2. pnpm (package manager)

This project uses `pnpm` instead of `npm`. Install it after Node.js:
```bash
npm install -g pnpm
```

Verify:
```bash
pnpm --version
# Should print 9.x.x or higher
```

### 3. Git

Used to clone the repository. Most systems have it already.

Download from: https://git-scm.com if needed.

Verify:
```bash
git --version
```

---

## Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd <repo-folder-name>
```

Replace `<your-repo-url>` with the actual GitHub/GitLab URL of this project.

---

## Step 2: Install All Dependencies

From the **root of the project** (the folder you just cloned into), run:

```bash
pnpm install
```

This installs dependencies for all packages in the monorepo at once. It may take a minute or two the first time.

---

## Step 3: Get an AI API Key (Anthropic or Gemini)

The app uses an AI model to generate charades cards. Pick one provider below (you can switch later via an env var).

### Option A: Anthropic (Claude)

1. Go to https://console.anthropic.com
2. Sign up or log in
3. Navigate to **API Keys** → **Create Key**
4. Copy the key — it will look like `sk-ant-api03-...`

Keep this key handy for the next step.

### Option B: Google Gemini (Developer API via AI Studio)

1. Go to https://aistudio.google.com/app/apikey
2. Create an API key
3. Copy the key

---

## Step 4: Create Environment Files

You need to create two `.env` files — one for the backend, one for the frontend. These files tell each service its configuration. They are **not** committed to git for security reasons, so you must create them yourself.

### Backend `.env` file

Create a file at: `artifacts/api-server/.env`

```bash
# On Mac/Linux:
touch artifacts/api-server/.env
```

Then open that file in any text editor and paste:

```env
# Port the API server listens on
PORT=3001

# Which AI provider to use for card generation
# - anthropic (default)
# - gemini
AI_PROVIDER=anthropic

# Optional override for the model name used by the selected provider
# Examples:
# - Anthropic: claude-haiku-4-5
# - Gemini (free-tier text models): gemini-2.5-flash, gemini-2.5-flash-lite, gemini-2.5-pro, gemini-3-flash-preview, gemini-3.1-flash-lite-preview
# AI_MODEL=gemini-2.5-flash

# Optional override for max output tokens (default 512)
# AI_MAX_OUTPUT_TOKENS=512

# Your Anthropic API key (from Step 3)
AI_INTEGRATIONS_ANTHROPIC_API_KEY=sk-ant-api03-YOUR_KEY_HERE

# Leave this as-is — it points to Anthropic's real API
AI_INTEGRATIONS_ANTHROPIC_BASE_URL=https://api.anthropic.com

# Gemini Developer API key (Google AI Studio)
# Either GEMINI_API_KEY or GOOGLE_API_KEY works (GOOGLE_API_KEY takes precedence if both are set).
# GEMINI_API_KEY=YOUR_KEY_HERE

# Not used in local dev but required by the codebase to start
# You can use a local PostgreSQL URL or a free cloud DB URL
# If you don't have a DB, use: postgresql://localhost:5432/charades
DATABASE_URL=postgresql://localhost:5432/charades
```

> **Important:** Replace `sk-ant-api03-YOUR_KEY_HERE` with your actual API key from Step 3.
>
> **If you're using Gemini:** set `AI_PROVIDER=gemini` and set `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) instead of the Anthropic key.

> **Note on DATABASE_URL:** This app does not use the database for the charades game itself — it's only needed for the server to start without crashing. If you don't have PostgreSQL installed locally, you can:
> - Install PostgreSQL: https://www.postgresql.org/download
> - Or get a free cloud database at https://neon.tech and paste that connection string instead

### Frontend `.env` file

Create a file at: `artifacts/charades/.env`

```bash
# On Mac/Linux:
touch artifacts/charades/.env
```

Open it and paste:

```env
# Port the frontend dev server listens on
PORT=5173

# The URL prefix — must be / for local dev
BASE_PATH=/
```

---

## Step 5: Start the Backend (API Server)

Open a **terminal window** and run:

```bash
pnpm --filter @workspace/api-server run dev
```

Wait until you see:
```
Server listening  port: 3001
```

**Leave this terminal running.** The backend needs to stay up.

---

## Step 6: Start the Frontend

Open a **second terminal window** (keep the first one running) and run:

```bash
pnpm --filter @workspace/charades run dev
```

Wait until you see something like:
```
VITE v7.x.x  ready in 300ms
➜  Local:   http://localhost:5173/
```

---

## Step 7: Open the App

Open your browser and go to:

```
http://localhost:5173
```

You should see the **Charades AI** home screen with a **START GAME** button.

---

## How to Play (Quick Overview)

1. Tap **Start Game**
2. Choose how many teams (2–6) and optionally name them
3. Pick a topic (Animals, Movies, Custom, etc.) and difficulty
4. Set the round timer and number of rounds
5. Tap **Generate Cards** — the AI creates 8 fresh cards
6. The acting player holds the phone and acts out each word
7. Tap **Got It** to score a point, or **Skip** to move on
8. When the timer runs out, scores are shown — repeat for each round
9. The team with the most points at the end wins

---

## Verifying the API Works

You can test that the backend is working correctly by running this command:

```bash
curl -X POST http://localhost:3001/api/charades/generate-deck \
  -H "Content-Type: application/json" \
  -d '{"topic":"Animals","difficulty":"Easy"}'
```

You should get back a JSON response like:
```json
{
  "cards": ["Dog", "Cat", "Penguin", "Elephant", "Snake", "Kangaroo", "Bear", "Monkey"],
  "topic": "Animals",
  "difficulty": "Easy"
}
```

If you see an error, check that:
- The API server terminal shows "Server listening"
- If using Anthropic: your `AI_INTEGRATIONS_ANTHROPIC_API_KEY` in `artifacts/api-server/.env` is correct
- If using Gemini: `AI_PROVIDER=gemini` and your `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) is correct

---

## Troubleshooting

### "PORT environment variable is required" error
You forgot to create the `.env` file for that service. Go back to Step 4.

### "AI_INTEGRATIONS_ANTHROPIC_BASE_URL must be set" error
Your `.env` file is missing or has a typo. Check `artifacts/api-server/.env` has both `AI_INTEGRATIONS_ANTHROPIC_BASE_URL` and `AI_INTEGRATIONS_ANTHROPIC_API_KEY`.

### "DATABASE_URL must be set" error
Add a `DATABASE_URL` line to `artifacts/api-server/.env`. If you don't have PostgreSQL locally, sign up for a free database at https://neon.tech.

### "Couldn't Generate Cards" shown in the app
The frontend reached the backend but the backend couldn't reach the AI provider. Check:
- Your API key is valid (not expired or revoked)
- You have internet access
- The key in `.env` has no extra spaces or quotes around it

### Frontend shows a blank page or crashes
Check the second terminal for error messages. Common causes:
- `PORT` or `BASE_PATH` missing from `artifacts/charades/.env`
- A TypeScript error — run `pnpm run typecheck` from the project root to see it

### pnpm command not found
You need to install pnpm: `npm install -g pnpm`

### Changes to `.env` not taking effect
Stop the server (Ctrl+C) and start it again. Environment files are only read on startup.

---

## Project Structure (for reference)

```
project-root/
├── artifacts/
│   ├── api-server/          # Express backend — handles AI card generation
│   │   └── src/routes/
│   │       └── charades/
│   │           └── generate-deck.ts   # The main AI endpoint
│   └── charades/            # React frontend — the game UI
│       └── src/
│           ├── context/GameContext.tsx  # All game state
│           ├── hooks/useTimer.ts        # Countdown timer logic
│           ├── hooks/useDeckGenerator.ts # API + offline cache
│           └── pages/                   # One file per screen
├── lib/
│   ├── api-spec/openapi.yaml           # API contract definition
│   ├── api-client-react/               # Auto-generated API hooks
│   ├── api-zod/                        # Auto-generated validators
│   ├── integrations-anthropic-ai/      # Anthropic SDK wrapper
│   ├── integrations-gemini-ai/         # Gemini SDK wrapper
│   └── ai-config/                      # Central AI provider/model config
├── pnpm-workspace.yaml                 # Monorepo config
└── package.json                        # Root scripts
```

---

## Stopping the App

In each terminal window, press **Ctrl+C** to stop the service.

---

## Making Changes

After editing any backend file (in `artifacts/api-server/`), stop the backend (Ctrl+C) and restart it with `pnpm --filter @workspace/api-server run dev`.

Frontend changes (in `artifacts/charades/`) hot-reload automatically — just save the file and the browser updates instantly.

---

*Built with React + Vite, Express, and Anthropic Claude / Google Gemini.*
