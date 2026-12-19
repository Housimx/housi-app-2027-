---
name: hazya-broker-flow
description: Use when implementing or reviewing HAZYA's property, client, AI analysis, matching, or follow-up workflows. Do not use for unrelated marketing landing pages or purely cosmetic requests.
---

# HAZYA Broker flow: real action before more modules

## Core product definition
HAZYA is an AI-first Broker OS for independent brokers and HOUSI members. The unit of value is a verified, reversible action: property -> intelligence -> customer -> next step, not a generic CRM field or an unverified chatbot answer.

## Procedure
1. Before touching code, read \`AGENTS.md\`, \`docs/CODEX_HANDOFF.md\` and existing app/repository files. Map user journey and current feature state (real, simulated, broken, missing).
2. Pick one **vertical slice** with a real persisted outcome. Existing modules and database tables are the system of record. Do not duplicate property/client entities.
3. Define authoritative data, owner, access policy, provenance, input validation, loading and errors. Use authenticated Supabase queries and RLS, no secrets in frontend.
4. Property Smart Intake: accept text and explicitly extracted attributes; show confidence/missing fields. Confirm user edits before saving; never silently save a demo scenario.
5. Property Intelligence: distinguish asking price from closing price; user-provided comparable vs provider-verified; mechanical computations vs AI suggestions. Report "N/D" for insufficient evidence.
6. Client 360: capture contacts once, allow relevant property matching with clear source and criteria; no simulated lead events shown as true.
7. Follow-up: persist a task, create a previewable/editable draft and require user confirmation before any outbound transmission. Explain why the action is recommended, using available facts.
8. If adding LLM or EasyBroker, implement on Edge Function with auth, origin restrictions, user/organization authorization, consent, request limits, server-side secrets and failure states.
9. Add domain-focused regression tests and test with actual synthetic identities in staging. Verify saved data after page reload.

## Acceptance
A broker with an authorized test account can register and reopen a real property, complete its dossier, attach own-source evidence, register a client, generate a draft follow-up and persist a task. A second broker sees none of those records. Anonymous users cannot access them. Every AI suggestion is visibly distinguishable from verified facts. If an external provider cannot be tested, label it blocked rather than done.
