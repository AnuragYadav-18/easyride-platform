<div align="center">

# 🚗 EasyRide Platform

### Reliable Rides & Car Rentals Across India

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white)](https://leafletjs.com)
[![License](https://img.shields.io/badge/License-Private-red)](#license)

**EasyRide** is a modern, full-featured web platform for ride-sharing and car rental services across India.  
Pick-up in one city, drop-off in another — all within the same state.

[Features](#-features) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started) · [Architecture](#-architecture) · [Project Structure](#-project-structure)

---

</div>

## ✨ Features

### 🗺️ Ride Booking
- Point-to-point ride booking with **interactive map-based location selection**
- Real-time distance calculation and fare estimation using **Leaflet** maps
- Multiple vehicle categories — **Mini, Sedan, SUV, Premium** — with transparent pricing
- Smart driver assignment with driver details, vehicle info, and live ratings

### 🚘 Car Rentals (State-First, One-Way)
- Rent cars for flexible durations (hours or days)
- **One-way rentals**: Pick up in one city, drop off at any EasyRide hub in the same state
- Browse and select from a curated fleet with detailed vehicle cards
- Apply promo codes (`SAVE10`, `FIRST50`, `RIDE100`, `WELCOME`) at checkout

### 👤 User Management
- Secure **registration & login** with role-based access control
- Personalized **profile management** — update name, email, phone, and preferences
- **My Bookings** dashboard to track past and upcoming rides/rentals
- Auto-generated **receipts** with full booking details

### 🛡️ Admin Dashboards
- **SuperAdmin** — Full platform control: user management, fleet oversight, analytics, and system settings
- **MidAdmin** — Regional operations: node-level management and local fleet administration

### 🎨 User Experience
- **Dark/Light mode** toggle with system-preference detection
- **Responsive design** — seamless experience across desktop, tablet, and mobile
- Smooth page transitions with **lazy-loaded routes** and suspense fallbacks
- **Session management** with inactivity timeout and expiry warnings
- **Offline detection** banner for connectivity awareness
- Toast notification system for real-time user feedback
- **Confetti celebration** on successful bookings

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | React 18 | Component-based UI with hooks |
| **Build Tool** | Vite 5 | Lightning-fast HMR & bundling |
| **Routing** | React Router v6 | Declarative client-side routing |
| **Styling** | Tailwind CSS 3 + Vanilla CSS | Utility-first styling with custom design tokens |
| **Maps** | React-Leaflet / Leaflet.js | Interactive maps, geocoding, and distance |
| **Icons** | Lucide React | Consistent, modern icon set |
| **State** | React Context API | Global auth & app state management |
| **Deployment** | Vercel | Edge-optimized hosting with SPA rewrites |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/easyride-platform.git
cd easyride-platform

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app will be available at **`http://localhost:5173`** (Vite default) or the port shown in your terminal.

### Production Build

```bash
# Build optimized bundle
npm run build

# Preview the production build locally
npm run preview
```

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────┐
│                   BrowserRouter                     │
│  ┌───────────────────────────────────────────────┐  │
│  │              AuthProvider (Context)            │  │
│  │  ┌─────────────────────────────────────────┐  │  │
│  │  │          AppProvider (Context)           │  │  │
│  │  │  ┌───────────────────────────────────┐  │  │  │
│  │  │  │          AppRoutes                │  │  │  │
│  │  │  │  ┌─────────────────────────────┐  │  │  │  │
│  │  │  │  │    Route Guards             │  │  │  │  │
│  │  │  │  │  • RequireAuth              │  │  │  │  │
│  │  │  │  │  • SuperOnly / MidOnly      │  │  │  │  │
│  │  │  │  │  • GuestOnly                │  │  │  │  │
│  │  │  │  └─────────────────────────────┘  │  │  │  │
│  │  │  │  ┌─────────────────────────────┐  │  │  │  │
│  │  │  │  │  Layout (Navbar + Footer)   │  │  │  │  │
│  │  │  │  │  └── Lazy-loaded Pages      │  │  │  │  │
│  │  │  │  └─────────────────────────────┘  │  │  │  │
│  │  │  └───────────────────────────────────┘  │  │  │
│  │  │  SessionManager · OfflineBanner · Toast │  │  │
│  │  └─────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

### Key Design Decisions

- **State-first rental model** — Users select a state first; cities are filtered to that state, ensuring one-way rentals stay operationally feasible.
- **Lazy loading** — All page-level components are code-split via `React.lazy` for optimal initial load times.
- **Role-based routing** — Auth guards (`RequireAuth`, `SuperOnly`, `MidOnly`, `GuestOnly`) enforce access control at the route level.
- **Context-based state** — `AuthContext` handles user sessions; `AppContext` manages app-wide settings like theme and bookings.

---

## 📁 Project Structure

```
easyride-platform/
├── public/                     # Static assets served directly
├── src/
│   ├── assets/                 # Images (logo, branding)
│   ├── components/
│   │   ├── layout/             # Navbar, Footer
│   │   └── shared/             # Reusable UI components
│   │       ├── CustomSelect        # Styled dropdown select
│   │       ├── ErrorBoundary       # React error boundary
│   │       ├── LocationCascade     # State → City → Area cascade picker
│   │       ├── LocationPicker      # Map-based location selection
│   │       ├── RentalLocationPicker# Rental-specific location picker
│   │       ├── RideMap             # Interactive ride route map
│   │       ├── Receipt             # Booking receipt generator
│   │       ├── Toast               # Toast notification system
│   │       ├── ValidatedInput      # Form input with validation
│   │       └── VehicleCard         # Vehicle display card
│   ├── context/
│   │   ├── AppContext.jsx      # Global app state (theme, bookings)
│   │   └── AuthContext.jsx     # Authentication & role management
│   ├── data/
│   │   ├── cityCoords.js       # City GPS coordinates
│   │   ├── indiaData.js        # States, cities, and regions
│   │   ├── localAreas.js       # Neighborhood / area data
│   │   └── vehicles.js         # Vehicle fleet catalog
│   ├── hooks/
│   │   ├── useConfetti.js      # Confetti animation on bookings
│   │   ├── useDocumentTitle.js # Dynamic page title
│   │   ├── useField.js         # Form field state & validation
│   │   ├── useLocationSearch.js# Location search & autocomplete
│   │   ├── useOnlineStatus.js  # Network connectivity detection
│   │   └── useToast.js         # Toast notification hook
│   ├── pages/
│   │   ├── Home.jsx            # Landing page with hero & CTAs
│   │   ├── Ride.jsx            # Ride booking flow
│   │   ├── Rental.jsx          # Car rental booking flow
│   │   ├── Login.jsx           # User login
│   │   ├── Register.jsx        # New user registration
│   │   ├── Profile.jsx         # User profile management
│   │   ├── MyBookings.jsx      # Booking history & upcoming
│   │   ├── AboutContact.jsx    # About & Contact pages
│   │   ├── SuperAdmin.jsx      # SuperAdmin dashboard
│   │   ├── MidAdmin.jsx        # MidAdmin dashboard
│   │   ├── Greeting.jsx        # Post-login welcome screen
│   │   └── ThankYou.jsx        # Booking confirmation
│   ├── services/
│   │   ├── distanceService.js  # Distance calculation (Haversine)
│   │   └── pricingService.js   # Fare & pricing logic
│   ├── utils/
│   │   └── themePreference.js  # Dark/light mode persistence
│   ├── App.jsx                 # Root app with routing & providers
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles & design tokens
├── index.html                  # HTML entry point
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS plugins
├── vercel.json                 # Vercel deployment config
└── package.json                # Dependencies & scripts
```

---

## 🌐 Deployment

The project is configured for **Vercel** with SPA rewrite rules:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

To deploy:
1. Push to your GitHub repository
2. Import the project on [Easy-Ride-Platform](https://easyride-platform.vercel.app/)
3. Vercel auto-detects Vite and deploys — no configuration needed

---

## 🗺️ Coverage

EasyRide currently supports **50+ cities** across India, including:

> Bangalore · Mumbai · Delhi NCR · Hyderabad · Chennai · Pune · Kolkata · Goa · Ahmedabad · Jaipur *and more...*

---

## 📄 License

This project is **private** and intended for internal use only. All rights reserved.

---

<div align="center">

**Built with ❤️ in India**

*EasyRide — Making every journey effortless.*

</div>
