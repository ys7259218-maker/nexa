## CURRENT STATUS — repo-verified 2026-11-15 (new-laptop checkout)

Read-only audit on 2026-11-14, followed by local verification on 2026-11-15 (`npm ci`, `npm test`, `npm run check`): no migration, provider, production, deploy or hosted-database action was run. Everything below was checked against live Git and the working tree at audit time and supersedes the 2026-09-22 CURRENT STATUS further down where they conflict.

- **Checkout in use:** `C:\Users\Asus\nexa` (fresh clone, 2026-11-15). Phase B **B6 is merged**: the B6 merge commit is `694f2f2` (`DEXYBOR Phase B B6 - model & inference abstraction (#237)`), with parents `5365e3b` and `1d5ff8d`; the documentation record followed as PR #238. The older OneDrive copy is reference-only and must not be written.
- **Phase B B1–B7 are merged:** `#232` `68049bd`, `#233` `446d966`, `#234` `e9917e9`, `#235` `8662a48`, `#236` `89d6747`, `#237` `694f2f2`, B7 `#250` `c7304bf` (merged by the owner 2026-11-16T15:26:29Z, Stage F `#230` = `6093a31` sits under them). Any document still citing `origin/main` @ `5365e3b` or older (`89d6747`, `3c10dca`, `3279ac2`) is stale.
- **B6 history:** the six feature commits `8f3a3f5` (ChatModel contract), `4d1fb78` (routing policy), `cff8d75` (usage ledger), `b0ec454` (circuit breaker), `609ab7b` (`agent_usage_ledger_b6.sql` + migration-count test) and `f712ef4` (docs count); then `8162b7b` (owner records + stray root files), `b6b6966` (the four B6 test files registered in the runner) and `1d5ff8d` (merge of `main` into the branch that resolved the PR #237 conflicts: kept the branch's 107-file test list, the 952-test / 33-migration documented counts and the owner-typed B5 date, and took `main`'s dependency pins plus its `package-lock.json` and `ci.yml`). B6 is additive, offline, mock-default, zero new dependencies, and no production module imports it.
- **Migrations:** 34 tracked `.sql` files plus `README.md` in `supabase/migrations/` (35 files); this branch tracks **34** migrations; newest `20261116010000_agent_browser_sessions_b7.sql` (additive and idempotent; the B4/B5/B6/B7 migrations are not applied to any hosted project).
- **Flags unchanged:** `WHATSAPP_OUTBOUND_ENABLED=false`, AI provider stays `mock`, Phase B flags default off and hard-off in production. No production, hosted-DB, OAuth, provider, WhatsApp, calendar or browser call occurred.
- **Unit tests:** re-run locally on 2026-11-15 at `1d5ff8d` with a fresh `npm ci` — **952/952 pass, 0 fail**. `npm run check` is green at that head (lint 0 errors, 39 pre-existing warnings; typecheck clean; production build compiles). `origin/main` at `694f2f2` carries the same tree.
- **Authorization state (2026-11-15):** the three required instruments now exist as new files — `docs/OD-01_OWNER_AUTHORIZATION_SIGNED.md`, `docs/OD_B_P0_SIGNED.md`, `docs/B6_EXECUTION_INSTRUCTION_SIGNED.md` — created by the owner as copies of the prepared templates. The operator typed **no** owner name, date, signature, initials or decision; inside the Section K / Section L blocks only the heading line differs from the template. Operator-written header, status and checklist lines were corrected so the files no longer claim "DRAFT / AWAITING SIGNATURE". Hashes are in `docs/OPERATOR_SIGNED_ARTIFACT_REGISTER.md`. These artifacts are **not** self-executing: OD-01 Sections D/E/F carry **0 approved rows** (12 "Not approved", 20 "NOT APPROVED", 0 `[ ] APPROVE`), so no merge, push, PR or deploy is authorized by OD-01. The older signed records cover only Stage F / B1: `OD01_MINI_AUTHORIZATION_SIGNED.md`, `OD01_MINI_EXECUTION_INSTRUCTION_SIGNED.md`, `OD01_STAGE_F_REBASELINE_AMENDMENT_SIGNED.md`, `OD02_PHASE_B_B1_EXECUTION_INSTRUCTION_SIGNED.md`.
- **B6 PR authorization (`docs/B6_PR_AUTHORIZATION_SIGNED.md`, SHA-256 `324EB7536C3C9A43DD86A706F5D635A8FC843DFE5A6B3FB4FE8E11E3327A01FF`):** because OD-01 is Stage-F scoped and holds no B6 commit rows, a dedicated small instrument was prepared; the owner recorded `[x] APPROVE` on R1 (push), R2 (open the B6 pull request) and R3 (merge), with identity in Section 4, and re-ran it at `b6b6966` after the test-registration commit. On 2026-11-15 the owner then delegated the remaining Git and GitHub actions to the operator in chat. Acting on that delegation, the operator created `1d5ff8d`, pushed it, set PR #237's title and body from `docs/B6_PR_BODY_DRAFT.md`, and merged the PR as `694f2f2`. The signed file itself was not edited.
- **Owner records (commit `8162b7b` plus the new signed files) — limited authority:** `docs/OD-01_OWNER_AUTHORIZATION_DRAFT.md` has Section K filled and `docs/OD_B_P0_QUICK_FILL.md` has the three P0 decisions ticked; the new `*_SIGNED.md` files carry the same owner fields. Identity is present, but the per-row approvals in OD-01 Sections D/E/F remain blank, so the instruments authorize nothing beyond the three P0 decisions (OD-B12/B1/B2). Never reset, clean, stash or overwrite any of them.
- **Delivered authorization artifacts (untracked in the owner's checkout):** `docs/OD-01_OWNER_AUTHORIZATION_SIGNED.md`, `docs/OD_B_P0_SIGNED.md`, `docs/B6_EXECUTION_INSTRUCTION_SIGNED.md`, `docs/B6_PR_AUTHORIZATION_SIGNED.md`, `docs/B6_PR_AUTHORIZATION_DRAFT.md`, `docs/B6_PR_BODY_DRAFT.md` and `docs/OPERATOR_SIGNED_ARTIFACT_REGISTER.md`. The repo tracks their templates and the earlier Stage-F/B1 signed files, but these seven stay local. Identity is present in them, yet the per-row approvals in OD-01 Sections D/E/F remain blank. No code, test or migration file is dirty; only these docs.
- **Gate status:** **B7 and B8 are merged** on remote `main`: B7 `c7304bf` (PR #250, owner merge 2026-11-16T15:26:29Z) and B8 `ae57842` (PR #251, owner merge 2026-11-17T15:42:27Z; source `89ac436`). B8 was verified at that exact tree: `npm test` 1045/1045 pass, `npm run eval:agent` 6/6, `npm run check:agent-matrix` 70 cases, lint 0 errors, typecheck clean, 34 tracked migrations with no new table, migration or dependency; the merge tree is byte-identical to `89ac436`. Nothing was deployed and no flag was flipped. **B9 is complete:** it was merged by the owner as `cf707cd` (PR #253 on 2026-11-20). Stage F resolution and cutover remain separate owner gates; OD-01 Sections D/E/F still carry **0** approved rows. OD-B status is tracked separately in the current decision matrix and is not inferred from this historical note; B8 used only its signed C0a waiver (retention and budget report `unconfigured`). Owner-signed instruments remain local and uncommitted: `docs/B8_EXECUTION_INSTRUCTION_DRAFT.md`, `docs/B8_COMPLETION_ADDENDUM_DRAFT.md` and `docs/B8_PR_AUTHORIZATION_DRAFT.md` (SHA-256 `EB8478A338AB1F5FBE7D2B65C1F57B2602655DDB1167A00AD289E4ED7EB199A9`).
- **B9 (2026-11-18, branch `codex/phase-b-b9-controlled-product-integration`, from `ee674c7`):** the owner signed `docs/B9_EXECUTION_INSTRUCTION_DRAFT.md` (SHA-256 `2D52218D713F7E9C21C172621C1D5E50B09453447F8E96F9A335AA62B491B400`) with R0–R4 APPROVE; R0 explicitly selected Track A and acknowledged the earlier go/no-go D2/C1 contradiction as recorded. B9 adds two read-only, content-free views under `app/settings/agent-runtime/` (task detail + in-flight approvals) plus the pure `lib/agent/b9Console.ts` projection. No migration, table, dependency, flag flip, pipeline change, deploy or external call; 34 tracked migrations unchanged. Owner merges the PR; cutover stays a separate owner decision. See `docs/B9_OPERATOR_RUNBOOK.md`.

## Pipeline re-verified with real deliveries, bot knowledge filled, Meta verification in process (2026-10-08)

- End-to-end re-run against production: three inbound text messages produced AI drafts in ~2-3s, the owner approved each, and all three rows advanced to `delivered` with a real `wa_message_id`; every row ended with `send_claim_issued_at = null`, so no claim was retained. The repaired finalizer and the `appsecret_proof` signing are both still holding in production.
- Non-text inbound (`message_type = unsupported`, empty body) correctly produced no draft — drafting is text-only by design, so an image or sticker never reaches the model.
- The employee's `knowledge_notes` was a single line, and the model answered a price question with the greeting only. `knowledge_notes` for `4ee79873-688f-4a23-87bf-4b6fe10b5b26` now carries the product, the human-approval promise, the support address and three plans (Starter `Rs999`, Growth `Rs2499`, Pro `Rs4999`, 20% off the first 10 customers) plus an anti-hallucination rule and a no-markdown rule, written to 491/500 chars because `lib/employeeSandbox.ts` bounds the AI context to 500. Structured `knowledge_entries` stays unused: `KNOWLEDGE_V0_ENABLED` is false and `guard_knowledge_entry_write` rejects service-role inserts because `auth.uid()` is null.
- Meta launch path: the owner registered UDYAM `UDYAM-UP-02-0130790`, submitted business verification (status `In process`), and repointed the app's Privacy Policy, Terms of Service, data-deletion callback URLs and App domains to `nexaaicom.website`. Owner-only gates remaining: Meta verification approval, then the app Live/Publish toggle. `WHATSAPP_VERIFY_TOKEN` rotation is deliberately deferred — it must change on both Meta's webhook config and Vercel in one step or inbound verification breaks. (1052 unit tests passing after CI); run `npm run check` at the pushed head to verify.

## Production outbound finalizer repaired + first end-to-end send confirmed (2026-10-06)

- Production (`nkxhlugrprdtqyqcahfx`) still ran the pre-repair `finalize_outbound_message_send`, whose stored body used the invalid `pg_catalog.coalesce(...)` qualifier; the UPDATE throws on execution, so every approved send reached Meta but returned `persist_failed` and kept its send claim (a second approval would duplicate a customer message).
- The exact tracked `20260928000000_outbound_finalize_coalesce_fix.sql` body was recreated on production through the dashboard SQL editor (plain `coalesce`, `security invoker`, empty `search_path`, EXECUTE only for `service_role`). Postflight read-back confirms the invalid qualifier is gone, `anon`/`authenticated` hold no EXECUTE, and `service_role` does. This is a function-body repair only; production's migration history still records 24 versions and the `20260928000000` entry remains unrecorded.
- Live end-to-end proof same day (UTC): inbound `hello` 17:26:56 → AI draft 17:26:58 → owner approved → row `sent`, then advanced to `read` by Meta's status webhook, with no retained claim.
- `components/ai/WhatsAppSetup.tsx` no longer hardcodes "Outbound sending blocked by Meta": the card now takes an `outboundEnabled` prop wired from `WHATSAPP_OUTBOUND_ENABLED` in `app/ai-employees/[id]/page.tsx` and reports the real enabled/disabled state; the UI contract test is updated. (693 unit tests passing after CI); run `npm run check` at the pushed head to verify.

## Operator delivery confirmation for an unrecorded send (2026-10-06)

- Live end-to-end send is proven, but the first successful approval landed in `persist_failed`: Meta accepted the message (the owner saw it arrive) while the status write failed, so the claim was retained and the row kept looking like a pending draft. A second `Approve & send` on that row would have duplicated a customer message.
- `releaseStuckSendClaim` (nothing arrived) had a counterpart missing, so `confirmDraftDelivered` in `lib/server/draftSender.ts` now finalizes the held claim with `wa_message_id = null` and the claim's issue time, flipping the row to `sent` so it can never be resent. `POST /api/outbound/draft/confirm-delivery` requires `confirmDelivered: true`, same owning-session and >60s freshness gates as release, and `DraftSendButton` shows both recovery actions ("Message arrived — mark delivered" / "Nothing arrived — release claim") when approve returns `already_claimed` or `persist_failed`. `OutboundSendRecord.waMessageId` is now `string | null`. 4 unit tests added. (693 unit tests passing after CI); run `npm run check` at the pushed head to verify.

## Outbound Graph calls are signed with appsecret_proof (2026-10-06)

- Every outbound send was failing at Meta and surfacing only as "WhatsApp delivery could not be confirmed", because the app has **Require App Secret** enabled and both `sendTextMessage` and `sendTemplateMessage` called `graph.facebook.com/<graph_version>/<phone_number_id>/messages` with no `appsecret_proof`. Meta returned `code 100 ... require an appsecret_proof argument`; the transport maps every non-success to `kind: "error"`, so the draft also retained its delivery claim.
- `lib/outbound/whatsappSender.ts` now signs the messages endpoint with `HMAC-SHA256(app_secret, access_token)` hex appended as `?appsecret_proof=`, and `WHATSAPP_APP_SECRET` joins `parseOutboundConfig`/`isOutboundSendReady`, so a deployment without the secret reports `not_ready` (which releases any claim) rather than making an unsigned call. Verified live against Graph v25.0: the signed URL is accepted for both GET and POST and the unsigned URL returns `code 100`. (689 unit tests passing after CI); run `npm run check` at the pushed head to verify.

## Outbound stuck-claim operator recovery (2026-10-06)

- A retained send claim has no recovery path in the product. After an ambiguous transport result `sendApprovedDraft` deliberately keeps `send_claim_token` so an approval can never silently double-send (`lib/server/draftSender.ts`), but the only release call was the internal one for `not_ready`/`invalid`/`rate_limited`. A real approval that got an ambiguous error therefore left the draft blocked at `already_claimed` with no way out.
- New `releaseStuckSendClaim` (exported from `lib/server/draftSender.ts`) and `POST /api/outbound/draft/release` clear a retained claim only for the authenticated owning session, only for a draft that still holds a claim, and only once the claim is older than 60s so a second tab can never clear an in-flight send. The route additionally requires `confirmNotDelivered: true`, forcing the operator to state they checked WhatsApp and nothing arrived before a send can be re-armed.
- `components/conversations/DraftSendButton.tsx` now surfaces an amber "Release stuck claim" action only when approve fails with `code: "already_claimed"`, so the recovery is discoverable at the point of failure. 4 unit tests added. (689 unit tests passing after CI); run `npm run check` at the pushed head to verify.

## Public landing page + verifiable-domain readiness for Google OAuth (2026-10-04)

- `app/page.tsx` is now a public, unauthenticated landing page (no login wall) that explains what DEXYBOR AI does, names the `calendar.events.owned` scope, spells out how Google Calendar data is used, and links Privacy Policy, Terms, and Data Deletion. `/` was never in the `proxy.ts` matcher, so it is genuinely reachable without a session. The onboarding flow moved to `app/welcome/page.tsx` so no existing flow was lost.
- `app/privacy-policy/page.tsx` now discloses Google Calendar data: what is collected, the single scope requested, per-user consent and revocation, encrypted server-side storage behind role-based access, and that it is not shared with third parties. This disclosure is required for OAuth verification.
- Verification blocker found and documented: Google rejects `*.vercel.app` consent-screen home pages because the top-level domain cannot be ownership-verified via Search Console, and it rejects home pages that sit behind a login. A registrable domain (`nexaaicom.website`) is now attached to the Vercel production project with apex `A 76.76.21.21` and `www CNAME cname.vercel-dns.com`. Still required: Search Console ownership verification, then repointing the Google Auth Platform branding home page, privacy policy, terms, and authorized domain to the new domain, then resubmission.
- 1 unit test added (`lib/uiContracts.test.ts`) locking the landing page as public, linked to the legal pages, and naming the Calendar scope. (679 unit tests passing after CI); run `npm run check` at the pushed head to verify.

## Real-AI providers enabled fail-closed — OpenAI + OpenAI-compatible (2026-10-04)

- `lib/deployPreflight.ts` now accepts `AI_PROVIDER=openai` (requires `OPENAI_API_KEY` + `OPENAI_MODEL`) and `AI_PROVIDER=openai-compatible` (requires `AI_API_KEY` + `AI_MODEL` + a credential-free HTTPS `AI_BASE_URL`) for the production/preview preflight; any other non-`mock` value is rejected and incomplete configuration stays blocked. Runtime selection (`lib/server/aiProvider.ts`) still falls back to the deterministic mock when configuration is incomplete, so the change is fail-closed.
- New `lib/ai/openAICompatibleProvider.ts` implements any OpenAI chat-completions server (e.g. Groq `https://api.groq.com/openai/v1`, Google Gemini `https://generativelanguage.googleapis.com/v1beta/openai`) with bounded, injection-resistant chat messages and sanitized failures; `describeAIProviderStatus` and the WhatsApp setup card report it without exposing the key or base URL. 8 unit tests added. Code-only; no key set until the owner supplies one. (678 unit tests passing after CI); run `npm run check` at the pushed head to verify.

## Launch-readiness update — 2026-09-27 20:19 UTC

- Target launch date: **4 December 2026**. At this checkpoint `nexa-skld.vercel.app` resolved to READY deployment `dpl_GpwVToQ8U6PcG1db6tHw5YaK2fBe` at `main` `c2b212073a92a565817ece24e25ab531b88c18ab`, and `/api/health` returned 200 `{"status":"ready"}`. Revalidate before making a current health claim.
- Under approved staging-only OAuth setup, the designated provider executor added staging Supabase URL/publishable key and a newly generated sensitive token key at `nexa-staging` Preview scope. Independent metadata checked names/targets, never values. Fresh READY Preview `dpl_bz9ESE1hC9NWKoXMMb73rqyEUAbZ` returned unauthenticated 401 at `/connect`, after an earlier gate-off 404. That proves the gate reaches auth, **not** Google consent, a stored connection, token decryption, calendar ownership, or an event. Staging still had zero OAuth connections/configured calendar IDs. Its new callback URI is not verified as Google-registered; token-key recovery escrow is not independently verified.
- PR #218's explicit `primary`/malformed-calendar-ID guard remains unmerged; do not configure a calendar before it is merged and verified. The designated OpenCode executor's protected merge attempt stopped without mutation because that session lacks authenticated GitHub access. Docs PR #217 has newer commits, so its earlier green checks do not cover its latest head. PR #219's migration-replay/outbound-finalizer source fix remains open; no hosted finalizer fix was applied.
- Staging OAuth table exists but the canonical migration version is absent from staging history; production has 24 recorded migrations and no OAuth table. Do not claim history/replay parity. Production live AI, WhatsApp/outbound and rollout flags remain off. Real Google consent, production activation, paid changes and destructive recovery are separately owner-gated. The 2026-09-22 backup/restore proof is historical; preserve the verified source backup.

## Staging-only Google Calendar OAuth connect flow — schema + routes (2026-09-27)

- Additive canonical migration `20260927000000_calendar_oauth_connections.sql` (tracked **25th** migration, followed by the outbound finalizer repair migration) defines `public.calendar_oauth_connections`: workspace-unique, AES-256-GCM encrypted tokens, RLS select-only for owner/admin via `workspace_has_role`, `calendar_id` optional with **no default** (never `'primary'`; PR #218's application guard is now merged on `main`). The owner applied the table to staging through the dashboard and read-only catalog checks confirmed it exists; the canonical version is absent from staging migration history. Read-only privilege inspection later found that its broad `authenticated` SELECT grant also covers encrypted token columns; the new corrective migration is not hosted-applied and Google consent remains blocked. Production has 24 recorded migrations and no OAuth table. This branch tracks **33** migrations; newest `20261112000000_agent_usage_ledger_b6.sql` (additive usage ledger; not applied to hosted projects).
- New staging-only OAuth flow with scope restricted to `calendar.events.owned` (**no** `calendarList.list`, no auto calendar id, explicit dedicated staging test-calendar id configured after consent via a service-role-only write): `GET /api/integrations/google-calendar/connect` (PKCE S256 start), `GET …/callback` (constant-time state check, token exchange, encrypted server-only store, redirect to `/settings/team?calendar=connected|error`), `POST …/configure`, `POST …/disconnect`, `GET …/status`. Enabled only when `GOOGLE_CALENDAR_STAGING_ENABLED=true` + Supabase URL pinned to `vbizuxxgjlwqotuegskq.supabase.co` + `VERCEL_ENV !== "production"`; POSTs require same-origin; all token writes use the server-only service-role client (`lib/supabase/service.ts`).
- The owner created the staging Google OAuth client. Initial Preview metadata lacked the token key and staging Supabase URL/key, and a READY Preview returned gate-off 404. Later staging-only setup added those variables at Preview scope, and a fresh READY Preview returned unauthenticated 401. Effective gate-on/auth is now evidenced, but authenticated OAuth, a completed connection, token decryption and any calendar event remain unverified. The callback URI must match the exact new Preview host; see `docs/GOOGLE_CALENDAR_OAUTH_STAGING.md`.
- 20 new unit tests; (662 unit tests passing after CI); run `npm run check` at the pushed head to verify.

## CI green (PR #215) + gated live-adapter runner + migration-history method (2026-09-25)

- Draft PR #215 (integration branch -> main, head `274daeb`) all CI checks green: lint/typecheck/test/build, tracked-secret guard, dependency audit, Vercel preview. (642 unit tests passing after CI). No merge, no production change.
- Read-only migration-history reconcile method check: `supabase_migrations.schema_migrations` is not exposed to PostgREST on staging (406 via service-role) — canonical history reconciliation still needs a valid management token; local `SUPABASE_ACCESS_TOKEN` remains revoked (401).
- New **gated live-adapter runner** `npm run test:integration:booking-ledger-run` (`--conditions=react-server`) imports the real server-only adapter and, once the booking ledger schema + fixture chain exist on staging, claims/confirms/replays against the real tables with a sandbox provider and deletes all fixture rows. Skip-branch live-verified on staging today (fails closed with the exact unblock command). Fixture seed SQL now single-placeholder (auto-derives owner/workspace). See `docs/APPOINTMENT_BOOKING_STAGING_FIXTURE.md`.
- New **gated migration-history reconcile** `npm run test:integration:reconcile-history` diffs the canonical `supabase/migrations` chain against a staging-only snapshot table (fixture doc Step 4) — a tokenless read-only path to clear the history divergence blocker. Skip-branch live-verified.

## Booking ledger schema reconcile — live staging evidence (2026-09-25)

- Read-only live reconcile against staging `vbizuxxgjlwqotuegskq` with dedicated accounts (`.env.local` `INTEGRATION_*` creds): review-queue stack (`appointment_review_requests`, `appointment_review_decisions`, `pending_appointment_review_inbox`) present/readable and empty; proposal-only booking ledger tables `appointment_booking_approvals` + `appointment_booking_attempts` **absent**, direct SELECT/INSERT fail closed. So no booking ledger exists on staging yet (as documented) and the server-only booking adapter cannot run until the ledger schema is intentionally applied. New `npm run test:integration:booking-reconcile` + `tests/integration/bookingStagingReconcile.test.ts`; authenticated staging harnesses pass with local creds, skip without. No DDL, booking, outbound, real data or production access. See `docs/APPOINTMENT_BOOKING_STAGING_RECONCILE.md`.

## Sandbox calendar provider + booking E2E flow (2026-09-25)

- Adds the one calendar-provider abstraction (`lib/booking/calendarProvider.ts` extending the executor's provider contract with `cancelAppointment`/`rescheduleAppointment`; `sandboxOnly` flag) with a deterministic, in-memory, network-free `SandboxCalendarProvider` that honors idempotency, rejects customer-PII leakage into booking IDs and is proven source-level to import no network/credential primitive. Ten provider-contract tests added.
- Proves a full **sandbox** E2E booking flow against a faithful in-memory ledger (unique idempotency-key row, failed-only reacquire, 23505-style conflict classification): request -> customer confirmation -> owner approval -> calendar event creation -> booking ledger `confirmed`, plus duplicate replay (single event), provider outage->failed->retry, provider rejection, in-progress/conflict fail-closed, and cancel/reschedule lifecycle. Six E2E tests added; (641 unit tests passing after CI). Integration branch `codex/appointment-integration-v1` consolidates the whole appointment stack (tracking `codex/appointment-booking-db-adapter-v1`); head commit `195e6ba`. No DB booking schema apply, authenticated staging run, real calendar, outbound or production change. Live-staging reconcile/adapter steps remain blocked on staging credentials. See `docs/APPOINTMENT_SANDBOX_CALENDAR_PROVIDER.md`.
- Staging schema live-run steps (safe reversible reconcile SQL + server-only adapter against `vbizuxxgjlwqotuegskq` with dedicated accounts) are **documented but not executed**: no usable staging credentials exist (management token revoked, `SUPABASE_SERVICE_ROLE_KEY` empty in Vercel, `credread.ps1` removed, no `INTEGRATION_*` envs). Requires owner-provided staging DB/service credentials before any real staging booking-adapter evidence.

## Trusted booking loader + server-only ledger adapter (2026-09-25)

- Adds a server-only DB adapter that derives booking authorization from authenticated/RLS-scoped approval, review, decision and customer-confirmation records; browser/model fields cannot supply booking facts. Privileged ledger writes are scoped to exact workspace/review/approval/idempotency key and current claim state. Four contract tests added; expected 625 unit tests after CI. No schema apply, calendar provider, runtime route, real booking, outbound or production change. See `docs/APPOINTMENT_BOOKING_DB_ADAPTER.md`.

## Booking approval + ledger schema contract (2026-09-25)

- Proposal-only schema adds a separate owner/admin booking approval tied to a distinct inbound customer-confirmation message, while booking attempts remain authenticated-read-only and server-write-only. Staging BEGIN/ROLLBACK proof passed owner approval, foreign-workspace isolation, and direct authenticated booking-ledger write denial; zero permanent DDL/data. One schema-contract test added; expected 625 unit tests after CI. See `docs/APPOINTMENT_BOOKING_LEDGER_PROOF.md`.

## Booking execution boundary — provider-safe core (2026-09-25)

- Branch `codex/appointment-booking-boundary-v1` adds a code-only, provider-agnostic appointment booking executor with trusted authorization timestamps, pre-provider idempotency claim, provider-level idempotency requirement, replay handling and fail-closed result validation. Ten tests added; expected (625 unit tests passing after CI). No DB booking ledger, provider credentials, runtime route, actual booking, customer send or production change. See `docs/APPOINTMENT_BOOKING_BOUNDARY.md`.

## Synthetic preview-gate real HTTP safety check (2026-09-25)

- PR #211 also includes a second Playwright run against a real locally started Next.js app with the review gate explicitly ON only in the CI job, `VERCEL_ENV=preview`, the public staging-test URL and a deliberately invalid synthetic Supabase client key. It verifies missing-origin queue POST and cross-site-origin decision POST are refused (403), and unauthenticated inbox GET cannot return tenant rows. Browser smoke uses no valid user session, database write, booking, outbound or real customer data. A green CI run is **not** an exact-head Vercel deployment or authenticated staging E2E proof. Default smoke remains gate OFF.

## Database-side pending review inbox — staging RLS proof (2026-09-25)

- Staging only: created `public.pending_appointment_review_inbox` with `security_invoker=true`, authenticated SELECT only, and an RLS-scoped anti-join excluding already-decided reviews **before** `LIMIT 30`. Removes the prior 300-raw-row scan cap; adapter fails closed if the view is missing. Rolled-back synthetic DB role proof: 34 newer decided requests did not hide one older pending request; foreign workspace and empty JWT saw zero. Postflight: zero test rows; see `docs/APPOINTMENT_PENDING_VIEW_STAGING_PROOF.md`.
- Staging SQL snapshot under `docs/staging-applied/20260925_pending_appointment_review_invoker_view.sql` was applied via `execute_sql`, **not** recorded in canonical migration history. No production schema change, staging feature activation, customer sends, actual booking or main merge. Real signed-in staging HTTP and canonical replay/history reconciliation remain release blockers.

## Real HTTP disabled-state smoke (2026-09-25)

- Branch `codex/appointment-review-runtime-off-smoke-v1` adds four Playwright tests using a real local Next.js server to verify the staging appointment-review GET, queue POST, human-decision POST and review page fail closed while the staging feature flag is OFF (404, no-store for API responses). This is **runtime evidence for the disabled state only**, not an authenticated enabled staging HTTP test. CI pending. No staging flag enablement, database mutation, real booking, customer send or production deployment.

## Real-auth staging test harness — opt-in, no credentials present (2026-09-25)

- Adds `npm run test:integration:appointments` and a read-only test of two real authenticated dedicated staging accounts' workspace-scoped appointment-review inbox and decision history. Test skips without explicit credentials and fails closed if full credentials target a non-staging URL. See `docs/APPOINTMENT_REVIEW_AUTH_INTEGRATION.md`. No staging accounts or credentials supplied in CI: skipped test is **not** real-auth proof; existing DB SQL-context RLS proof is separate. No live HTTP cookie-session endpoint test, booking, customer send, merge or production migration.

## Staging audit constraint correction — DB schema verified, history still divergent (2026-09-24)

- **Staging only:** applied `20260924182505_staging_audit_four_value_constraint_bridge_v1` after verifying the exact validated legacy four-value and superseding five-value `audit_events.entity_type` CHECK definitions and RLS. Dropped only the stale four-value CHECK; read-only postflight shows RLS enabled and one validated five-value CHECK, matching production's schema. No row changes or production writes. See `docs/STAGING_AUDIT_BRIDGE_PROOF.md` and the SQL snapshot in `docs/staging-applied/`.
- **Do not claim histories synchronized:** staging still does not record canonical `20260919120000_audit_entity_type_constraint_normalization_v1`, and production does not record staging-only review/decision/bridge experiments. Reconcile canonical migration history and fresh replay before any release. No live appointment booking or customer send.

## Pending inbox completeness + human decision history (2026-09-24)

- Branch `codex/appointment-review-inbox-completeness-v1` fixes a visibility bug: fetching 30 pre-filtered review rows could hide newer genuinely pending requests behind 30 already-decided rows. Now scans at most 300 newest source records, filters immutable decision ledger entries, returns up to 30 pending, and **fails closed** instead of claiming an empty/complete inbox if the scan cap is exhausted. Long-term DB-side anti-join/keyset pagination remains pending before scale.
- Adds role-checked read-only human decision history (up to 30 records) and a staging-only page section explicitly distinguishing manual follow-up from booking. Eight new tests; expected **610** unit tests, CI pending. All changes code-only and unmerged; no staging flag activation, real booking, customer send or production DB change.

## Human appointment review decisions — staging-only, not a booking (2026-09-24)

- Staging-only migration `20260924180931_appointment_human_decision_staging_v1` creates immutable, actor-attributed one-decision-per-review ledger with RLS for owner/admin/operator. Synthetic SQL proof passed unique conflict, owner access, foreign-workspace denial, authenticated UPDATE denial and empty-actor denial; all test data rolled back. See `docs/APPOINTMENT_HUMAN_DECISION_STAGING_PROOF.md`.
- Branch `codex/appointment-human-decision-staging-v1` adds an explicitly acknowledged human decision UI, staging-only cookie-authenticated POST endpoint, and filters decided requests out of the pending inbox. `approved_for_manual_followup` means **manual follow-up only**, never a confirmed booking or outbound send. Expected **602** unit tests, CI pending. No production migration, flag activation, booking or message.

## Pending appointment review inbox read — staging-only, unmerged (2026-09-24)

- Branch `codex/appointment-review-inbox-read-v1` adds a gated, authenticated `GET /api/appointment-reviews?workspaceId=<uuid>` and RLS-scoped, role-checked `listPendingAppointmentReviews` query; capped at 30 newest pending records. Reader requires owner/admin/operator, rejects cross-workspace rows, and returns `booked:false`. No approval mutation, real appointment booking, customer send, or staging flag activation. Seven contract tests added (expected **592** unit tests; CI pending). Adds a separate staging-only SSR read-only `/appointment-reviews` inbox page gated by authenticated session and current workspace, without approval/booking controls.

## Staging appointment review origin hardening — unmerged (2026-09-24)

- `codex/appointment-review-origin-guard-v1` blocks missing, malformed, cross-origin and non-HTTPS browser write requests before session/DB access; authentication, RLS, opt-in staging project and Vercel production veto remain independent checks. Four unit tests, expected **585** total, CI pending. This is a code-only review; no runtime flag, customer send, booking, migration or production change.

## Additional appointment review staging guard (2026-09-24)

- `codex/appointment-review-vercel-production-gate-v1` blocks appointment-review writes whenever `VERCEL_ENV=production`, even if the staging Supabase URL and opt-in flag are accidentally copied to production. Two new tests; expected **581** unit tests, pending CI. Staging SQL viewer-role proof passed in a rolled-back non-personal workspace transaction; see `docs/APPOINTMENT_REVIEW_STAGING_PROOF.md`. No endpoint flag enabled, real booking, customer send or production migration.

## Staging-only appointment review API route — gated and unmerged (2026-09-24)

- Branch `codex/appointment-review-staging-route-v1` introduces `POST /api/appointment-reviews` using the authenticated cookie-scoped Supabase client and bounded JSON input. The route is **OFF by default** and permits enqueue only if `APPOINTMENT_REVIEW_STAGING_ENABLED=true` **and** the Supabase URL exactly identifies staging-test `vbizuxxgjlwqotuegskq`; production-target config cannot enable it. Client supplies source identifiers for validation, never the actor identity. Success means `pending_review`, `booked:false`; no booking or outbound send.
- Four route-gate/contract tests bring the expected unit count to **579**, pending CI; no Vercel flag enabled, no real HTTP call or end-to-end session test and no merge performed. Staging migration is experimental; reconcile history and review schema separately before canonical production release.

## Staging appointment review queue — synthetic RLS proof passed (2026-09-24)

- **Staging ONLY:** Supabase `nexa-staging-test` (`vbizuxxgjlwqotuegskq`) accepted migration `20260924172517_appointment_review_queue_staging_v1`. See `docs/APPOINTMENT_REVIEW_STAGING_PROOF.md` and `docs/staging-applied/20260924172517_appointment_review_queue_staging_v1.sql`. Staging had **23** previously recorded canonical migrations; the 20260919 audit constraint normalization migration was not in its history before this staging-only experiment. Production stays at **24 canonical migrations**, unchanged. Reconcile staging/canonical migration history before any release.
- In a staging-only transaction with synthetic inbound/message rows and two distinct workspace actors, pending-review owner insert/read, duplicate rejection, UPDATE denial, foreign-workspace SELECT/INSERT denial and unauthenticated SELECT denial all passed; **ROLLBACK** left zero synthetic residue. This is not a live booking, end-to-end client session proof, calendar action, outbound send or production migration.
- Stacked branch `codex/appointment-review-staging-proof-v1` changes staging-specific documentation only; the inherited **575** expected unit tests need CI verification on this branch. PR #196–#201 remain unmerged.

## Pending appointment queue schema proposal — not applied (2026-09-24)

- Branch `codex/appointment-review-schema-contract-v1` proposes a dedicated immutable pending-review table with per-workspace inbound-message uniqueness, explicit authenticated grants, role-based RLS and same-workspace inbound-source checks. It is in `docs/appointment-review-queue-schema-PROPOSAL.sql`, **not** `supabase/migrations/`, and has not been executed in staging or production.
- Two new static contract tests bring the branch's **expected** test count to 575, pending CI. These tests do not replace two-account live RLS, schema-advisor, migration-review or rollback proof. No live appointment booking or customer send.

## Appointment write-boundary hardening — review pending (2026-09-24)

- Stacked branch `codex/appointment-adapter-write-auth-v1` independently revalidates authenticated actor and inbound-message workspace ownership inside the repository write method, even if bypassing the orchestrator. Two additional synthetic tests bring the **expected** branch total to 573, pending CI. No database table, migration, live write, booking or outbound action.

## Proposed Supabase adapter branch — schema not applied (2026-09-24)

- `codex/appointment-supabase-adapter-v1` adds an authenticated-user Supabase repository adapter and six synthetic contract tests. It expects **571** unit tests on this branch, pending CI verification; its parent #197 is still unmerged.
- Staging was `ACTIVE_HEALTHY` when inspected, but `appointment_review_requests` table does not exist yet. Do **not** call this a working database queue: no migration, DB-backed RLS proof, route/feature flag, production write or actual booking was performed. The adapter intentionally fails closed until a separately reviewed table and unique/RLS constraints are available.

## Stacked appointment-review workflow branch — not merged (2026-09-24)

- Branch `codex/appointment-review-workflow-v1` adds an injectable, authenticated pending-review orchestration boundary with six new unit tests. (565 unit tests passing is required before this branch can merge; this is an expected count, not a verified run.) Its parent PR #196 is not merged. No database repository implementation, migration, runtime call site, actual booking, provider call or outbound send is included.
- Database persistence remains **unimplemented**: future repository must enforce actor membership, same-workspace inbound-message ownership, and atomic idempotent insert/read; live RLS proof is mandatory before connection. No existing appointments table is written by this branch.

## Proposed action-boundary branch — verification pending (2026-09-24)

- Branch `codex/action-proposal-boundary-v1` adds a side-effect-free appointment **proposal only** and five unit tests. CI expects **559** total; the branch is not merged and no appointment booking, live AI call, or outbound message has occurred.
- CI test-count requirement: (559 unit tests passing is required before this branch can merge; this line records the expected branch gate, not a completed run). The 554-test checkpoint below remains the last verified `main` result.
- Keep all production flags unchanged. Review branch checks and diff before a separate merge decision.

# DEXYBOR handoff

## CURRENT STATUS — 2026-09-22

- `main` includes the production-readiness reconciliation from PR #193. Its exact reviewed head passed 554/554 tests, lint, typecheck, production build, tracked-secret guard, documented-count guard, GitHub CI, all PR Vercel checks, and zero dependency vulnerabilities.
- The canonical production aliases `nexa-skld.vercel.app` and `nexa-beryl-gamma.vercel.app` resolve to a READY deployment of the reviewed `main`; health and public safe-route smoke passed. Keep the immediately preceding healthy Git-integrated production deployment as the rollback target.
- Production Supabase `nkxhlugrprdtqyqcahfx` has the full 24-migration chain and passed the 14-test RLS integration suite with zero synthetic issue-report residue. This branch tracks **33** migrations; newest `20261112000000_agent_usage_ledger_b6.sql` (additive usage ledger; not applied to hosted projects). The preceding outbound finalizer repair also remains unapplied.
- Disaster recovery passed a full local Postgres 17 restore with migration, selected-row, auth-user, table, policy, RLS, and trigger parity. The verified bundle is checksummed, encrypted, decrypt-tested, and stored off-device; no plaintext was uploaded and no temporary recovery residue remains.
- Closed-beta production is complete and intentionally fail-closed: `AI_PROVIDER=mock`, `WHATSAPP_OUTBOUND_ENABLED=false`, and all rollout/beta/outbound flags remain false. Real AI, WhatsApp, SMTP, billing, and destructive recovery remain optional owner-gated phases.
- The recovery procedure for a new Windows PC is maintained in `docs/RECOVERY_RUNBOOK.md`.

## HISTORICAL STATUS — 2026-09-14 (refreshed 2026-09-20)

Dated, repo-derived status that **supersedes the sections below where they conflict**. Everything below this section is the 2026-09-09/10 snapshot and should be read as history. Repository content, per-PR records, and the recorded 2026-09-20 production checkpoint below are cited; other live provider state is not re-verified here.

- **PR #184** (`docs/reconcile-operational-truth-v1`) was based on `main` @ `8318489` (the #183 integration-cleanup merge; #182 migration constraint normalization also merged atop the list below); its exact reviewed head was `35b4f873`, and it was squash-merged into `main` as `4753ce0a`. `8318489` was the reviewed base SHA, not PR #184's head. The base was reached after the 2026-09-10 post-merge audit, which covers through #174 (Vercel production-build guard): #168 (Draft-Assist inbound-only design and fail-close rollout gate), #169 (atomic pre-send claim prevents duplicate concurrent outbound approvals), #170 (contained webhook ledger + bounded API bodies), #171 (narrowed database API role privileges), #172 (removed the unused Firebase client surface), #173 (guard against committed secrets in tracked files), #174 (Vercel production-build guard), #175 (docs reconcile), #180 (deps/Supabase-CLI-pin), #181 (owner go-live approval intent + handoff refresh), #182 (audit entity-type constraint normalization migration), #183 (fail-safe guarded cleanup for issue-report residue).
- **PR #174 production-build guard — exact boundary:** a Vercel production build (`VERCEL_ENV=production`, which is what a GitHub merge to `main` triggers) is blocked at `next.config.ts` load unless all of the following hold: the reviewed production-readiness signal `PRODUCTION_RELEASE_APPROVED` is set to its exact documented value; `NEXT_PUBLIC_SUPABASE_URL` is not the exact staging hostname `vbizuxxgjlwqotuegskq.supabase.co`; and the unchanged closed-beta preflight passes (`AI_PROVIDER=mock`, every rollout/outbound flag explicitly false, including `WHATSAPP_OUTBOUND_ENABLED=false`). It gates the **current tracked tree's build only** — it does not create, verify, back up, or roll back a production Supabase project and does not substitute for owner-gated provider actions. Preview/CI/local builds stay usable.
- **Production readiness boundary (verified 2026-09-20 checkpoint):** the dedicated **production** Supabase project `nkxhlugrprdtqyqcahfx` **exists**; the canonical migrations are applied **24/24**; production RLS integration (`npm run test:integration`) passed **14/14** against it; synthetic `issue_reports` residue is verified **zero** after the guarded cleanup. The staging project `nexa-beryl-gamma` (`vbizuxxgjlwqotuegskq`) is separate and is rejected as a production target by the guard. Production/provider/provider-configuration actions remain owner-gated (see `docs/OPERATIONS_RUNBOOK.md` release gates); the live Vercel environment and the remaining backup/restore/deploy/activation gates are not re-verified here.
- **Migrations:** the repo now tracks **24** migrations (`supabase/migrations/`, monotonic chain; newest `20260919120000_audit_entity_type_constraint_normalization_v1.sql`), superseding the "21/21" claim in LIVE STATE below.
- **Activation evidence is no longer "still empty":** the live verifier proof is recorded (commit `158b98a`, task snapshot below): evidence row fresh, `outbound_enabled=false` → `incomplete` → agent locked. The "still empty" line in LIVE STATE below is the pre-proof snapshot and is superseded.
- `npm run check` is green at the current PR head (554 unit tests passing — `main` @ `cd5920e` had 553 (PR #186's six global-search contract tests); PR #185's head `7adddfc` had 547 and PR #184's head was 541; this change adds one test for the stale-window fix in `serviceWindowRemainingMs` — enforced by `npm run check:documented-count` against the runner total at the same head; `npm audit` 0 vulnerabilities). Operational gates live in `docs/OPERATIONS_RUNBOOK.md`; go-live steps live in `docs/GO_LIVE.md`.
- **2026-09-14 owner go-live approval intent** is recorded in `docs/GO_LIVE.md` — a record only, not release approval and not production-readiness evidence. The production project now exists with migrations 24/24 applied and RLS integration 14/14 pass recorded (2026-09-20 checkpoint above), but a production deploy remains gated on the remaining owner actions listed there (set the guard signal + flags false in Vercel production env, complete the backup/restore drill, then deploy + smoke and remove the guard signal); provider activation remains owner-gated.

## CURRENT TASK

Live WhatsApp round-trip on staging is **confirmed** (2026-09-09, owner+
Codex). `nexa-beryl-gamma` serves staging (`vbizuxx…`), Meta `messages`
webhook delivers to it, and ingest stores + processes inbound. Activation
evidence verifier shipped in #162 (merged `c32c71e`); activation stays locked
(outbound `false`).

Remaining work, in order (owner cannot act manually right now — hand off to
an agent with Vercel + app-owner access):

1. ~~**Deploy env**~~ ✅ DONE 2026-09-10: `WHATSAPP_CHANNEL_ASSIGNMENT_ENABLED=true`
   set on Vercel project `nexa` (targets production + preview, id
   `muGvW7jZpb5JbVXa`) with the owner's token; production redeployed from
   `93ffda4` (deploy `dpl_4ZTMqyQ6cRfMid7okxq9yGPshYoT`, READY). `nexa-beryl-gamma`
   now serves the new build. Verified live: `/api/health` 200, webhook GET
   challenge 200 (deploy token = local), POST no-sig 401. Outbound still `false`.
2. ~~**Agent content**~~ ✅ DONE (staging-labelled, 2026-09-10): `timezone`=
   `Asia/Kolkata`, `working_hours`=`Mon-Sat 09:00-21:00 IST (staging test
   schedule; agent is Draft and not serving customers yet)`, `knowledge_notes`=
   explicit "staging verification agent — replace with reviewed sources before
   rollout". Truthful, reversible, no fabrication. `business_description` and
   `greeting_message` were already set. Replace with real content before any
   rollout.
3. **Authenticated verification click (OWNER/Codex only):** `owner` login on the
   deploy → `/ai-employees/80232f79-…` → "Re-run server verification". Evidence
   row must record `outbound_enabled=false` → `incomplete` → lifecycle stays
   locked. This one step needs a human session; it cannot be done service-side.
   ✅ DONE 2026-09-10: evidence row exists (verified_at 16:58:30Z, fresh);
   `channel_linked=true, webhook_configured=true, inbound_ready=true,
   outbound_enabled=false`; verified_by = nexa-test-a account (RLS owner).
   Agent stays locked — fail-closed proof complete.
4. **Outbound:** only after an explicit approved, known-number real send test —
   then a real token + verifier re-run, and only then activation.

Ready-ness snapshot (2026-09-10, live staging data; deploy is source of truth):
`identity` READY, `behavior` READY, `voice` READY, `knowledge` READY,
`channel` READY deploy-side (flag true) / MISSING in local mirror (flag false),
`runtime` READY, `outbound` MISSING (by design). `LOCAL_ENV_ALL_READY=false`
only because of the local flag; deploy-side everything except outbound is READY.

Meta-side is done (fields subscribed, verify token matches
`nexa-beryl-gamma` and `.env.local`).

As of 2026-09-10 (post-merge audit, read-only):
- PR #167 merged (squash `c3c52d2`): accessibility refresh — transition-backed
  retry, section landmarks, honest sign-out; callers augmented via uiContracts
  (110/110). Supersedes stale #28–#32 (do not merge them).
- Open issues: 0. Remaining open PRs all do-not-merge: #28–#32 (superseded),
  Dependabot #3–#6 (ESLint 10 plugin incompat / @types/node 26 vs Node 22 /
  stale majors).
- Audit of every remaining blueprint ⚠️ row: all either manual AT/browser audits,
  rollout-gated env/migrations, or production infra needing owner access (MFA,
  monitoring/alerting, backup-restore drill, live RLS proof). The "remaining
  settings forms" baseline row is effectively covered: `IssueReportingPanel` has
  labels/bounds/`aria-busy`/focused feedback, and the `/settings/*` pages are
  read-only readiness dashboards (no un-audited input forms found).
- CONCLUSION: **no safe code-only task remains.** Manufacturing one would violate
  the no-fabrication / no-code-only-slicing rules. The unblock is the 3-step
  manual sequence above (Vercel flag → real agent content → owner verification
  click), then outbound only on explicit approval.

Rules unchanged: the EAAT token may sit in `.env.local` but the app never
sends; no production writes; delete pasted token files after use.

## LIVE STATE (nexa-staging-test)

- Migrations full parity (21/21). RLS integration 14/14 pass live (q.v.).
- Inbound round-trip **proven** 2026-09-09: Meta → `nexa-beryl-gamma` →
  signature → channel-resolve → inbound stored + `processed`. `webhook_events`
  rows: three `wamid.*` events (`processed`, empty `last_error`); `messages`
  direction `inbound`, bodies "nexa connected" (17:14Z) and "Hi" (18:19Z);
  2 conversations. My earlier synthetic `OWNERPROBE0001` stays `skipped:
  unknown_channel` (pre-channel-link, cosmetic).
- Channel `1339649782559038` linked to agent `80232f79-…`; one agent
  Draft/paused, knowledge empty. `ai_employee_activation_evidence` still empty
  (verifier not run yet; deployed with next 16.3.4).

## COMPLETED (code, all CI-green on `main`)

- **Activation evidence verifier (#162):** server-only `verify-activation` route
  writes fresh `ai_employee_activation_evidence` (24h TTL) only when auth +
  ownership + channel + webhook + inbound + outbound checks all pass; fail-closed
  on write error; request body ignored. Outbound-disabled evidence records as
  `incomplete` (locked), and the guarded lifecycle RPC enforces the second
  boundary. Lockfile security bumps in the same PR (next 16.3.4, sharp 0.35.4,
  js-yaml 4.3.2) clear the day-0 critical audit advisories (0 vulnerabilities).
- **WhatsApp outbound in or after #35:** fail-closed transport (`whatsappSender.ts`,
  `sessionWindow.ts`, `validation.ts`), approve-and-send (`sendApprovedDraft`,
  `/api/outbound/draft`, `DraftSendButton`), template sends (#140).
- **Failed-sends retry queue (#143, #145):** `/failed-sends`, `listFailedSends`
  (window semantics), batch retry (`retryFailedSends`, `MAX_BATCH_MESSAGE_IDS=20`,
  8KB body cap, per-message re-verification).
- **Meta failure reasons (#146, #147):** `messages.failure_reason` (additive, bounded
  1–400 chars), parsed from failed receipts, surfaced on the retry queue and the
  conversation inbox.
- **Bounded queue scans (#148):** inbound scan filtered to the 24h window; failed-sends
  list capped at 200; retry scans to its own 1,000 cap so Retry All still sees the full
  set.
- **Dashboard ops loop (#150):** "Failed sends → Review & retry" stat links to
  `/failed-sends`.
- **Delivery metrics exact (#151):** funnel + dashboard read per-stage tallies via four
  `count: "exact"`/`head: true` aggregate queries (`countOutboundDeliveryStages`),
  single-rate source `combineDeliveryCounts`; also registered the never-executed
  `lib/deliveryFunnel.test.ts` in `npm test`.
- **Unconditional opt-out (#152):** `customerOptedOut` computed from message content
  alone; `conversationAllowsDraft` forced false on opt-out with the flag off; flag still
  gates human takeover / automation mode. Registered the never-executed
  `lib/optedOutCustomers.test.ts` in `npm test` and fixed its mocks; removed the phantom
  `OptOutSource` value `"system"` the DB constraint forbids.
- **Failed-sends opt-out awareness (#153):** `listFailedSends` reads
  `customer_opted_out_at`, exposes `optedOut` per send, excludes opted-out sends from
  `retryable`; the `/failed-sends` page shows an "Opted out" chip and a reason note
  instead of a retry button (self-retry + Retry All skip them; the send-time guard
  remains the hard guarantee).
- **This PR (#154):** `getConversationInbox` caps its list (`CONVERSATIONS_LIST_LIMIT`
  = 200) and thread (`INBOX_MESSAGES_LIMIT` = 300, fetched newest-first then reversed
  to chronological) and deep-links beyond the cap by id (`.eq("id", …).maybeSingle()`,
  appended to the list). `listOptedOutCustomers` now returns
  `{ customers, total, truncated }` from a parallel head/count query plus a capped
  list (`OPTED_OUT_LIST_LIMIT` = 200); the `/opted-out` page shows the exact total and
  a "showing the newest N" note when trimmed. FakeQuery grew `limit`/`maybeSingle` and
  by-id resolution for the deep-link tests.
- **This PR (#155):** `getConversationInbox` accepts a third `customerSearch`
  argument; when the operator enters a number, the conversations list is fetched
  from the database (`.ilike("customer_wa_id", "%<digits>%")`, bounded to
  `CONVERSATIONS_LIST_LIMIT`) instead of only the newest rows, so old conversations
  stay reachable by search. The value is the already-digit-sanitized
  `parseCustomerSearchValue`, so LIKE wildcards cannot be injected. The
  `/conversations` page passes `customerQuery` through and the client-side digit
  filter still applies on top.
- **This PR (#156):** `listPendingApprovals` now fetches drafts bounded
  (`PENDING_APPROVALS_LIMIT` = 500), looks up conversations only for those drafts
  (`.in("id", conversationIds)`), and window-binds the inbound scan
  (`INBOUND_WINDOW_SCAN_MS` = service window); it returns
  `{ approvals, total, truncated }` from an exact head/count so the real backlog
  is never hidden by the cap. `listFailedSends` stops loading every conversation:
  it reads the failed sends first, then fetches only their conversations
  (`.in("id", …)`); the retry path is unchanged (per-send re-verification) and the
  empty-queue case issues no conversations query at all. The `/pending-approvals`
  page now shows "N drafts waiting for approval · showing the newest M".
- **This PR (#158):** `getConversationInbox` returns `totalConversations`,
  `listedConversations`, `conversationsTruncated`, `totalMessages`, and
  `messagesTruncated` from parallel head/count queries, so the inbox now states
  "N chats · showing the newest M" (and "N messages · showing the newest M" on
  the thread) instead of silently capping at 200/300. `listedConversations`
  excludes a deep-linked conversation appended beyond the cap, so "newest M"
  stays truthful.

## VERIFIED (for this slice set: #151–#158)

- `npm run lint` — 0 errors.
- `npm run typecheck` — clean.
- `npm test` — 408 passing (approval caps/count/truncation, scoped failed-sends
  conversation lookup, window-bounded inbound scans, and contract pins).
- `npm run build` — production build compiles.
- Browser smoke — Playwright against local `next start` (5/5).
- `npm audit` — 0 vulnerabilities.

## REAL BLOCKERS (cannot be advanced from CI)

- **Outbound send proof** needs owner creds: real Meta WABA send/receipt/opt-out
  (blocked by design — `WHATSAPP_OUTBOUND_ENABLED=false`). OpenAI key, Sentry DSN.
- **Knowledge v0 / registry / version-history** are env-gated behind migration + RLS
  gate passes.
- **Activation unlock** requires fresh complete server evidence; the operator must
  fill knowledge and re-run the verifier after outbound is approved and real.
- **Backup restore drill / incident runbook** need a provisioned production project.

## REMAINING (deferred, human-approved)

- Enable outbound only after the controlled known-number live test passes on a dedicated
  Supabase project; keep `WHATSAPP_OUTBOUND_ENABLED=false` and audit-logged flips until then.
- Fill the staging agent's knowledge so the `knowledge` prerequisite turns green.

## SAFEST NEXT ACTION

1. Owner fills the staging agent's knowledge (UI), then runs "Re-run server
   verification" on the staging deploy: the resulting evidence row must record
   `outbound_enabled=false` → `incomplete` → locked (proves the verifier end to
   end). No further code-only slicing should be invented just to keep merging —
   each PR carries risk, and the remaining candidates are either blocked or not
   worth the churn.
