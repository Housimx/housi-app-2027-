# HAZYA Broker OS — Codex build handoff
Updated: 2026-12-19. **Scope: product implementation on feature branches, not public release.**

## 1. Product north star
Build an **AI-first system for brokers**: turn property information, clients, messages, documents and real-estate transactions into evidence-based actions. "No es otro CRM"; AI helps execute, HOUSI provides the human network. The HOUSI Club is a first-class pillar (independent advisers, collaboration, Academy, supplier directory and marketplace); joining does not require brokerage exclusivity.

### North-star measurable workflow (v0 beta)
1. Sign in with a valid, allowlisted test identity.
2. Register a property and confirm extraction/structured data before save.
3. Open Property 360, attach evidence-labeled comparable listings, save details and reload. Clearly state when valuation is only mechanical / simulated.
4. Register a client and organize Client 360.
5. Select a client and property, see a fact-based Next Best Action and create a persistent follow-up with an editable **unsent** WhatsApp message.
6. Reload; the user's data is still present. Another user cannot view/edit it. Empty/errors have user-friendly states.

**Definition of Done:** 2 independent synthetic-user E2E paths, zero cross-account data leakage, mobile 390x844 and desktop 1366x860 screenshots, green test/build/Edge checks, verified private staging URL, clear REAL-vs-DEMO labels, documented rollback. If a gate is untested, do not mark done.

