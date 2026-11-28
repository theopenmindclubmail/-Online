# Ψηφιακή Αγορά — Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unmapped Firestore path is denied for both read and write.
2. **Curated Read-Only Catalog**: Client SDKs cannot create, update, or delete records in `philosophers`, `philosopher_works`, `corpus_chunks`, or `test/connection`. All client mutations return `PERMISSION_DENIED`.
3. **Path Variable Hardening**: Single-document `get` access requires `isValidId(docId)` (`^[a-zA-Z0-9_-]+$`, max length 128).
4. **Query Boundary Enforcement**: Collection `list` queries on `philosophers`, `philosopher_works`, and `corpus_chunks` enforce structural document invariants via `resource.data` (non-empty validated IDs/slugs and copyright-safe `pdf_url == null` invariant on restricted works).
5. **Copyright URL Isolation**: Restricted works (`license_status == 'copyrighted_restricted'` or `is_downloadable == false`) never store or expose a non-null `pdf_url` in Firestore or `/api/philosophers` payloads.
6. **Zero PII Exposure in Public Catalog**: The public archive catalog contains zero user PII.
7. **Owner-Only Private Member Profile (`/users/{userId}`)**: Requires `request.auth != null && request.auth.token.email_verified == true && request.auth.uid == userId`, strict `hasAll`/`hasOnly` keys, immutable `uid`/`createdAt`, `request.time` timestamp validation, and `list`/`delete` disabled.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Client `create` on `/philosophers/sokratis` with valid philosopher schema -> DENIED (client writes forbidden).
2. Client `update` on `/philosophers/sokratis` changing `summary_el` -> DENIED.
3. Client `delete` on `/philosophers/sokratis` -> DENIED.
4. Client `create` on `/philosopher_works/sokratis-work-3` setting `is_downloadable: true` and `pdf_url: "https://leak.example/book.pdf"` -> DENIED.
5. Client `update` on `/philosopher_works/sokratis-work-3` attempting shadow field injection `ghost_admin: true` -> DENIED.
6. Client `create` on `/corpus_chunks/chunk-x` injecting 1MB junk payload -> DENIED.
7. Client `get` on `/philosophers/` with malformed 1.5KB ID string -> DENIED (`isValidId` rejects `size() > 128`).
8. Client `get` on `/philosopher_works/bad$id!with*chars` -> DENIED (`isValidId` regex mismatch).
9. Client `read` or `write` on `/users/otherUser` when authenticated as `attacker` -> DENIED (`isOwner` + `list: if false`).
10. Client `create` on `/users/myUid` injecting shadow field `role: 'admin'` or forged `createdAt` -> DENIED (`hasOnly` + `request.time`).
11. Client `list` on `/test` or `/users` -> DENIED.
12. Client `update` on `/corpus_chunks/sokratis-c1` with invalid `passage_ref` -> DENIED.
