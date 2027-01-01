# Studio / Activador: candidate device assurance (2027-01-01)

## Status
Candidate only. No production migration, real login, factor enrollment, device revocation, physical TAG activation, or data extraction occurred. Supabase production schema/function definitions were consulted read-only. No payments, no new services, no changes to the separate Mesa QA project.

## Design
- Existing accounts without verified TOTP keep the existing account, PIN, pairing and device resume routes. Once a verified TOTP exists, an old credential or existing workshop session cannot grant access without device assurance.
- After GoTrue validates the account JWT and its live AAL2 session, the workshop service associates a **new** device with the Auth session and the verified TOTP factor. Trust is capped at 30 days and the Auth session expiry. A re-login reissues a device credential through the existing account route; resume/PIN do not extend the trust window.
- Auth session revocation, loss of the linked verified factor, expiration, or device revocation deny assurance server-side on each guarded operation. Previously MFA-backed devices do not revert to legacy mode if the last factor is removed. Accounts with no verified MFA still retain the existing legacy route; onboarding MFA is a separate prerequisite for owner protection.
- Existing session creation additionally has a DB trigger that checks owner/device association, rechecks assurance, and bounds expiry. Session TTL returned to the client reflects the actual bound.
- Pairing remains a 15-minute, single-use code. A new code inherits the issuing device's trust and session, must be redeemed while both remain valid, and cannot extend that trust. Consumption and new device insertion are atomic. Pre-existing pairing codes remain valid only for accounts without verified TOTP.
- Direct PIN login and activation RPCs, bulk, session activation, change PIN, handoff, personal card administration and Loyalty administration consult the same assurance. Public card access/claim/login/status paths are not made workshop-admin-only.
- Activator does not expose cached inventory before server confirmation on a new launch. If assurance is expired, it shows a reauthorization panel with the existing pairing input and link back to Studio. It clears expired **session tokens**, not inventory, physical TAGs, pending activation records or actual customer records. An installed Activator can be linked again using a freshly generated code.
- Backend and UI must be released together. Existing persistent browser data and bearer device credentials are not encrypted at rest by this change; a stolen active credential could still be used inside a valid trust window. Future work: review browser cache minimization and design device-bound credentials and account recovery before stronger enforcement.

## Rollout gates (all pending)
1. Confirm latest live function definitions match the reviewed definitions, grants and schema. Test the migrations and **all three Edge functions** together in a dedicated isolated environment with synthetic users (not Mesa QA, not production). Ensure GoTrue TOTP verification actually provides AAL2 and the linked factor/session. No raw secrets in logs.
2. Confirm old account/password, PIN, existing pairing, new MFA setup, fresh paired Activator, session expiry and revocation on a synthetic client. Confirm the genuine login, wrong code, cancel, expiry, new pairing, recovery of an interrupted activation and legacy/public card flows. Test physical iPhone XR and installed desktop app. Do not enroll the live owner until successful recovery and a second working access path are available.
3. Confirm the authenticated-scope RPC ACLs and session cap, Deno runtime deployment and Edge/API cross-service integration. A local Node syntax/VM test is not an Edge runtime test.
4. Roll out verified migration, Edge endpoints, Studio and Activator build in a coordinated window **before** enabling verified MFA for real owner. Keep a rollback plan that retains records and does not silently bypass enrolled MFA. Do not remove legacy paths or change actual device registrations without the owner's approval.
5. Complete the separate Office privacy candidate gates and first encrypted backup/restoration; no public certification implied.

Only two active Supabase projects are currently in the connected Dev Pyme organization: production and Mesa QA. Neither was modified by this continuation. Hosted independent QA is not proven available at zero additional cost; local PGlite with synthetic rows and browser/Edge mocks was used instead. 

### Browser cache scope
Activator now reads its private cached inventory only after validated resume; new cache records carry the verified owner scope (legacy fallback: device scope) and cannot be shown to a different verified owner. Responses from a previous owner are ignored if ownership changes mid-request. Legacy unscoped browser data is left intact, not silently attributed to another account. The five recent activations are recovered where the server confirms the same card and exact activation request ID. The app still uses scoped cached inventory immediately after verified resume while fresh inventory syncs, and it preserves the pending activation marker. Browser cache encryption and auditing other installed-app caches remain separate work.

### Local evidence
- Targeted run: 18/18 passing (PGlite account and device assurance, Node 24 Edge handler tests, Chromium Studio MFA and Activator reauthorization/isolation tests).
- Red/green reproduced old credential PIN bypass, stale cache display before authorization, and unscoped cache display after a new owner signs in. Existing verified-owner cached inventory remains available during fresh sync.
- A broader legacy Studio regression run also reproduced failures in its older print controls, scanner and profile/template fixtures. The candidate is **not** production-ready merely because the security-specific suite passes. Validate complete repo assets, remaining legacy tests and physical device flows before release.
