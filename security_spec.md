# Tinafix Electronics & Electricals — Firestore Security Specification

## 1. Data Invariants
1. **Zero Public PII Exposure**: Customer names, WhatsApp numbers, countries, and collection addresses live strictly inside `/repairRequests/{requestId}` and `/sellOffers/{offerId}`, which deny all public `get`, `list`, `update`, and `delete` requests.
2. **PII-Free Tracking Separation**: `/tracking/{trackingCode}` uses a cryptographically random 20-character tracking code (`TFX-...`) as its document ID and stores zero personal data. Public users can only `get` a known code, never `list`.
3. **Atomic Tracking Creation**: Public creation of a `/repairRequests/{requestId}` document requires `existsAfter(/databases/$(database)/documents/tracking/$(incoming().trackingCode))` so a request and its public tracking document are written atomically.
4. **Private Customer Photos vs. Public Shop Photos**: All browser-compressed photos (< 200 KB) are stored as standalone `/photos/{photoId}` documents. Public users can only `get` photos where `isPublic == true && ownerCollection == 'products'`, and can only `create` photos where `isPublic == false && ownerCollection in ['repairRequests', 'sellOffers']`.
5. **One-Time Server-Mediated Quote Decision**: Non-admin updates to `/tracking/{trackingCode}` are strictly restricted to transitioning from `status == 'Quoted'` & `quoteDecision == 'pending'` to `approved`/`declined`, touching only `['status', 'quoteDecision', 'updatedAt']` with `updatedAt == request.time`. Terminal locking prevents repeat changes.
6. **Temporal & Schema Strictness**: Every write validates exact key allowlists (`hasAll` + `hasOnly`), string `.size()` bounds, array `.size()` bounds, and server timestamps (`request.time`).
7. **Immutable Notification Audit Logs**: `/notificationLogs/{logId}` is admin-create and admin-read only; updates and deletes are denied to preserve audit integrity.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **PII Scraping on Repair Requests**: Unauthenticated `list` or `get` on `/repairRequests/req-123` -> MUST return `PERMISSION_DENIED`.
2. **PII Scraping on Sell Offers**: Unauthenticated `list` or `get` on `/sellOffers/offer-123` -> MUST return `PERMISSION_DENIED`.
3. **Tracking Enumeration**: Unauthenticated `list` on `/tracking` -> MUST return `PERMISSION_DENIED`.
4. **Private Customer Photo Read**: Unauthenticated `get` on `/photos/cust-photo-1` where `isPublic: false` -> MUST return `PERMISSION_DENIED`.
5. **Public Photo Poisoning**: Unauthenticated `create` on `/photos/fake-prod` with `isPublic: true, ownerCollection: 'products'` -> MUST return `PERMISSION_DENIED`.
6. **Oversized Photo / Denial of Wallet**: Unauthenticated `create` on `/photos/huge-1` with `sizeBytes: 500000` or `dataUrl.size() > 300000` -> MUST return `PERMISSION_DENIED`.
7. **Shadow Field Injection on Repair Create**: Public `create` on `/repairRequests/req-9` including extra field `isAdmin: true` -> MUST return `PERMISSION_DENIED`.
8. **State Shortcutting on Repair Create**: Public `create` on `/repairRequests/req-10` with `status: 'Ready'` or `quoteAmountUsd: 0` -> MUST return `PERMISSION_DENIED`.
9. **Orphaned Repair Without Tracking**: Public `create` on `/repairRequests/req-11` without a matching `/tracking/{trackingCode}` in the same commit -> MUST return `PERMISSION_DENIED`.
10. **Unauthorized Quote Re-Approval / Price Tampering**: Non-admin `update` on `/tracking/TFX-1234567890ABCDEF` modifying `quoteAmountUsd: 1` or updating when `status == 'Received'` -> MUST return `PERMISSION_DENIED`.
11. **Unverified Admin Email Spoof**: Authenticated non-password user claiming `email: 'tateguruinteractive@gmail.com'` with `email_verified: false` writing to `/products/p1` -> MUST return `PERMISSION_DENIED`.
12. **Hidden Service Scraping & Notification Tampering**: Unauthenticated `list` on `/services` without `visible == true` filter, or `delete` on `/notificationLogs/log-1` -> MUST return `PERMISSION_DENIED`.
