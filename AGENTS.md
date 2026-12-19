# Codex: HAZYA Broker OS

## Mission and ownership
- Build HAZYA as an **AI-first Broker Operating System**, not a generic CRM with an AI badge. One request should turn verified property/client data into a reviewable action.
- HOUSI Club is the collaborative human layer (members, directory, Academy, opportunities, benefits). Independent agents and brokers from other firms may join; do not impose exclusivity.
- Product language: Mexican Spanish, clear, professional, mobile-first; call simulated features **DEMO** until actually integrated and tested.

## Existing code and boundaries
- Reuse existing **React 19 + TypeScript + Vite + Supabase** app. Do not replace it wholesale with a template or invent duplicate CRM/CRUD.
- Look first in \`src/App.tsx\`, \`src/components/\`, \`src/lib/\`, \`supabase/\`, \`tests/\`, and \`docs/CODEX_HANDOFF.md\`. See the feature workflows in \`.agents/skills/\`.
- The existing Supabase **HAZYA** project is separate from **HOUSI Creative Brain**; NEVER run HAZYA migrations against HOUSI Creative Brain.
- Preserve the **Founder 50 landing**: existing Netlify \`hazya-broker-os\` and \`main\` must never be replaced, merged into, or deployed to without explicit owner approval. Work on feature branches and private staging previews only.

## Mandatory engineering practice
1. Inspect the relevant current code and record what is **functional**, **DEMO**, **missing**, and **blocked**. Do not mistake navigation for implementation.
2. Implement a small vertical slice at a time: login -> registered property -> saved Property 360 -> client -> saved follow-up -> human-reviewed communication. Prefer real DB writes to UI mockups.
3. Preserve or add **RLS per authenticated user**. Test read/write isolation with two separate synthetic accounts and anonymous denial before enabling external users. Never use user-editable metadata for authorization.
4. No fabricated sales/comparables, verification claims, mortgage rates, ROI or market prices. Preserve source, timestamp, asking-vs-closed status and uncertainty. AI output requires a human approval step.
5. Keep OpenAI/EasyBroker keys server-side. Use an authenticated Edge Function, secret storage, explicit user consent, allowlists, daily quotas and cost guards. Never send credentials, private contact details or client data to LLMs without an authorized workflow.
6. Never commit \`.env\`, JWT tokens, real contact data, service-role keys or other secrets. Public repository.
7. Reuse existing styling before adding design dependencies. For new surfaces establish reusable tokens/components, proper empty/loading/error states, accessible controls and mobile responsiveness.

## Verification before marking done
- Run \`npm run build\`, \`npm test\`, and \`deno check supabase/functions/hazya-property-intelligence/index.ts\` when available.
- Browser-check at desktop **1366x860** and mobile **390x844**, including real clicks, client-side validation, and reload persistence. Existing \`tests/ui-smoke.mjs\` can help, but it is not a substitute for an authenticated E2E test.
- Report what was actually verified, test commands/results, preview URL, changed files, limitations, and blockers. **No completion claims from green builds alone**.
- Never deploy to production, alter billing, add paid services, enable open signup, or send external messages without explicit authorization.

## Repo-local skills
- \`$hazya-broker-flow\`: authenticated workflow and domain correctness.
- \`$hazya-release-qa\`: security, real-data isolation, browser quality and release gate.
- For substantial visual redesigns, consider the official frontend design/testing skills from OpenAI plugins; verify upstream versions and licenses rather than copying entire templates.
