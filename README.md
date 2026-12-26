# PATCHBAY (`patchboy-vibe-code`)

**Patch a prompt. Jam a live app.**

---

## Interface Preview

![PATCHBAY 01 Deck — Synth Prompt Console & Illuminated Starter Pads](docs/assets/patchbay-deck.png)

![PATCHBAY 02 Studio — Patch Console, Live Signal Chain & Recessed Monitor Bay](docs/assets/patchbay-studio.png)

### 🚀 [Open Live Interactive Preview →](https://rickylambert87.github.io/patchboy-vibe-code/)

**Direct link (ready to link from your portfolio):** https://rickylambert87.github.io/patchboy-vibe-code/

---

## At a Glance

- **What this is:** A vibe-coding AI web-app studio built with Next.js 15, React 19, TypeScript, tRPC, Prisma (PostgreSQL), Clerk, Inngest, and E2B sandboxes. You describe a web app in plain English, and an AI coding agent builds and iteratively edits a live Next.js application in an isolated sandbox.
- **Why it was rebuilt:** Audited and refactored from a tutorial scaffold to patch critical framework vulnerabilities (including React2Shell), fix iterative follow-up editing (which previously wiped prior files), add automatic credit refunds on failed builds, remove dead bloat, and give it a bespoke **PATCHBAY** synth-deck identity.
- **What you can do right now:** Open the **[Live UI Preview](https://rickylambert87.github.io/patchboy-vibe-code/)** on any phone, tablet, or computer to test the `01 Deck`, `02 Studio`, starter pads, mobile tabs, and `03 Credits` screens with zero setup.
- **Where to go next:** Deploy the full Next.js app to **Vercel** (or run locally below) with your API keys when you want live sign-in, database persistence, and real AI sandbox generation.

> [!NOTE]
> **Static Preview vs. Full Live App:** GitHub Pages can only host static files (`docs/index.html`), so the live link above showcases the full interactive interface without a backend. Running real AI code generation, login, and PostgreSQL storage requires a full-stack Next.js host (such as Vercel) and valid `.env` credentials.

---

## Key Features

- **Synth-Deck Launcher (`01 Deck`):** Recessed OLED prompt console, illuminated React 19 starter pads (`PAD 01`–`PAD 06`), and a searchable **Saved Patches** rack with inline **Rename**, two-step **Delete** confirmation, and real status LEDs (`Live`, `Sleeping`, `Patching`, `Refunded`).
- **Iterative File Persistence:** Follow-up prompts reconnect to active sandboxes or re-hydrate saved PostgreSQL files into a fresh sandbox so earlier work is preserved instead of overwritten.
- **Automatic Credit Refunds:** Monthly credit limits (`rate-limiter-flexible` + Prisma) automatically refund a credit if an upstream AI or sandbox run fails.
- **Live Studio Console (`02 Studio`):** Split-pane Chat and Signal Chain progress log beside a Recessed Monitor Bay (`1440` / `768` / `390` viewport switches), one-click **Wake Sandbox** for sleeping 30-minute sessions, syntax-highlighted **Code Explorer**, zero-dependency `.zip` source download, and mobile `Chat / Preview / Code` tabs.
- **Security Hardening:** Patched Next.js `15.5.31`, React `19.2.9`, and Inngest `3.54.2`; strict HTTP security headers and E2B `frame-src` CSP; sandbox file-path confinement; blocked dangerous shell commands; per-project concurrency caps; and automatic query-cache clearing on sign-out.

---

## Tech Stack

- **Frontend & Framework:** Next.js `15.5.31` (App Router), React `19.2.9`, TypeScript, Tailwind CSS v4
- **API & Validation:** tRPC v11, TanStack Query, Zod v4
- **Database:** PostgreSQL + Prisma ORM (`6.19.3`) with versioned migrations
- **AI & Workflows:** OpenAI (`gpt-4.1` coding agent + `gpt-4.1-mini` summaries) via `@inngest/agent-kit` and Inngest (`3.54.2`)
- **Sandboxes:** E2B Code Interpreter (isolated Firecracker microVMs on Node `22-slim`)
- **Authentication & Billing:** Clerk (`@clerk/nextjs`)

---

## Project Structure

- `src/app/` — Next.js pages, layouts, error boundary, and API routes (`/api/trpc`, `/api/inngest`)
- `src/modules/home/` — `01 Deck` prompt console, starter pads, hardware navbar, and Saved Patches rack
- `src/modules/projects/` — `02 Studio` split-pane console, monitor bay, Signal Chain loader, and tRPC procedures (`create`, `rename`, `delete`, `wakeSandbox`)
- `src/modules/messages/` & `src/modules/usage/` — conversation API and credit status router
- `src/inngest/` — hardened AI coding agent, file hydration, path/command guards, and `onFailure` credit refunds
- `src/lib/` — Prisma client, credit tracker, E2B URL validator, and zero-dependency PKZIP builder (`zip.ts`)
- `prisma/` — PostgreSQL schema and initial migration (`prisma/migrations/`)
- `sandbox-templates/nextjs/` — Node `22-slim` E2B sandbox Dockerfile and startup script
- `docs/` — static interactive UI preview (`docs/index.html`) and screenshots served on GitHub Pages

---

## How to Run Locally (Reproduce)

### 1. Build the E2B Sandbox Template (Required for live AI builds)

Docker must be installed and running on your machine first.

```bash
npm i -g @e2b/cli
```
Installs the official E2B command-line tool globally.

```bash
e2b auth login
```
Signs your terminal in to your E2B account.

```bash
cd sandbox-templates/nextjs
```
Moves into the sandbox Dockerfile directory.

```bash
e2b template build --name your-template-name --cmd "/compile_page.sh"
```
Builds and uploads your custom Next.js 15 / Node 22 sandbox template (replace `your-template-name` with your chosen template name, then save that same name in `.env` as `E2B_TEMPLATE_NAME`).

### 2. Configure & Start the App

```bash
npm install
```
Installs dependencies and automatically generates the Prisma client.

```bash
cp env.example .env
```
Creates your local environment file — open `.env` and add your PostgreSQL, OpenAI, E2B, Clerk, and Inngest keys. Never commit `.env` to Git.

```bash
npx prisma migrate dev
```
Applies the versioned Prisma schema migration to your PostgreSQL database.

```bash
npm run dev
```
Starts the Next.js development server at `http://localhost:3000`.

```bash
npx inngest-cli@latest dev
```
Run this in a second terminal window so local background AI agent runs are processed by Inngest.

### 3. Verification Checks

```bash
npm run typecheck
```
Verifies TypeScript types across the codebase with zero emit.

```bash
npm run lint
```
Runs ESLint rules across `src/`.

```bash
npm run build
```
Compiles an optimised production Next.js build.

---

## Deploying the Full Live App (Vercel)

1. Import `RickyLambert87/patchboy-vibe-code` into **Vercel**.
2. Add every variable listed in `env.example` inside Vercel's Environment Variables panel (including `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY` for production webhook security).
3. Run `npx prisma migrate deploy` against your hosted PostgreSQL database and sync your production `/api/inngest` endpoint in Inngest Cloud.

---

## Verification Status & Known Risks

| Check | Status | Details |
| --- | --- | --- |
| TypeScript (`npm run typecheck`) | **Verified** | Passed with 0 errors |
| ESLint (`npm run lint`) | **Verified** | Passed with 0 warnings and 0 errors |
| Production build (`npm run build`) | **Verified** | Compiled cleanly (`7/7` routes) |
| ZIP exporter (`src/lib/zip.ts`) | **Verified** | Validated with `unzip -t` (0 errors, 0 external packages) |
| GitHub Pages preview (`docs/index.html`) | **Verified** | Live over HTTPS (`HTTP 200`), tested at `1280×800` and `390×844` with 0 console errors |
| Live end-to-end AI + DB runtime | **Pending** | Requires live `.env` credentials (PostgreSQL, Clerk, OpenAI, E2B, Inngest) and a built E2B template |

### Risks & Limitations to Note
- **Upstream major-version advisories:** Production `npm audit` has **0 Critical** vulnerabilities; remaining upstream advisories sit inside `next@15.5.31`'s internal `postcss`, `prisma@6.19.3`, and `inngest@3.54.2`'s nested `zod` v3 and require major-version upgrades (`Next 16` / `Prisma 8` / `Inngest 4`) when ready.
- **Sandbox session lifetime:** E2B preview sandboxes sleep after 30 minutes; use the built-in **Wake Sandbox** button to re-hydrate saved files into a fresh live preview without spending a build credit.
- **Secret hygiene:** Never commit `.env*` files or `.inngest/` local dev databases (both are ignored via `.gitignore`).
