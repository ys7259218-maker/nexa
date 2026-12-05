## Phase B B9 — controlled product integration (merged 2026-11-20) — 2026-11-18

- B9 was merged by the owner as `cf707cd` (PR #253 on 2026-11-20) from `codex/phase-b-b9-controlled-product-integration` (source `ee674c7`) under the owner-signed `docs/B9_EXECUTION_INSTRUCTION_DRAFT.md` (SHA-256 `2D52218D713F7E9C21C172621C1D5E50B09453447F8E96F9A335AA62B491B400`, R0–R4 APPROVE). It adds two read-only, content-free views (`app/settings/agent-runtime/[id]/page.tsx`, `app/settings/agent-runtime/approvals/page.tsx`) and the pure projection `lib/agent/b9Console.ts`, with matrix cases `B9-01`…`B9-06`. No migration, dependency, flag flip, pipeline change, deploy or external call; 34 tracked migrations unchanged. Cutover and Stage F remain separate owner gates; outbound WhatsApp stays off.

## Phase B B8 merged — 2026-11-17

- B8 (Evaluation, Observability & Reliability) was merged by the owner into `main` as `ae57842` (PR #251; source `89ac436`, base `c7304bf`). Verification at that tree: `npm run check` exit 0, 1045/1045 unit tests, `eval:agent` 6/6, `check:agent-matrix` 70 cases, 34 tracked migrations, zero new dependencies. No migration was applied to a hosted project and no deploy was performed. Agent flags stay off/false/mock. B9 was merged as `cf707cd` (PR #253); Stage F resolution and cutover remain separate owner gates; outbound WhatsApp stays off pending Meta verification.

## Pipeline re-verified, bot knowledge filled, Meta verification in process (2026-10-08)

- Three production inbound text messages produced AI drafts in ~2-3s, were approved by the owner, and all advanced to `delivered` with a real `wa_message_id`; every row ended with `send_claim_issued_at = null`, so no claim was retained. Non-text inbound (empty `unsupported` body) correctly produced no draft.
- `knowledge_notes` for the live employee now carries the product, the human-approval promise, the support address and three plans (Starter `Rs999`, Growth `Rs2499`, Pro `Rs4999`, 20% off the first 10 customers) plus anti-hallucination and no-markdown rules, at 491/500 chars because `lib/employeeSandbox.ts` bounds the AI context to 500. Structured `knowledge_entries` remains unused (`KNOWLEDGE_V0_ENABLED=false`; the write trigger rejects service-role inserts).
- Owner obtained UDYAM `UDYAM-UP-02-0130790`, submitted Meta business verification (`In process`), and repointed Privacy Policy, Terms of Service, data-deletion callback and App domains to `nexaaicom.website`. Remaining owner-only gates: verification approval, then the app Live/Publish toggle. `WHATSAPP_VERIFY_TOKEN` rotation deferred — it must change on Meta's webhook config and Vercel in the same step. **1052** unit tests.

## Production outbound finalizer repaired + first end-to-end send confirmed (2026-10-06)

- Production (`nkxhlugrprdtqyqcahfx`) still ran the pre-repair `finalize_outbound_message_send`, whose stored body used the invalid `pg_catalog.coalesce(...)` qualifier; the UPDATE throws on execution, so every approved send reached Meta but returned `persist_failed` and kept its claim. The exact tracked `20260928000000_outbound_finalize_coalesce_fix.sql` body was recreated on production through the dashboard SQL editor (plain `coalesce`, `security invoker`, empty search path, execute only for `service_role`); postflight read-back confirms the invalid qualifier is gone and privileges are unchanged. This is a function-body fix, not recorded in production's migration history (still 24).
- First live end-to-end send confirmed the same day (UTC): inbound `hello` 17:26:56 → AI draft 17:26:58 → owner approved → row `sent`, then advanced to `read` by Meta's status webhook, with no retained claim.
- `components/ai/WhatsAppSetup.tsx` no longer hardcodes "Outbound sending blocked by Meta"; it takes an `outboundEnabled` prop (from `WHATSAPP_OUTBOUND_ENABLED` via `app/ai-employees/[id]/page.tsx`) and shows the real state, and the UI contract test is updated. **693** unit tests.

## Operator delivery confirmation for an unrecorded send (2026-10-06)

- A successful approval can land in `persist_failed` when Meta accepts the message but the status write fails; the held claim then made the row look like a pending draft, and approving it again would duplicate a customer message. `confirmDraftDelivered` (`lib/server/draftSender.ts`) plus `POST /api/outbound/draft/confirm-delivery` finalize the held claim with a null wamid so the row becomes `sent`; the send button offers this next to "Nothing arrived — release claim" when approve returns `already_claimed` or `persist_failed`. 4 tests added. **693** unit tests after CI.

## Outbound Graph calls are signed with appsecret_proof (2026-10-06)

- With **Require App Secret** enabled, every outbound send failed at Graph with code 100 (`API calls from the server require an appsecret_proof argument`) and the transport reported an ambiguous error, so the draft kept its claim. `lib/outbound/whatsappSender.ts` now signs the messages URL with `HMAC-SHA256(app_secret, access_token)` as `?appsecret_proof=`, and `WHATSAPP_APP_SECRET` is required by `isOutboundSendReady` so a missing secret fails closed as `not_ready`. Verified live against Graph v25.0 (signed GET/POST accepted, unsigned rejected). **689** unit tests after CI.

## Outbound stuck-claim operator recovery (2026-10-06)

- A send claim retained after an ambiguous transport error (kept on purpose so approvals can never double-send) had no operator release, which left a draft permanently blocked at `already_claimed`. New `releaseStuckSendClaim` in `lib/server/draftSender.ts` plus `POST /api/outbound/draft/release` release it only for the authenticated owning session, only when a claim is actually present, and only after the claim is older than 60s; the route requires `confirmNotDelivered: true` so an operator first verifies on WhatsApp that nothing arrived. The send button shows "Release stuck claim" only when approve returns `already_claimed`. 4 tests added. **689** unit tests after CI.

## Public landing page + verifiable domain (2026-10-04)

- The production home page is now a public landing page (no login wall) that describes DEXYBOR AI, names the `calendar.events.owned` scope, explains how Google Calendar data is used, and links Privacy Policy, Terms, and Data Deletion. Onboarding moved to `/welcome`.
- The privacy policy now discloses Google Calendar data collection, the single scope, consent and revocation, encrypted server-side storage, and no third-party sharing.
- `nexaaicom.website` is attached to the Vercel production project (apex `A 76.76.21.21`, `www CNAME cname.vercel-dns.com`) because Google cannot ownership-verify a `*.vercel.app` home page. Remaining: Search Console ownership verification, repointing the OAuth branding fields to the new domain, and resubmission. 1 test added. **679** unit tests after CI.

## Real-AI providers enabled fail-closed (2026-10-04)

- The production/preview preflight (`lib/deployPreflight.ts`) permits `AI_PROVIDER=openai` (needs `OPENAI_API_KEY` + `OPENAI_MODEL`) and `AI_PROVIDER=openai-compatible` (needs `AI_API_KEY` + `AI_MODEL` + a credential-free HTTPS `AI_BASE_URL`); all other non-`mock` values stay rejected and incomplete config falls back to the deterministic mock via `lib/server/aiProvider.ts`. New `lib/ai/openAICompatibleProvider.ts` supports free tiers (Groq, Google Gemini OpenAI-compat). 8 tests added. **678** unit tests after CI. Code-only; no key set until the owner supplies one.

## Staging-only Google Calendar OAuth connect flow implemented (2026-09-27)

- Additive canonical migration `20260927000000_calendar_oauth_connections.sql` (tracked **25th**, followed by the outbound finalizer repair migration) creates `public.calendar_oauth_connections` (workspace-unique; AES-256-GCM encrypted tokens; RLS select-only for owner/admin via `workspace_has_role`; `calendar_id` optional with no default — never `primary`; PR #218's explicit `primary` alias rejection guard is merged on `main`). The owner applied it to staging through the dashboard; a direct catalog query confirms the table exists. The staging migration history does not contain the canonical entry, so replay parity remains open. Production has 24 recorded migrations and this table is absent.
- Staging-only OAuth flow, scope **only** `calendar.events.owned` (never `calendarList.list`, no auto calendar id; a dedicated staging test-calendar id is configured after consent via service-role-only write): `GET /api/integrations/google-calendar/connect` (PKCE S256), `GET …/callback` (constant-time state check → encrypted server-only token store), `POST …/configure`, `POST …/disconnect`, `GET …/status`. Exposed only under the staging gate (`GOOGLE_CALENDAR_STAGING_ENABLED=true` + staging-ref pin + `VERCEL_ENV !== "production"`); POSTs same-origin only; token writes server-only (`lib/supabase/service.ts`). The redirect URI is built from the host receiving `/connect`; the owner registered the PR Preview host `https://nexa-staging-e97cptb4i-skld.vercel.app/api/integrations/google-calendar/callback`. Any other Preview host needs its exact callback URI registered separately.
- The owner created a staging OAuth client. An earlier READY Preview at head `ea893e6` returned app-level gate-off `404 {"error":"not_found"}` from `/connect` because effective Preview setup was incomplete. Under the owner's staging setup approval, the designated provider executor added staging Supabase URL/publishable key and a newly generated sensitive staging token key to `nexa-staging` Preview only. Independent value-free metadata now confirms six required Preview names. Fresh READY Preview `dpl_bz9ESE1hC9NWKoXMMb73rqyEUAbZ` returned unauthenticated `401 {"error":"unauthenticated"}` at `/connect` on 2026-09-27 20:15 UTC: the gate reaches auth, but authenticated OAuth, Google callback registration for this new host, token decryption, and real calendar use remain unverified. No connection or event is evidenced. The staging token-key escrow is not independently verified. Production/WhatsApp/outbound stay off. See `docs/GOOGLE_CALENDAR_OAUTH_STAGING.md`.

## Booking ledger applied + live adapter proof on staging (2026-09-27)

- Canonical additive migration `docs/schema-proposals/appointment_booking_ledger_v1.sql` (reviewed at `274daeb`, SHA256 `1D50…EA0D`, fail-closed guard + explicit transaction) applied to staging `vbizuxxgjlwqotuegskq` by dashboard: `appointment_booking_approvals` + `appointment_booking_attempts` both now exist with RLS, owner/admin-only reads, verified-insert approval policy, server-write-only attempts.
- Live bug found and fixed by the gated run: the executor rejected real PostgREST microsecond `timestamptz` values (`explicitTimestamp` only allowed 1–3 fractional digits → `invalid_authorization`). Widened to 1–6 digits in `lib/actions/appointmentBooking.ts` + `lib/booking/sandboxCalendarProvider.ts`; regression test added.
- `npm run test:integration:booking-ledger-run` against staging: **2/2 PASS** — real server-only `createAppointmentBookingLedger` + trusted authorization claimed, confirmed via `SandboxCalendarProvider` (no external calendar/outbound), idempotent replay reused the stored booking, direct authenticated ledger write denied by RLS, fixture rows deleted in cleanup (verified: ledger/queue tables back to 0 rows, zero `nexa-staging-fixture` residue). **642** unit tests after CI.
- `test:integration:reconcile-history`: 1 pass + 1 skip — still gated until the Step-4 snapshot table is created (tokenless path in `docs/APPOINTMENT_BOOKING_STAGING_FIXTURE.md`).
- Untouched: production, Vercel, WhatsApp/outbound, Google Calendar OAuth.

## CI green (PR #215) + gated live-adapter runner + migration-history method (2026-09-25)

- Draft PR #215 (`codex/appointment-integration-v1` -> main, head `290225b`) checks all green: lint/typecheck/test/build 641, tracked-secret guard, dependency audit, Vercel preview. No merge, no production change.
- Read-only migration-history reconcile method check: `supabase_migrations.schema_migrations` is NOT exposed to PostgREST on staging (406 via service-role), so canonical history reconciliation still requires a valid management token; the local `SUPABASE_ACCESS_TOKEN` stays revoked (401). A staging-only snapshot route now clears this tokenlessly: `docs/APPOINTMENT_BOOKING_STAGING_FIXTURE.md` Step 4 (read-only) + `npm run test:integration:reconcile-history` (gated, skip-branch live-verified). This release blocker remains documented, not cleared.
- New **gated live-adapter runner** `npm run test:integration:booking-ledger-run` runs the REAL server-only booking adapter against staging once the booking ledger schema + fixture chain are applied (sandbox provider, no outbound; deletes all fixture rows). Its skip-branch was live-verified against staging today, so it fails closed until unblocked. Fixture seed SQL is now single-placeholder (auto-derives owner/workspace). See `docs/APPOINTMENT_BOOKING_STAGING_FIXTURE.md`. **641** unit tests after CI.

## Booking ledger schema reconcile — live staging evidence (2026-09-25)

- Read-only reconcile against real staging (`vbizuxxgjlwqotuegskq`): review-queue tables + invoker view present/readable (empty); booking ledger tables absent and writes fail closed. **641** unit tests after CI. No booking schema apply, real booking, outbound or production change. See `docs/APPOINTMENT_BOOKING_STAGING_RECONCILE.md`.

## Sandbox calendar provider + booking E2E flow (2026-09-25)

- Adds the one calendar-provider abstraction (`lib/booking/calendarProvider.ts` + deterministic in-memory `SandboxCalendarProvider`) with cancel/reschedule lifecycle, idempotency retention, no credential/network surface, plus a sandbox E2E booking flow (request -> customer confirmation -> owner approval -> calendar event -> ledger confirmed) covering duplicate replay, outage/retry, rejection, in-progress/conflict, cancel and reschedule. Sixteen new tests; integration branch `codex/appointment-integration-v1` at head cd7deff. No real calendar, authenticated staging run, booking, outbound or production change. See `docs/APPOINTMENT_SANDBOX_CALENDAR_PROVIDER.md`.

## Trusted booking loader + server-only ledger adapter (2026-09-25)

- Adds a server-only DB adapter that derives booking authorization from authenticated/RLS-scoped approval, review, decision and customer-confirmation records; browser/model fields cannot supply booking facts. Privileged ledger writes are scoped to exact workspace/review/approval/idempotency key and current claim state. Four contract tests added; expected 625 unit tests after CI. No schema apply, calendar provider, runtime route, real booking, outbound or production change. See `docs/APPOINTMENT_BOOKING_DB_ADAPTER.md`.

## Booking approval + ledger schema contract (2026-09-25)

- Proposal-only schema adds a separate owner/admin booking approval tied to a distinct inbound customer-confirmation message, while booking attempts remain authenticated-read-only and server-write-only. Staging BEGIN/ROLLBACK proof passed owner approval, foreign-workspace isolation, and direct authenticated booking-ledger write denial; zero permanent DDL/data. One schema-contract test added; expected 625 unit tests after CI. See `docs/APPOINTMENT_BOOKING_LEDGER_PROOF.md`.

## Booking execution boundary — provider-safe core (2026-09-25)

- Provider-agnostic booking execution boundary added with ten deterministic tests. **641** unit tests after CI (16 new sandbox calendar-provider/E2E-flow tests bring the runner total from 625 to 641). It cannot be called from production yet and has no real calendar provider or booking-ledger adapter. Human/customer authorization, idempotency and provider-result checks are mandatory before any future side effect. No actual booking or outbound. See `docs/APPOINTMENT_BOOKING_BOUNDARY.md`.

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

## Staging-only appointment review API route — disabled by default (2026-09-24)

- `codex/appointment-review-staging-route-v1` adds a gated authenticated `POST /api/appointment-reviews` endpoint and four tests (**579** expected; CI pending). Gate requires both explicit `APPOINTMENT_REVIEW_STAGING_ENABLED=true` and the exact staging-test Supabase URL. Flag has not been enabled; no live HTTP request, production action, real booking, or outbound customer send has been executed.

## Appointment review queue — staging-only database proof (2026-09-24)

- Supabase staging-test (`vbizuxxgjlwqotuegskq`) now contains the `appointment_review_requests` table from staging-only migration version `20260924172517`. Synthetic two-workspace RLS/idempotency tests passed and rolled back with zero test records; details: `docs/APPOINTMENT_REVIEW_STAGING_PROOF.md`. Production remains unchanged at 24 canonical migrations. **Do not apply staging's experimental migration to production** or claim booking is implemented; reconcile its differing migration history and review a canonical migration first. This branch expects **575** unit tests; CI pending.

## Pending appointment queue schema proposal — not deployed (2026-09-24)

- `codex/appointment-review-schema-contract-v1` adds a proposed SQL contract and two static tests (**575** expected, CI pending). SQL remains under `docs/`, not the canonical migration chain, and has not been applied to staging/production; the live queue is still unavailable.

## Appointment write-boundary hardening — not released (2026-09-24)

- `codex/appointment-adapter-write-auth-v1` adds independent write-side actor/inbound ownership checks and two tests. **573** tests expected, pending CI; no migration applied or real booking performed.

## Proposed Supabase appointment review adapter — NOT deployed (2026-09-24)

- The `codex/appointment-supabase-adapter-v1` branch expects **571** unit tests, pending CI. Staging is healthy but no `appointment_review_requests` table or migration has been applied. The adapter is not wired to any route and cannot save requests in the current database; no booking or outbound send exists.

## Stacked appointment-review workflow branch — not released (2026-09-24)

- `codex/appointment-review-workflow-v1` expects **565** unit tests after adding six fail-closed orchestration tests. CI verification pending. This branch supplies a repository contract and orchestrator only; it does **not** implement database persistence or bookings and is not merged or deployed as a release.

## Proposed action-boundary branch — not released (2026-09-24)

- `codex/action-proposal-boundary-v1` registers five additional safety checks: **559** unit tests expected on the branch, pending GitHub CI verification. The 554-test closed-beta production checkpoint below remains the verified `main` result. This branch does not book appointments, send messages, or activate AI.

# DEXYBOR — Go-Live Runbook (Free-Tier First)

> **Verified closed-beta production checkpoint (2026-09-22):**
> - `main` includes the production-readiness reconciliation from PR #193; its exact reviewed head passed the repository gates with **554** unit tests, GitHub CI, all PR Vercel checks, and zero audit vulnerabilities.
> - The dedicated production Supabase project `nkxhlugrprdtqyqcahfx` had all canonical migrations applied **24/24** at the 2026-09-22 checkpoint; production RLS integration passed **14/14** and synthetic issue-report residue is zero. This branch's repo chain now tracks **34**; the newest migration is now `20261116010000_agent_browser_sessions_b7.sql` (34 migrations in the chain; hosted production still has 24). The preceding outbound finalizer repair and new OAuth column-privilege repair are not hosted-applied.
> - The canonical production aliases `nexa-skld.vercel.app` and `nexa-beryl-gamma.vercel.app` resolve to a READY deployment of the reviewed `main`; health and public safe-route smoke passed with no runtime errors in the verification window. The immediately preceding healthy Git-integrated production deployment remains the rollback target.
> - The production backup completed a full local Postgres 17 restore drill with migration, selected-row, auth-user, table, policy, RLS, and trigger parity. The recovery bundle was checksummed, encrypted with an owner-held passphrase, decrypt-tested, verified again, and placed off-device without uploading plaintext. See `docs/RECOVERY_RUNBOOK.md`.
> - The production-build guard remains enforced. `AI_PROVIDER=mock`, `WHATSAPP_OUTBOUND_ENABLED=false`, and every rollout/beta/outbound flag remain fail-closed. Real AI and WhatsApp activation are optional owner-gated phases, not missing closed-beta release gates.
## Owner go-live approval — 2026-09-14

The owner gave full go-live approval intent on 2026-09-14. **This record is not itself
release approval or production-readiness evidence.** It creates no provider state, does
not satisfy the production-readiness guard, and does not substitute for the owner-gated
provider actions below. Until those complete, a Vercel production build still fails
closed at `next.config.ts`.

Production-readiness status and remaining actions:

1. **Provisioned** the dedicated production Supabase project `nkxhlugrprdtqyqcahfx`; the guard still rejects the staging project as a production target.
2. **Set and verified** the production build signal and fail-closed values without exposing secret values.
3. **Migration status:** Apply the 26 canonical migrations in order on a fresh restore. Existing production had the first 24 at the 2026-09-22 checkpoint; the staging-only Calendar OAuth migration (25th) and the outbound finalizer repair migration (26th) are not applied there. Their hosted rollout needs a separately reviewed decision, followed by fresh migration-history, RLS, and integration verification. The earlier 14/14 integration result does not cover these two migrations.
4. **Executed and recorded** the backup/restore drill plus encrypted off-device recovery verification.
5. **Deployed, smoked, and promoted** the reviewed candidate while retaining a healthy rollback deployment.

Remaining optional owner-gated phases are real OpenAI enablement, Meta WhatsApp registration/outbound testing, SMTP/custom email delivery, and any paid-plan or destructive recovery decision.

> Decision (2026-09-06): **stay on free plans.** No paid plan is required to run the
> app. This runbook gets a real deployment live on Vercel Hobby + Supabase Free, and
> flags the exact points where a paid step *may* be needed later (and what not to
> buy until then).
>
> Repo state: `main` @ `cf70cdc`, 310+ unit tests green, CI green, deploy proven.

---

## 0. Accounts you already need (all free)
- GitHub (repo owner) — done
- Vercel (Hobby) — done (deploys already green)
- Supabase Free project — **not created yet**
- Meta Developer app + WhatsApp Business profile — **not created yet**
- OpenAI — **only when AI replies go live** (not now)
- Sentry (free tier) — optional now

---

## 1. Supabase Free — database + RLS

1. Create a free project. Note: **free tier auto-pauses a project after 7 days of no
   activity**; hit the dashboard or an endpoint weekly or expect a cold start.
2. Apply migrations **in the exact filename order** of `supabase/migrations/`
   (newest file = `20260905120000_outbound_sent_status.sql`). Two options:
   - **supabase CLI**: `supabase link --project-ref <ref> && supabase db push`, or
   - paste each `.sql` file into the SQL Editor in order.
3. Enable RLS — all migration files already `enable row level security`; do not skip.
4. Copy these into the project env (see `.env.example`):
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (browser-safe)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, WhatsApp processor + outbound)
5. Verify RLS with the repo's integration test:
   `npm run test:integration` (`tests/integration/rlsCrud.test.ts`).

## 2. Vercel Hobby — app hosting

1. Import the repo, set the **same env vars** from step 1. Checkbox: "Production + preview".
2. Deploy. Expected Hobby quirks (not failures):
   - **Deployment rate-limit** when too many deploys in a short window → next deploy
     retries in ~24h. This is why we merge rarely and batched.
   - Build minutes are capped; keep big builds infrequent.
3. Pre-flight + smoke that gate merges are wired into CI already; local equivalents:
   `npm run preflight:preview` and (after a prod deploy) `npm run smoke:deployment`.

## 3. Meta WhatsApp — inbound (free)

1. Create a Meta developer app → add the **WhatsApp** product → get your WABA +
   a phone number + a test/registered number.
2. Webhook config:
   - URL: `https://<your-app>.vercel.app/api/whatsapp/webhook`
   - Verify token: your `WHATSAPP_VERIFY_TOKEN` (random high-entropy string)
   - Subscribe to fields: `messages` and `message_template_status_update` (optional).
3. Env: `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN` (system user token),
   `WHATSAPP_PHONE_NUMBER_ID`, keep `WA_MESSAGE_RETRY_SECRET` empty unless you want
   the internal retry endpoint.
4. Verify inbound: use Meta's sandbox "send message" to your phone → message appears
   in `/conversations` as a stored inbound row. **No paid step.**

## 4. AI replies — free vs paid (the honest part)

- Current: `AI_PROVIDER=mock` → drafts from mock provider. **Free.**
- To get **real drafts**: set `AI_PROVIDER=openai`, `OPENAI_API_KEY`, `OPENAI_MODEL`.
  - → **This is where a paid OpenAI credit is required** (no free tier; ~$5 minimum,
    `gpt-4o-mini` is cheap). **Do not buy until you want real AI drafting.**
- Safety: `npm run eval:ai:safety` runs offline safety evals before trusting drafts.

## 5. Outbound — human-approved sends (mostly free)

1. Set `WHATSAPP_OUTBOUND_ENABLED=true` + outbound env (access token, phone id).
   Drafts in `/conversations` get the **Approve & send** button.
2. Meta billing on the Cloud API:
   - **Within the 24h customer-service window → free-form sends are FREE.**
   - **Out of window / template / marketing → per-message charge.** Do not enable
     template sends until you accept that cost (see Paid triggers).
3. Controlled test: approve one draft against a number you own inside the 24h
   window, watch `messages.status` become `sent`, then `delivered`/`read`.
4. We already enforce: ownership, E.164, opt-out, human-takeover, and the 24h window
   (fail-closed) in `lib/server/draftSender.ts` — nothing else needed.

## 6. Monitoring (free tier)

- `NEXT_PUBLIC_SENTRY_DSN` → Sentry free tier (~5k errors/month). Optional, set when
  you want error visibility.
- Audit/issue-report/team features: enable each flag **only after** the corresponding
  migration is applied and its dedicated RLS checks pass (each flag's meaning is
  documented in `.env.example`).

---

## 7. Free-tier gotchas (read before go-live)

| Gotcha | Consequence | Workaround |
|---|---|---|
| Supabase free project pauses after 7 days idle | App can't query until woken (SQL editor/`supabase db push` dropdown, or a weekly ping) | Weekly ping endpoint |
| Vercel Hobby deploy rate-limit | Some deploys wait ~24h | Batch merges (we already do) |
| OpenAI has **no** free tier | Real AI drafts need a paid credit | Keep `AI_PROVIDER=mock` until ready |
| WhatsApp template/marketing sends are billed | Small per-message cost | Free-form window sends only, until approved |
| Single-region (Vercel/Supabase) | Not multi-region "global" | Accept for MVP; re-tune at scale |

---

## 8. Paid triggers — when to tell the owner to buy

These are loud, explicit signals — do NOT buy anything until one of these actually
happens:

1. **Real AI drafting wanted** → OpenAI credit (~$5+). (Or keep mock forever.)
2. **WhatsApp out-of-window/template sends wanted** → accept per-message billing.
3. **Deploy rate-limit blocking work** → consider Vercel Pro (only if it hurts).

> Owner's standing instruction: when a paid step genuinely becomes necessary, flag it
> clearly first. Free-tier operation continues until that explicit signal.

---

## 9. Pre-go-live checklist (what being "ready" means)

- [x] Supabase production project created and the first 24 canonical migrations applied in order at the recorded checkpoint
- [ ] Review production disposition of the OAuth (25th) and outbound finalizer repair (26th) migrations before claiming the full tracked chain is applied
- [x] `npm run test:integration` (RLS) passed 14/14 against production
- [x] Vercel production environment guarded, candidate smoke passed, and production deploy is green
- [x] Backup restored locally, checksums verified, and encrypted off-device recovery copy decrypt-tested
- [ ] Meta WhatsApp: webhook verified, inbound appears in `/conversations`
- [ ] (Optional real drafts) OpenAI set + offline safety evals pass
- [ ] Outbound enabled only during a controlled known-number test; status `sent`→`delivered` confirmed
- [ ] Sentry DSN set (free) + one manual error check
- [ ] Free-tier gotcha notes handed to whoever operates the account
