# EasyRide Engineering Conventions

## Structure
- Frontend code lives under `src/`.
- Spring Boot code lives under `backend/src/main/java/com/easyride/backend/`.
- Each backend domain owns its controller, service, repository, entity, DTOs and tests where applicable.

## Backend
- Controllers handle HTTP mapping and authorization declarations only.
- Business rules belong in services.
- Database access belongs in repositories.
- Client input never determines ownership; owner/user identity is derived from the authenticated JWT.
- Financial values are calculated server-side.
- Domain state transitions are validated in services.
- List APIs use pagination for scalable domains.
- Entity relationships use LAZY fetching unless eager loading is explicitly justified.

## Security
- Passwords are BCrypt hashes.
- JWT signing secrets come from environment configuration.
- Role checks use `@PreAuthorize` for sensitive endpoints.
- Resource-by-ID operations must verify ownership or privileged role.
- Never log passwords, JWTs, or other credentials.

## Frontend
- API access goes through `src/services/` and the shared API client.
- Backend-backed pages keep loading, error, empty and refresh states explicit.
- Existing localStorage behavior is removed only after the corresponding backend migration is verified.

## Verification
Every phase must pass backend tests, frontend build/verification, and the phase-specific acceptance criteria before the next phase is started.
