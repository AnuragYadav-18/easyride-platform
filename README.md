# EasyRide Platform

EasyRide is a modern India-focused mobility platform for ride booking and vehicle rentals.

## Repository structure

- `src/` — existing React + Vite frontend
- `backend/` — Spring Boot 3.5.11 + Java 17 backend
- `.github/workflows/` — frontend and backend CI

## Backend foundation

The backend currently provides:

- Stateless JWT authentication
- BCrypt password hashing
- Roles: `USER`, `MID_ADMIN`, `SUPER_ADMIN`
- User registration, login, profile, and current-user APIs
- Super Admin Mid Admin management
- Vehicle and driver ownership persistence foundation
- Transaction-safe Mid Admin deletion with ownership transfer to Super Admin
- H2-backed automated tests

## Local development

### Frontend

```bash
npm install
npm run dev
```

The Vite development server runs on `http://localhost:8080`.

### Backend

```bash
cd backend
mvn spring-boot:run
```

The backend uses environment variables for database, JWT, CORS, and server configuration. See `backend/src/main/resources/application.properties` for the supported names.

## CI

GitHub Actions verifies the backend with Maven tests/package and the frontend with the production Vite build.

## Migration policy

The existing frontend behavior and UI are being migrated incrementally. Existing browser/local-storage state is not removed until an equivalent backend capability is implemented and verified.
