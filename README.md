# EasyRide Platform

EasyRide is an India-focused mobility platform for ride booking and vehicle rentals. The repository contains a React + Vite frontend and a Spring Boot backend with JWT authentication, role-based access control, vehicle/driver management, and dashboard APIs.

> **Development status:** The platform is being migrated incrementally. Existing frontend behavior is preserved until an equivalent backend capability is implemented and verified.

## Tech Stack

### Frontend

- React 18
- Vite 5
- React Router
- React Leaflet / Leaflet
- Tailwind CSS
- Lucide React

### Backend

- Java 17
- Spring Boot 3.5.11
- Spring Web
- Spring Data JPA
- Spring Security
- Bean Validation
- JWT (JJWT 0.11.5)
- BCrypt password hashing
- MySQL runtime database
- H2 for automated tests
- Maven

## Repository Structure

```text
.
├── src/                         # React + Vite frontend
├── backend/                     # Spring Boot REST API
│   ├── src/main/java/           # Backend source code
│   ├── src/main/resources/      # Backend configuration
│   └── pom.xml                  # Maven configuration
├── .github/workflows/           # Frontend and backend CI
├── docs/                        # Project documentation
├── package.json                 # Frontend scripts/dependencies
└── vite.config.js               # Vite configuration
```

## Current Backend Capabilities

The backend currently provides the foundation for:

- Stateless JWT authentication
- BCrypt password hashing
- Roles: `USER`, `MID_ADMIN`, `SUPER_ADMIN`
- User registration, login, profile, and current-user APIs
- Super Admin Mid Admin management
- Vehicle persistence and owner-scoped management
- Driver persistence and owner-scoped management
- Super Admin vehicle/driver administration
- Mid Admin and Super Admin dashboard APIs
- Transaction-safe Mid Admin deletion with ownership transfer
- H2-backed automated tests

## Prerequisites

Install the following before starting local development:

| Tool | Required version / requirement |
|---|---|
| Node.js | LTS recommended |
| npm | Comes with Node.js |
| Java | 17 |
| Maven | 3.9+ recommended, or use an installed Maven distribution |
| MySQL | 8.x recommended for local development |
| Git | Current stable version |

Verify the important tools:

```bash
node --version
npm --version
java --version
mvn --version
git --version
```

## Local Development

EasyRide is a full-stack application. **Run the backend and frontend in separate terminals.**

### 1. Clone the repository

```bash
git clone https://github.com/AnuragYadav-18/easyride-platform.git
cd easyride-platform
```

If you are working on the development branch used for backend migration:

```bash
git checkout feature/backend-foundation
```

### 2. Start MySQL

Make sure MySQL is running locally.

The backend default database configuration expects:

```text
Database: easyride
Username: root
Password: empty by default
```

The database URL uses `createDatabaseIfNotExist=true`, so the `easyride` database can be created automatically when the configured MySQL user has permission to create databases.

If your MySQL credentials are different, configure `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` as described below.

### 3. Configure backend environment variables

The backend requires a JWT secret. Do **not** commit real credentials or secrets to Git.

#### Windows PowerShell

Run these in the backend terminal before starting Spring Boot:

```powershell
$env:JWT_SECRET="change-this-to-a-random-secret-with-at-least-32-characters"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your-mysql-password"
```

If you use the default local MySQL setup with an empty password, the password can be left empty:

```powershell
$env:DB_PASSWORD=""
```

#### macOS / Linux

```bash
export JWT_SECRET="change-this-to-a-random-secret-with-at-least-32-characters"
export DB_USERNAME="root"
export DB_PASSWORD="your-mysql-password"
```

### 4. Start the backend

Open a terminal in the repository root:

```bash
cd backend
mvn spring-boot:run
```

The backend runs on:

```text
http://localhost:8081
```

The health endpoint is:

```text
http://localhost:8081/api/health
```

A successful response confirms that the Spring Boot application is reachable.

### 5. Start the frontend

Open a **second terminal** in the repository root:

```bash
npm install
npm run dev
```

The Vite configuration currently uses port `8080`, so the frontend runs at:

```text
http://localhost:8080
```

> If Vite reports that port `8080` is already in use, stop the process using that port before starting EasyRide, or use the Vite-provided fallback URL. The repository configuration itself is currently set to port `8080`.

### 6. Open EasyRide

Open:

```text
http://localhost:8080
```

The frontend communicates with the Spring Boot API on:

```text
http://localhost:8081
```

The backend CORS configuration currently allows both local frontend ports `8080` and `5173`.

## Backend Configuration

Configuration is defined in:

```text
backend/src/main/resources/application.properties
```

Supported environment variables include:

| Variable | Purpose | Default |
|---|---|---|
| `DB_URL` | MySQL JDBC URL | Local `easyride` MySQL URL |
| `DB_USERNAME` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | empty |
| `JPA_DDL_AUTO` | Hibernate schema mode | `update` |
| `PORT` | Backend HTTP port | `8081` |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins | `http://localhost:8080,http://localhost:5173` |
| `JWT_SECRET` | JWT signing secret | **Required** |
| `JWT_EXPIRATION_MS` | JWT lifetime in milliseconds | `3600000` |
| `BOOTSTRAP_ADMIN_EMAIL` | Optional first Super Admin email | empty |
| `BOOTSTRAP_ADMIN_PASSWORD` | Optional first Super Admin password | empty |
| `BOOTSTRAP_ADMIN_PHONE` | Optional first Super Admin phone | empty |
| `BOOTSTRAP_ADMIN_NAME` | Optional first Super Admin name | `Super Admin` |

