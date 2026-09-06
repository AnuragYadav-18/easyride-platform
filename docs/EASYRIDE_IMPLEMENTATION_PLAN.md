# EasyRide — Master Implementation Plan

> This document is the execution baseline for the EasyRide platform. Existing repository implementations must be verified before adding duplicate work. A phase is considered complete only when its backend, frontend, tests, security checks, and CI verification satisfy the phase exit criteria.

## Execution Rules

1. Preserve existing working UI and business behavior unless a change is required by the backend contract or security model.
2. Never trust client-controlled ownership, status, rating, price, or role fields.
3. Make changes incrementally and verify after each meaningful module.
4. Do not delete legacy localStorage data until the corresponding backend flow is verified and all consumers are migrated.
5. No force-push, history rewrite, or automatic merge to `main`.
6. CI must be green before a completed phase is marked complete.

## Phase 1 — Foundation

### Backend
- Verify Spring Boot package structure: controller, service, repository, dto, entity, exception, config.
- Verify environment-based DB/JWT/CORS configuration.
- Verify consistent API error handling.
- Verify Bean Validation on DTOs.
- Remove only confirmed unused Maven dependencies.

### Frontend
- Verify React/Vite routing.
- Verify central API client and environment-based API URL.
- Verify authentication context and protected routes.

### Exit criteria
- Naming, package, DTO, API, validation, and testing conventions are documented and followed.

## Phase 2 — Authentication & Authorization

### Backend
- Registration, login, current-user, profile, password handling.
- JWT generation, validation, expiration, and authentication filter.
- Role-based access for USER, MID_ADMIN, SUPER_ADMIN.
- BCrypt password hashing.
- Blocked-account enforcement.

### Frontend
- Login/register integration.
- Auth context and role handling.
- Token expiry handling.

### Mandatory security tests
- Anonymous protected request → 401.
- Authenticated wrong role → 403.
- Correct role → allowed.
- Blocked account → rejected.

## Phase 3 — Admin Management

### Backend
- Super Admin-only Mid Admin CRUD/lifecycle.
- Create, list, block/unblock, delete.
- Transactional deletion: transfer vehicles, transfer drivers, then delete Mid Admin; rollback on failure.

### Frontend
- Mid Admin list.
- Create form.
- Block/unblock.
- Delete confirmation explaining ownership transfer.

### Exit criteria
- Ownership transfer and rollback are tested.

## Phase 4 — Vehicle Management

### Backend
- Verify existing Vehicle entity, owner FK, registration uniqueness, status, availability, timestamps, and pricing fields.
- Verify DTO separation between create/update and server-controlled fields.
- Create: owner comes from authenticated actor; status starts PENDING.
- Mid Admin: own-vehicle listing, update, availability.
- Super Admin: all-vehicle listing, approval/rejection, ownership visibility.
- APPROVED vehicles become available according to the defined business rule.
- Verify authorization and validation.
- Prefer repository-level owner/status filtering and pagination where supported.

### Frontend
- Mid Admin My Vehicles: backend list/create/update/availability.
- Preserve existing form and visual behavior where compatible.
- Super Admin All Vehicles: backend list, owner information, filters, approve/reject.
- Remove vehicle-specific localStorage reads/writes after migration verification.

### Tests
- Owner derived from authentication.
- Wrong owner → 403.
- Anonymous create → 401.
- Super Admin approval changes status correctly.
- Client-supplied status on create cannot bypass PENDING.
- Registration uniqueness → conflict.

### Exit criteria
- Backend tests green.
- Mid Admin and Super Admin flows work end-to-end.
- Vehicle data no longer depends on localStorage.
- CI green.

## Phase 5 — Driver Management

### Backend
- Driver entity with owner FK, phone/license uniqueness, rating default 0, availability, timestamps.
- Owner-scoped queries and pagination.
- Mid Admin CRUD/availability for owned drivers.
- Super Admin access to all drivers.
- Rating is server-controlled and cannot be set through public create/update requests.

### Frontend
- Mid Admin driver list/create/update/delete/availability.
- Super Admin all-driver management with owner information.

### Tests
- Wrong-owner access → 403.
- Anonymous protected operations → 401.
- Rating cannot be client-controlled.
- Phone/license uniqueness enforced.

## Phase 6 — Dashboard System

### Backend
- Mid Admin dashboard aggregation endpoint.
- Super Admin dashboard aggregation endpoint.
- Prefer SQL aggregate queries/projections over loading entire collections.

### Frontend
- Backend-driven cards/statistics/charts.
- Remove migrated-domain localStorage dependencies.

## Phase 7 — User Management

### Backend
- Super Admin user list/details/block/unblock.
- Preserve role and account-security rules.

### Frontend
- Super Admin Users page backed by API.

## Phase 8 — Booking Management

### Backend
- Booking with user, vehicle, optional driver, type, status, price, timestamps.
- Strict service-level status transitions:
  - PENDING → CONFIRMED → ONGOING → COMPLETED
  - PENDING → CANCELLED
  - PENDING → REJECTED
