<div align="center">
  <h1>🚗 EasyRide Platform</h1>
  <p><strong>Seamless, Flexible, and Inter-City Transportation Solutions</strong></p>
  <p>
    <img src="https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
    <img src="https://img.shields.io/badge/Vite-5-B73BFE?style=flat-square&logo=vite&logoColor=white" alt="Vite 5" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-3-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Repository-Private-red?style=flat-square&logo=github" alt="Private repository" />
  </p>
</div>

---

## 📖 About EasyRide

EasyRide is an India-focused mobility platform designed for **ride booking and vehicle rentals**. The product is being developed as a modern full-stack application with a React frontend and a Spring Boot backend.

> 🔒 **Private repository:** Access is restricted to authorized contributors.

### Product direction

- 🚕 Local and inter-city transportation experiences
- 🚘 Vehicle rental workflows
- 🗺️ Interactive map-based experiences
- 👤 Customer and administration workflows
- 🔐 Secure authentication and role-based access
- ⚙️ Backend-driven platform capabilities

---

## ✨ Core Product Features

### 🚗 Inter-City Rentals

Plan vehicle rentals with flexible pickup and drop-off workflows within supported locations.

### 🚕 Ride Booking

A structured ride-booking experience designed for local transportation use cases, with the frontend prepared for backend-powered booking and ride workflows.

### 🗺️ Interactive Maps

Map experiences are implemented with **Leaflet** and **React-Leaflet**.

### 🛡️ Administration

The platform is being extended with role-based administration for managing platform resources, vehicles, drivers, and operational data.

---

## 🧱 Technology Stack

### Frontend

- **React 18**
- **Vite 5**
- **React Router v6**
- **Tailwind CSS**
- **Leaflet / React-Leaflet**
- **Lucide React**

### Backend — development branch

The `feature/backend-foundation` branch contains the current backend migration work:

- **Java 17**
- **Spring Boot 3.5.11**
- **Spring Web**
- **Spring Data JPA**
- **Spring Security**
- **Bean Validation**
- **JWT authentication**
- **BCrypt password hashing**
- **MySQL**
- **H2 automated tests**
- **Maven**

The backend migration is being completed incrementally without unnecessarily removing existing frontend functionality.

---

## 📂 Repository Structure

```text
EasyRide Platform
│
├── src/                         # React + Vite frontend
├── backend/                     # Spring Boot backend (development branch)
├── docs/                        # Implementation and project documentation
├── .github/workflows/           # CI workflows
├── package.json                 # Frontend dependencies/scripts
├── vite.config.js               # Vite configuration
└── README.md
```

---

## 🚀 Local Development

> **Important:** EasyRide is a full-stack application in development. The frontend and backend run as separate processes.

### Frontend

From the repository root:

```bash
npm install
npm run dev
```

The current Vite configuration uses:

```text
http://localhost:8080
```

Open that address in your browser.

### Backend

For the current backend migration branch:

```bash
cd backend
mvn spring-boot:run
```

The Spring Boot backend uses:

```text
http://localhost:8081
```

The backend requires the appropriate database and JWT environment configuration. See `backend/src/main/resources/application.properties` on the backend branch for the supported configuration names.

### Run both

Use two terminals:

```text
Terminal 1                    Terminal 2
────────────                  ────────────
Backend                       Frontend
cd backend                    npm install
mvn spring-boot:run           npm run dev

:8081                         :8080
```

---

## 🔐 Backend Security Model

The current backend foundation uses:

| Role | Responsibility |
|---|---|
| `USER` | Regular application user |
| `MID_ADMIN` | Own operational resources such as vehicles and drivers |
| `SUPER_ADMIN` | Platform-wide administration |

Authentication is stateless and uses JWTs. Passwords are stored using BCrypt hashing.

Ownership-sensitive backend resources derive ownership from the authenticated user rather than trusting a client-supplied owner ID.

---

## 🧩 Current Backend Modules

The backend migration branch currently includes foundations for:

- Authentication and user management
- Role-based authorization
- Super Admin management of Mid Admins
- Vehicle management
- Driver management
- Mid Admin dashboard
- Super Admin dashboard
- Ownership enforcement
- Automated backend tests

The implementation is intentionally incremental; unfinished product modules are not presented as completed functionality.

---

## 🧪 Verification

### Frontend

```bash
npm run build
```

### Backend

```bash
cd backend
mvn test
mvn clean package
```

### CI

GitHub Actions verifies the frontend production build and backend Maven tests/package workflow for the development branch.

A feature/phase is treated as verified only after its relevant automated checks complete successfully.

---

## 🗺️ Development Roadmap

The project is being migrated in controlled phases:

```text
Foundation
   ↓
Authentication
   ↓
Admin Management
   ↓
Vehicle Management
   ↓
Driver Management
   ↓
Dashboards
   ↓
Booking
   ↓
Ride
   ↓
Rental
   ↓
Pricing
   ↓
Notifications
   ↓
Database Engineering
   ↓
Security Hardening
   ↓
Testing & Performance
   ↓
API Documentation
   ↓
CI/CD
   ↓
Production Audit
```

Each phase is intended to be completed across **backend + frontend + tests** before moving to the next phase.

Detailed implementation tracking is maintained in:

```text
docs/EASYRIDE_IMPLEMENTATION_PLAN.md
```

---

## ⚠️ Development Policy

- Preserve existing working UI and business behavior.
- Do not remove local-storage functionality until an equivalent backend capability has been implemented and verified.
- Keep authorization and ownership enforcement on the server.
- Avoid trusting client-provided ownership identifiers.
- Prefer database/repository queries for aggregate and ownership-scoped data.
- Add pagination to list endpoints as the migration progresses.
- Do not commit passwords, JWT secrets, database credentials, or other sensitive configuration.

---

## 🌐 Project Status

**Status:** 🚧 Active development

The frontend is the existing product experience, while the backend migration is being implemented and verified incrementally on the development branch.

---

## 📄 License

This project is currently maintained as a private development repository.
