# PATCHBAY (`patchboy-vibe-code`)

**Patch a prompt. Jam a live app.**

PATCHBAY is a vibe-coding AI web-app studio built with Next.js 15, React 19, TypeScript, tRPC, Prisma, Clerk, Inngest, and E2B sandboxes. Describe any web application in plain English and PATCHBAY generates real code, boots an isolated live sandbox preview, and preserves your files across every follow-up revision.

- **Live Interactive UI Preview (GitHub Pages):** https://rickylambert87.github.io/patchboy-vibe-code/
- **Repository:** https://github.com/RickyLambert87/patchboy-vibe-code

> **Static Preview vs. Full Live App:** GitHub Pages serves the static interactive UI preview from `docs/index.html` so you can browse `01 Deck`, `02 Studio`, starter pads, mobile tabs, and `03 Credits` on any phone or computer with no setup. Running the full AI builder (authentication, PostgreSQL database, OpenAI agent, and live E2B sandboxes) requires deploying the Next.js app to a full-stack host such as **Vercel** with your environment variables configured.

---

## Key Capabilities

- **Synth-Deck Prompt Launcher (`01 Deck`):** Recessed OLED prompt console, illuminated React 19 starter pads (`PAD 01`–`PAD 06`), and a searchable **Saved Patches** rack with inline **Rename**, safe two-step **Delete**, and live sandbox status LEDs (`Live`, `Sleeping`, `Patching`, `Refunded`).
- **Iterative Code Persistence:** Follow-up prompts reconnect to active sandboxes or re-hydrate saved PostgreSQL files into a fresh sandbox so previous work is never wiped.
- **Automatic Credit Refunds:** Monthly credit tracking (`rate-limiter-flexible` + Prisma) with automatic refunds if an upstream build or sandbox run fails.
- **Live Studio Console (`02 Studio`):** Split-pane Chat + Signal Chain progress monitor alongside a Recessed Monitor Bay (`1440` / `768` / `390` viewport toggles), one-click **Wake Sandbox** for sleeping 30-minute previews, syntax-highlighted **Code Explorer**, zero-dependency `.zip` source download, and mobile `Chat / Preview / Code` transport tabs.
- **Hardened Security Baseline:** Patched Next.js `15.5.31` / React `19.2.9` / Inngest `3.54.2`, strict HTTP security headers & E2B `frame-src` CSP, sandbox path confinement, command guardrails, per-project concurrency limits, and TanStack Query cache clearing on sign-out.

---

## Tech Stack

- **Framework:** Next.js `15.5.31` (App Router), React `19.2.9`, TypeScript, Tailwind CSS v4
- **API & State:** tRPC v11 + TanStack Query + Zod v4
- **Database:** PostgreSQL + Prisma ORM (`6.19.3`) with versioned migrations
- **AI & Background Jobs:** OpenAI (`gpt-4.1` coding agent + `gpt-4.1-mini` summaries) via `@inngest/agent-kit` + Inngest (`3.54.2`)
- **Live Sandboxes:** E2B Code Interpreter (isolated Firecracker microVMs, Node `22-slim`)
- **Auth & Billing:** Clerk (`@clerk/nextjs`)

---

## Project Structure

- `src/app/` — Next.js App Router pages, layouts, security error page, and API routes (`/api/trpc`, `/api/inngest`)
- `src/modules/home/` — `01 Deck` prompt console, starter pads, navbar, and Saved Patches rack
- `src/modules/projects/` — `02 Studio` split-pane workbench, live monitor bay, Signal Chain log, and tRPC procedures (`create`, `rename`, `delete`, `wakeSandbox`)
- `src/modules/messages/` & `src/modules/usage/` — conversation procedures and credit tracking
- `src/inngest/` — hardened AI coding agent, file hydration, path/command guardrails, and `onFailure` credit refunds
- `src/lib/` — Prisma client, credit tracker, URL validator, and zero-dependency PKZIP builder (`zip.ts`)
- `prisma/` — PostgreSQL schema and migrations
- `sandbox-templates/nextjs/` — Node `22-slim` E2B sandbox Dockerfile and startup script
- `docs/` — static interactive UI preview hosted on GitHub Pages

---

## Building the E2B Sandbox Template (Required for Live Builds)

Docker must be installed and running locally before building your E2B template.

Install the E2B CLI and sign in:

```bash
npm i -g @e2b/cli
```

```bash
e2b auth login
```

Move into the template directory and build your template (replace `your-template-name` with your chosen name):

```bash
cd sandbox-templates/nextjs
```

```bash
e2b template build --name your-template-name --cmd "/compile_page.sh"
```

Add `E2B_TEMPLATE_NAME="your-template-name"` to your `.env` file.

---

## Local Development

Install dependencies:

```bash
npm install
```

Create your local environment file from the template, then fill in your PostgreSQL, OpenAI, E2B, Clerk, and Inngest keys:

```bash
cp env.example .env
```

Apply the initial Prisma database migration:

```bash
npx prisma migrate dev
```

Start the Next.js development server:

```bash
npm run dev
```

In a second terminal, start the local Inngest dev server:

```bash
npx inngest-cli@latest dev
```

---

## Verification Commands

Type-check TypeScript:

```bash
npm run typecheck
```

Run ESLint:

```bash
npm run lint
```

Run a production build:

```bash
npm run build
```

---

## Deploying the Full Live App

1. Import `RickyLambert87/patchboy-vibe-code` into **Vercel**.
2. Add all environment variables listed in `env.example` (including `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY` for production webhook authentication).
3. Run `npx prisma migrate deploy` against your hosted PostgreSQL database and register your production `/api/inngest` endpoint in Inngest Cloud.
