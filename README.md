# PATCHBAY

**Patch a prompt. Jam a live app.**

PATCHBAY is an AI-powered Next.js 15 development studio that turns plain-English prompts into live web applications running inside isolated E2B sandboxes, with iterative file persistence, live preview viewport switching, source inspection, one-click sandbox waking, and ZIP export.

## Key Capabilities

- **Tactile Synth Deck Launcher:** Recessed OLED prompt console, illuminated React 19 starter pads (`PAD 01`–`PAD 06`), and a searchable **Saved Patches** rack with inline rename, delete confirmation, and live sandbox status LEDs.
- **Iterative AI Editing:** Follow-up prompts reconnect to active sandboxes or re-hydrate saved PostgreSQL project files so previous work is preserved across revisions.
- **Resilient Credits & Auto-Refunds:** Monthly usage tracking (`rate-limiter-flexible` + Prisma) with automatic credit refunds if an upstream build fails.
- **Live Studio Console:** Split-pane Chat + Recessed Monitor Bay (`1440` / `768` / `390` viewport toggles), one-click **Wake Sandbox** for sleeping 30-minute sessions, syntax-highlighted Code Explorer, and zero-dependency `.zip` source export.
- **Hardened Security Baseline:** Patched Next.js `15.5.31` / React `19.2.9` / Inngest `3.54.2`, strict HTTP security headers + E2B `frame-src` CSP, sandbox path confinement, command guardrails, concurrency limits, and Clerk sign-out cache clearing.

## Tech Stack

- Next.js 15 (`15.5.31`) & React 19 (`19.2.9`)
- TypeScript & Tailwind CSS v4
- tRPC v11 + TanStack Query
- Prisma ORM (`6.19.3`) & PostgreSQL
- OpenAI (`gpt-4.1` coding agent + `gpt-4.1-mini` summaries via `@inngest/agent-kit`)
- E2B Code Interpreter (isolated Firecracker microVMs)
- Clerk Authentication & Billing
- Inngest Background Workflows

## Building the E2B Sandbox Template

Docker must be installed and running locally to build the custom Next.js sandbox image:

```bash
npm i -g @e2b/cli
e2b auth login
cd sandbox-templates/nextjs
e2b template build --name your-template-name --cmd "/compile_page.sh"
```

Set `E2B_TEMPLATE_NAME="your-template-name"` in your `.env` file.

## Local Development

```bash
npm install
cp env.example .env
npx prisma migrate dev
npm run dev
```

In a second terminal, start the local Inngest dev server:

```bash
npx inngest-cli@latest dev
```

## Verification Scripts

```bash
npm run typecheck
npm run lint
npm run build
```