For production, use deployment-platform environment variables or a secure secret manager. Never put real passwords, JWT secrets, or production database credentials in source control.

## First Local Run Checklist

Use this order when starting the project from a clean checkout:

```text
1. MySQL is running
        ↓
2. Backend environment variables are configured
        ↓
3. Spring Boot starts on :8081
        ↓
4. /api/health responds successfully
        ↓
5. Frontend starts on :8080
        ↓
6. EasyRide opens in the browser
        ↓
7. Login/authentication is tested
        ↓
8. Backend-backed dashboard/vehicle/driver flows are tested
```

## Useful Backend Commands

Run automated tests:

```bash
cd backend
mvn test
```

Build the backend package:

```bash
cd backend
mvn clean package
```

Run both tests and package verification:

```bash
cd backend
mvn clean test package
```

## Useful Frontend Commands

Install dependencies:

```bash
npm install
```

Start development mode:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview a production build locally:

```bash
npm run preview
```

## Authentication and Roles

EasyRide uses stateless JWT authentication.

| Role | Scope |
|---|---|
| `USER` | Regular application user |
| `MID_ADMIN` | Own vehicles/drivers and Mid Admin dashboard |
| `SUPER_ADMIN` | Platform-wide administration and Super Admin dashboard |

Ownership-sensitive resources derive the owner from the authenticated user rather than trusting a client-supplied owner ID.

## Main Backend Endpoints

### Authentication

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
GET  /api/auth/profile
```

### Mid Admin Dashboard

```text
GET /api/midadmin/dashboard
```

### Super Admin Dashboard

```text
GET /api/admin/dashboard
```

### Vehicles

```text
GET    /api/vehicles
GET    /api/vehicles/{id}
POST   /api/vehicles
PATCH  /api/vehicles/{id}
PATCH  /api/vehicles/{id}/status
PATCH  /api/vehicles/{id}/availability
DELETE /api/vehicles/{id}
```

### Drivers

```text
GET    /api/drivers
GET    /api/drivers/{id}
POST   /api/drivers
PUT    /api/drivers/{id}
PATCH  /api/drivers/{id}/availability
DELETE /api/drivers/{id}
```

> Endpoint availability is role-protected. A successful login returns the authentication token required by protected APIs.

## Verifying That Local Development Works

### Backend verification

Open:

```text
http://localhost:8081/api/health
```

Then verify from the browser DevTools Network tab that authenticated frontend requests are reaching `localhost:8081`.

### Frontend verification

Open:

```text
http://localhost:8080
```

Verify that the application loads without a Vite/runtime error.

### Dashboard verification

For a Mid Admin session, the dashboard should request:

```text
GET /api/midadmin/dashboard
```

For a Super Admin session, the dashboard should request:

```text
GET /api/admin/dashboard
```

Dashboard totals are backed by database aggregate queries rather than loading the complete vehicle/driver dataset into the frontend just to calculate counts.

### Ownership verification

When testing with multiple Mid Admin accounts:

- Mid Admin A must only see A's owned vehicles/drivers.
- Mid Admin B must only see B's owned vehicles/drivers.
- A client must not be able to change resource ownership by submitting another user's owner ID.
- Super Admin operations remain platform-wide where explicitly authorized.

## CI

GitHub Actions verifies the project automatically.

- **Backend CI:** Maven tests and package verification
- **Frontend CI:** production Vite build

A phase should be considered verified only after the relevant CI checks complete successfully.

## Development / Migration Policy

The project is being migrated incrementally from the existing frontend toward backend-backed functionality.

The migration rules are:

1. Complete each phase across backend, frontend, and tests before moving to the next phase.
2. Preserve existing working UI and business behavior unless an equivalent replacement is verified.
3. Do not remove local-storage behavior until the corresponding backend capability exists and is tested.
4. Keep authorization and ownership enforcement on the server.
5. Prefer repository/database queries for aggregate and ownership-scoped data rather than loading entire tables and filtering in Java.
6. Add pagination to list endpoints as the migration progresses.

## Security Notes

- Never commit `.env` files containing real secrets.
- Never commit real database passwords.
- Use a strong JWT secret of sufficient length.
- Keep authorization checks on the backend; frontend role checks are not a security boundary.
- Do not trust client-provided ownership identifiers.
- Use HTTPS and managed secrets in production.

## Troubleshooting

### Frontend opens but API calls fail

Check that:

```text
Frontend: http://localhost:8080
Backend:  http://localhost:8081
```

and confirm that the backend health endpoint responds.

### Backend does not start

Check:

1. Java 17 is installed and active.
2. MySQL is running.
3. `DB_USERNAME` and `DB_PASSWORD` are correct.
4. `JWT_SECRET` is configured.
5. Port `8081` is available.

### CORS error in the browser

Confirm that the frontend origin is included in `CORS_ALLOWED_ORIGINS`.

For local development, the backend currently permits:

```text
http://localhost:8080
http://localhost:5173
```

### Port 8080 is already in use

Stop the process using port `8080`, then restart:

```bash
npm run dev
```

Do not assume the frontend is running on `5173` for this repository: the current `vite.config.js` explicitly configures port `8080`.

## Project Documentation

Detailed implementation planning is maintained under:

```text
docs/EASYRIDE_IMPLEMENTATION_PLAN.md
```

The implementation follows the phase-by-phase completion policy defined there.

## License

This project is currently maintained as a private development repository.