## 2. Current verified starting point and constraints
- Source: \`Housimx/housi-app-2027-\`, initial implementation branch \`feature/hazya-command-foundation-2026-12-07\`, existing draft PR #1 against main.
- Base stack: React 19 / TypeScript 5 / Vite 6 / Supabase JS. Existing tests via Node test runner, TypeScript build, Deno check, browser smoke with Playwright.
- Existing modules include HAZYA Command, properties, Smart Intake, Property Intelligence, Client 360, Club HOUSI and registered follow-up tasks, but **do not assume that every UI section is live**.
- Dedicated HAZYA Supabase is initialized with Auth and RLS. Existing Edge Function \`hazya-property-intelligence\` is protected by JWT; do not claim external AI is live before credentials, origin allowlist and test access are configured.
- Separate Netlify staging \`hazya-broker-os-staging-2027\` has a protected deploy but is **not guaranteed to contain subsequent repo updates**. Existing Netlify \`hazya-broker-os\` is the presale landing and must not be changed.
- Historical unit/build checks were passing on the feature branch; they are not substitutes for a real two-user E2E.
- Public repo: do not commit credentials, real contacts, identity documents, unpublished financials or private business materials.
- Existing README may include stale "no backend" language. When touching status docs, update with **verified** changes only; preserve source history.

## 3. Implementation order

### Sprint 0 — Verify and stabilize (P0)
- Clone the correct branch. Inventory all 13 top-level navigation areas and internal Club tabs; mark exactly what is real, simulated or broken.
- Run npm install (existing lockfile if present), npm run build, npm test, and Deno check. Fix failures before adding new libraries.
- Confirm \`followup_tasks\` migration and policies are applied to dedicated HAZYA only; never reuse Creative Brain.
- Validate two-account login and end-to-end persistence; coordinate safe creation of synthetic test accounts and disable unapproved public signup. No real customer data.
- Address broken routes, desktop/mobile interactions and error/empty/loading states. Add realistic, isolated test fixtures.

### Sprint 1 — Premium usability and UX (P1)
- Establish tokens for HAZYA (navy, turquoise/cyan, clean hierarchy) and separate HOUSI Club accents. No generic dashboard wallpaper or repetitive template cards.
- Refine first-run onboarding, quick property capture, property/client pages, smart action drawer, search, forms, responsive nav and touch surfaces.
- Audit accessibility (keyboard, labels, ARIA, contrast), loading skeletons, page speed and mobile viewport clipping.
- Use screenshots as artifacts to compare against approved Figma/source visuals; if no approved design exists, propose concepts for review before replacing current UI.

### Sprint 2 — AI that does useful work (P1, but after trusted workflows)
- Connect authenticated Edge Function with cost caps/allowlists, reviewable structured output, explicit consent and source citations.
- Property -> copy/ficha/owner report; Client -> matching/next step; Document -> assisted review with caveats, only if permissions and input validation exist.
- Never fabricate valuations, comparables or sold prices; seller asking prices are not transaction prices. Clearly distinguish rules vs AI vs external provider data.
- External EasyBroker inventory is NOT by itself a market CMA. Organization permissions and sources must be checked before release.

### Sprint 3 — HOUSI network product (P2)
- Member directory, contact requests, broker matching, moderation/reputation, Academy links, opportunity sharing and supplier marketplace.
- Design identity/roles before allowing cross-member access. Never weaken personal RLS just to demo community features.
- Add tier entitlements, signup and payment only after presale/Founder 50 migration and billing behavior are explicitly approved.

## 4. External repositories and skill sources to evaluate (not blindly copy)
Prioritize maintained upstreams, inspect licenses and compatible current versions, and integrate only the pieces needed. This list is **not an instruction to migrate the whole codebase**.

| Source | Role | Decision gate |
| --- | --- | --- |
| https://github.com/openai/plugins/tree/main/plugins/build-web-apps | Official frontend-app-builder and frontend-testing-debugging skills | Use for design consistency and real browser inspection; install in Codex if available. |
| https://github.com/openai/skills | Official skill-creator and installer | Reference skill structure; repository-local HAZYA skills live in \`.agents/skills\`. |
| https://github.com/shadcn-ui/ui | Accessible component patterns / design system | Adopt incrementally only if it improves current components; assess Tailwind/Radix dependency cost. |
| https://github.com/TanStack/query | Async cache, mutation and data synchronization | Consider after existing Supabase fetches need cache/invalidation; don't introduce without tests. |
| https://github.com/react-hook-form/react-hook-form | Form state and reliable field validation | Pair with Zod where complex Smart Intake forms justify it. |
| https://github.com/colinhacks/zod | Shared client/server schema validation | Validate at trust boundaries; never rely on browser validation alone. |
| https://github.com/microsoft/playwright | End-to-end browser/device tests | Expand beyond demo smoke to authenticated two-user workflows. |
| https://github.com/supabase/supabase | Auth, PostgreSQL, RLS and Storage architecture | Use official docs, migrations, logs, staged rollouts and security reviews. |

## 5. Working method with Codex
1. Open https://chatgpt.com/codex/ and sign in. Create/publish a Cloud environment for \`Housimx/housi-app-2027-\`, connect GitHub and select branch \`codex/hazya-engineering-foundation-2026-12-19\`. Confirm the environment can run Node 22, npm, Deno and Playwright.
2. Read root \`AGENTS.md\` and the two repository skills \`$hazya-broker-flow\` and \`$hazya-release-qa\`. Start with Sprint 0, not all sprints at once.
3. Use one focused task/PR per vertical slice with clear acceptance criteria. Run build/tests and inspect real private staging before calling it done.
4. Propose only **staging preview** deploys, protect them from public traffic, and keep presale/production untouched. Request approvals for paid resources, live provider traffic, customer data, email/WhatsApp transmission and production promotion.

## First task to paste into Codex
> Trabaja en la rama codex/hazya-engineering-foundation-2026-12-19 del repo Housimx/housi-app-2027-. Lee AGENTS.md, docs/CODEX_HANDOFF.md y las skills locales hazya-broker-flow y hazya-release-qa. Ejecuta Sprint 0: audita el flujo REAL login -> propiedad -> Property 360 -> cliente -> tarea de seguimiento -> borrador no enviado, repara los bloqueos de código, agrega pruebas autenticadas de aislamiento con dos cuentas sintéticas y valida escritorio/móvil. No reemplaces el código existente, no toques main ni la preventa, no publiques producción, no actives proveedores de pago. Entrega PR con evidencia de QA y enumera todo lo que siga DEMO.

## Explicit review gates
- Development PR review: owner.
- Public/paid provider integration: owner authorization.
- Staging: ensure protected and verified.
- Founder 50 marketing/presale: unrelated to this development branch; change only with separate authorization.
