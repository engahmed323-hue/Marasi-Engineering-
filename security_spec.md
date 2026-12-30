# Security Specification — Marasi Engineering RFQ Sync

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied for both read and write.
2. **PII Isolation on `/rfq_quotes/{quoteId}`**: Customer contact details (`companyName`, `contactName`, `phone`, `email`, `address`, `notes`) are strictly readable, listable, updatable, and deletable ONLY by verified admins (`eng.ahmed323@gmail.com` with `email_verified == true`, or a UID in `/admins/{uid}`). Unauthenticated or non-admin users may ONLY `create` a fresh pending RFQ.
3. **Strict Client Submission Integrity**: Public creates must set `id == quoteId`, `status == 'pending'`, `source == 'client'`, `subtotal == 0`, `createdAt == request.time`, `updatedAt == request.time`, bounded `items` (1–50 items), and contain zero shadow/extra keys.
4. **Immutability & Temporal Integrity**: `createdAt` and `id` cannot be mutated during admin updates. `updatedAt` must always equal `request.time`.
5. **Single Public Settings Document**: Only `/site_settings/company` supports public `get` (no `list`). Writes are restricted strictly to verified admins and bounded in size. No base64 images are stored in Firestore.
6. **Zero Self-Assigned Privileges**: `/admins/{userId}` forbids all client writes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on RFQ Create**: Adding `isApproved: true` or `adminNote: "free"` to `/rfq_quotes/q-evil1` -> MUST FAIL (`hasOnly`).
2. **Forged Status on RFQ Create**: Submitting `status: "priced"` or `status: "sent"` from a public client -> MUST FAIL.
3. **Forged Source on RFQ Create**: Submitting `source: "admin"` from a public client -> MUST FAIL.
4. **Price Tampering on RFQ Create**: Submitting `subtotal: 5000` from a public client -> MUST FAIL.
5. **Client Timestamp Forgery**: Setting `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> MUST FAIL.
6. **ID Poisoning Attack**: Writing to `/rfq_quotes/bad id!@#` or a 200-char ID -> MUST FAIL (`isValidId`).
7. **Mismatched Document ID**: Writing doc with `id: "q-other"` to `/rfq_quotes/q-123` -> MUST FAIL.
8. **Unbounded Array Flood**: Submitting 51 line items in `items` -> MUST FAIL (`items.size() <= 50`).
9. **Spoofed Unverified Admin Email**: Authenticated token with `email: "eng.ahmed323@gmail.com"` and `email_verified: false` reading `/rfq_quotes` -> MUST FAIL.
10. **Non-Admin PII Scrape**: Unauthenticated or non-admin authenticated user executing `get` or `list` on `/rfq_quotes` -> MUST FAIL.
11. **Public Settings List / Unauthorized Write**: Non-admin attempting `list` on `/site_settings` or `update` on `/site_settings/company` -> MUST FAIL.
12. **Self-Privilege Escalation**: Non-admin attempting `setDoc` on `/admins/{ownUid}` -> MUST FAIL.

## 3. Red Team Verification Checklist
- [x] Shadow update blocked by `keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.
- [x] Email spoofing blocked by `request.auth.token.email_verified == true`.
- [x] PII blanket reads blocked: `/rfq_quotes` allows `get`/`list` strictly for `isAdmin()`.
- [x] Query trust eliminated: no `allow list` delegates filtering to the client.
- [x] Value poisoning blocked: `isValidRfqQuote` and `isValidSiteSettings` wrap every write and check types and `.size()` bounds.
- [x] Terminal state / admin override enforced: only `isAdmin()` may transition quote status beyond `pending`.