- User sees own bookings; Mid Admin sees bookings for owned vehicles; Super Admin sees all.

### Frontend
- Role-appropriate booking views and actions.

### Tests
- Invalid status transitions rejected.
- Ownership scoping enforced.

## Phase 9 — Ride System

### Backend
- Ride linked to Booking.
- Pickup, destination, distance, fare, vehicle, driver, status.
- Request, fare calculation, driver assignment, confirmation, completion.
- Driver availability and rating updates remain server-controlled.

### Frontend
- Ride request → fare preview → confirmation → status flow.

## Phase 10 — Rental System

### Backend
- Rental linked to vehicle and booking.
- Start/end, duration, hourly/daily pricing.
- Validate end > start.
- Prevent overlapping rental bookings through database query/business rule.

### Frontend
- Vehicle selection, date range, price preview, booking confirmation.

## Phase 11 — Pricing Engine

- Central backend pricing service.
- Ride: base fare + distance × per-km rate + applicable charges.
- Rental: rate × duration + applicable charges.
- Client-supplied final price is never trusted.
- Optional preview endpoint; final transaction always recalculates server-side.
- Test manipulated price payloads.

## Phase 12 — Notifications

### Backend
- Notification entity and user-scoped retrieval/read endpoints.
- Hooks for vehicle approval/rejection, booking changes, driver assignment, account blocking.
- WebSocket/STOMP only if the product requires realtime delivery.

### Frontend
- Notification bell/dropdown with backend data.

## Phase 13 — localStorage Migration

Migrate one domain at a time:

Vehicles → Drivers → Users → Bookings → Rides → Rentals → Notifications.

For every domain:
1. Find every reader/writer.
2. Verify backend coverage.
3. Replace reads/writes with API state.
4. Verify all consumers.
5. Remove obsolete storage code only after verification.

## Phase 14 — Database Engineering

- Review complete ER model.
- Verify PK/FK/unique/NOT NULL constraints.
- Verify cascade behavior.
- Add indexes for owner_id, status, email, and other measured high-traffic filters.
- Replace in-memory filtering with database queries.
- Add pagination to list APIs.

## Phase 15 — Security Hardening

- Re-audit JWT expiry and secret management.
- Re-audit every endpoint's RBAC.
- Re-test IDOR/wrong-owner scenarios.
- Boundary and malicious-input validation.
- BCrypt/password handling and sensitive logging review.
- Evaluate HttpOnly/Secure/SameSite cookie authentication and CSRF strategy separately before adopting it.

## Phase 16 — Testing Strategy

- Unit tests for every service.
- Controller/security status matrix: 401/403/200/201/204/400/404/409.
- Ownership tests across all owned resources.
- Transaction rollback tests.
- Integration tests for critical workflows.
- CI executes the full suite on every push/PR.

## Phase 17 — Performance

- Measure before optimizing.
- Pagination/filtering/sorting.
- N+1 query review.
- EntityGraph/projection where appropriate.
- Index review.
- Re-measure after optimization.

## Phase 18 — Code Quality

### Frontend
- Remove confirmed dead code.
- Consistent API/state/loading/error patterns.
- Reusable hooks/components where justified.
- Error boundaries where useful.

### Backend
- Controllers remain thin.
- Business rules stay in services.
- Consistent DTO and exception conventions.
- Clean package boundaries.

## Phase 19 — API Documentation

Document every endpoint with:
- HTTP method and URL.
- Authentication/role.
- Request and validation.
- Response shape.
- Error codes.

Use SpringDoc/OpenAPI or a maintained API document.

## Phase 20 — CI/CD & Deployment

Pipeline:

```text
push/PR
  ↓
backend tests
  ↓
backend package
  ↓
frontend npm ci
  ↓
frontend build
  ↓
deployment verification
```

- Secrets only through environment variables/GitHub secrets.
- Production CORS configuration.
- Health endpoint.
- Structured logging without sensitive values.

## Phase 21 — Final Production Audit

Review from:

1. Software Architecture
2. Senior Backend Engineering
3. Senior Frontend Engineering
4. Database Administration
5. Security Engineering
6. Performance Engineering
7. QA/Test Engineering
8. DevOps
9. SRE

Final checklist:
- Architecture and domain boundaries.
- API correctness.
- Security and authorization.
- Database integrity.
- Frontend/backend consistency.
- Performance.
- Regression tests.
- CI/CD.
- Secrets/configuration.
- Health/observability.

## Current Execution Position

The repository already contains substantial Phase 1–3 and Vehicle/Driver backend foundation work. Therefore, do not recreate those components. First verify the current implementation against this plan, complete missing Phase 4 requirements, then proceed sequentially through Phase 5 onward.

### Immediate target

**Complete Phase 4 — Vehicle Management end-to-end, including backend verification, frontend Mid Admin and Super Admin integration, tests, localStorage removal for vehicle data, and CI verification.**
