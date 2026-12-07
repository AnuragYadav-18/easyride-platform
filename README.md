# EasyRide Platform

EasyRide is an India-focused mobility platform for ride booking and vehicle rentals. The repository contains a React frontend and a Spring Boot backend with JWT authentication, role-based access, vehicle and driver management, and dashboard APIs.

> **Development status:** Backend integration is being completed incrementally. Existing frontend behavior is retained until equivalent backend functionality is implemented and verified.

## 1. Live Demo

[Open EasyRide](https://easyride-platform.vercel.app)

> The Vercel production deployment is marked READY and the custom project domain is verified. Vercel SSO protection is enabled, so access may be restricted to authorized visitors. The deployment hosts the frontend; backend-dependent operations require a separately available and correctly configured API.

## 2. Features

### Backend capabilities currently documented

- JWT-based stateless authentication.
- BCrypt password hashing.
- Role-based access for `USER`, `MID_ADMIN`, and `SUPER_ADMIN`.
- User registration, login, profile, and current-user APIs.
- Mid Admin management by Super Admin.
- Vehicle and driver persistence with owner-scoped management.
- Super Admin vehicle and driver administration.
- Mid Admin and Super Admin dashboard APIs.
- Transaction-safe Mid Admin deletion with ownership transfer.

### Platform migration

The frontend is being connected to backend services in phases. Not every existing frontend flow should be assumed to be fully backend-backed yet.

## 3. Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, React Router 6 |
| Frontend tooling | Vite 5 |
| Styling | Tailwind CSS |
| Maps | React Leaflet, Leaflet |
| Icons | Lucide React |
| Backend | Java 17, Spring Boot 3.5.11 |
| REST API and validation | Spring Web, Jakarta Validation |
| Security | Spring Security, JWT (JJWT 0.11.5), BCrypt |
| Persistence | Spring Data JPA, Hibernate |
| Database | MySQL |
| Test database | H2 |
| Build tool | Maven |

## 4. Project Structure

```text
easyride-platform/
├── src/                       # React frontend
├── backend/
│   ├── src/main/java/          # Spring Boot application
│   ├── src/main/resources/     # Backend configuration
│   └── pom.xml                # Maven dependencies and build
├── .github/workflows/          # CI workflows
├── docs/                       # Project documentation
├── package.json                # Frontend dependencies and scripts
├── vite.config.js              # Vite configuration
├── vercel.json                 # Vercel frontend routing
└── .env.example                # Frontend API URL example
```

## 5. Prerequisites

| Tool | Requirement |
|---|---|
| Node.js | LTS version recommended |
| npm | Included with Node.js |
| Java | JDK 17 |
| Maven | 3.9+ recommended |
| MySQL | 8.x recommended |
| Git | Current stable version |

Check your installations:

```bash
node --version
npm --version
java --version
mvn --version
git --version
```

## 6. Installation and Setup

### Step 1: Clone the repository

```bash
git clone https://github.com/AnuragYadav-18/easyride-platform.git
cd easyride-platform
```

### Step 2: Configure the frontend API URL

The root `.env.example` contains:

```env
VITE_API_BASE_URL=http://localhost:8081
```

Copy it to `.env` in the repository root:

```bash
cp .env.example .env
```

### Step 3: Prepare MySQL

Start MySQL and make sure the configured database user can create or access the `easyride` database.

The default backend JDBC URL targets:

```text
jdbc:mysql://localhost:3306/easyride
```

### Step 4: Configure backend environment variables

The backend requires `JWT_SECRET`. Configure the database credentials and JWT secret in the backend process environment.

**Windows PowerShell:**

```powershell
$env:JWT_SECRET="replace-with-a-strong-random-secret"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your-mysql-password"
```

**macOS / Linux:**

```bash
export JWT_SECRET="replace-with-a-strong-random-secret"
export DB_USERNAME="root"
export DB_PASSWORD="your-mysql-password"
```

### Step 5: Start the backend

From the repository root:

```bash
cd backend
mvn spring-boot:run
```

The backend runs on port `8081` by default.

Health endpoint: [http://localhost:8081/api/health](http://localhost:8081/api/health)

### Step 6: Start the frontend

Open a second terminal in the repository root:

```bash
npm install
npm run dev
```

Vite is configured to use port `8080`.

Open [http://localhost:8080](http://localhost:8080).

## 7. Environment Configuration

Backend configuration is defined in `backend/src/main/resources/application.properties`.

| Variable | Purpose | Default |
|---|---|---|
| `DB_URL` | MySQL JDBC URL | Local EasyRide database URL |
| `DB_USERNAME` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | Empty |
| `JPA_DDL_AUTO` | Hibernate schema mode | `update` |
| `PORT` | Backend HTTP port | `8081` |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins | Local ports `8080` and `5173` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRATION_MS` | JWT lifetime in milliseconds | `3600000` |
| `BOOTSTRAP_ADMIN_EMAIL` | Optional initial Super Admin email | Empty |
| `BOOTSTRAP_ADMIN_PASSWORD` | Optional initial Super Admin password | Empty |
| `BOOTSTRAP_ADMIN_PHONE` | Optional initial Super Admin phone | Empty |
| `BOOTSTRAP_ADMIN_NAME` | Optional initial Super Admin name | `Super Admin` |

Never commit real credentials, passwords, JWT secrets, or local `.env` files. Use deployment environment variables or a secure secret manager for hosted environments.

## 8. API Overview

The backend exposes REST endpoints for authentication, dashboards, vehicles, and drivers.

| Area | Example endpoints |
|---|---|
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/auth/profile` |
| Mid Admin dashboard | `GET /api/midadmin/dashboard` |
| Super Admin dashboard | `GET /api/admin/dashboard` |
| Vehicles | `/api/vehicles`, `/api/vehicles/{id}` |
| Drivers | `/api/drivers`, `/api/drivers/{id}` |

Vehicle and driver operations include create, read, update, availability/status changes, and delete operations as supported by the backend. Protected endpoints require authentication and the appropriate role.

## 9. Useful Commands

### Frontend

```bash
npm install
npm run dev
npm run build
npm run preview
```

### Backend

Run tests:

```bash
cd backend
mvn test
```

Build the backend:

```bash
mvn clean package
```

## 10. Security and Development Notes

- JWT authentication is stateless; use a strong secret outside local development.
- Passwords are hashed using BCrypt.
- Backend authorization and ownership checks are the security boundary; frontend role checks alone do not protect data.
- Ownership-sensitive operations derive ownership from the authenticated user rather than trusting client-supplied owner IDs.
- The project is migrated incrementally. Do not assume every ride-booking, rental, or frontend workflow is already fully integrated with backend APIs.
- The implementation plan is maintained in `docs/EASYRIDE_IMPLEMENTATION_PLAN.md`.

---

