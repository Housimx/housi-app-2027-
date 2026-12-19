---
name: hazya-release-qa
description: Use before claiming a HAZYA feature works, releasing a preview, updating authentication or Supabase, reviewing a pull request, or promoting changes. Skip for brainstorming-only tasks.
---

# HAZYA Release QA — verify, don't assume

## Scope / safety
This repository is public. The production Founder 50 presale site is out of scope; the separate HAZYA Supabase and Netlify staging sites are the only permitted environments for authorized testing. Do not generate an external deploy or spend provider credits without approval.

## Gate 1: source integrity
- Identify branch, commit, intended environment, changed files and relevant existing tests.
- Review any new dependency against official maintained source, release compatibility, license and runtime footprint. Avoid wholesale template replacement.
- Check the exact changed feature is not still marked DEMO/COMING SOON when advertised as operational.

## Gate 2: code and correctness
- Run \`npm run build\` and \`npm test\`. Check Edge Function with \`deno check supabase/functions/hazya-property-intelligence/index.ts\` when Deno is available.
- Verify empty, loading, error, success, retry and reload states. Test invalid input.
- Confirm business calculations from labeled sources and unit-tested formulas; no invented comparables or ungrounded valuations.
- Keep server-side OpenAI/EasyBroker keys private. Record provider limits; no unattended real API calls.

## Gate 3: data security
- Inspect grants, policies and indexes for all modified tables. RLS enabled on every exposed table.
- Prove anonymous denial and cross-user read, update and insert denial with TWO synthetic accounts. A simulated SQL session or screenshot is not equivalent to an end-to-end Auth check.
- No contact leakage in shared URLs, browser logs, mock fixtures or screenshots; never put service-role credentials into a browser.
- Verify file storage isolation if document/photo upload is enabled.
- Confirm disable/public signup policy before opening beta; don't create real accounts without owner's permission.

## Gate 4: visual and user journey
- Test desktop 1366x860 and mobile 390x844 using browser automation or Playwright.
- Click primary CTAs through login -> property -> intelligence -> save -> reopen -> client -> task -> editable unsent draft. Check all navigation, drawers, forms and focus states.
- Visual compare with approved design: typography, contrast, spacing, touch targets, clipping, responsiveness. Investigate console/network errors.
- If authenticated testing cannot be performed, report it explicitly as a block.

## Gate 5: handoff
- Deliver a short QA matrix: passed, failed, not tested (with evidence). Attach exact staging URL, branch/commit and CI run, plus rollback note.
- Do not merge or publish to production before owner approval.
- Fix material regressions and retest; green CI alone is not an acceptance test.
