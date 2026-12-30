# YatraSetu — AI-Powered Smart Travel Planning Platform

**Tagline:** *"Your Journey. Your Budget. Your Perfect Plan."*

YatraSetu is a full-stack, responsive, modular travel-planning web application built with **HTML5, CSS3, Vanilla JavaScript (ES6+)** on the frontend and **Node.js, Express.js, PostgreSQL, and Redis** on the backend.

---

## Architecture Highlights

- **Frontend (No React/Angular/Vue):** Modular ES6+ scripts using the Fetch API, pure-SVG budget charts, Leaflet/OpenStreetMap + SVG fallback route maps, bespoke responsive CSS design system (`Outfit` + `Plus Jakarta Sans`, Deep Emerald `#087F5B`, Dark Navy `#102A43`, Warm Orange `#FF9F43`).
- **Landing Page (`frontend/index.html`):** Dedicated product introduction & showcase with all 11 sections — hero, intro, 4-step workflow, 8 category image cards, why choose YatraSetu, featured destinations, features, clearly labeled demo testimonials, FAQ accordion, and footer. No questionnaire on the landing page.
- **9-Step Smart Trip Planner (`frontend/pages/planner.html`):** Budget presets/custom + basis, domestic/international searchable destination picker, 14 image-based multi-select categories, travellers/dates, 8 accommodation types + room options, 6 strict dietary options + 5 dining styles, 8 transport modes, duration (1–30/custom), 10 travel styles, and final review screen. Plan freely without registration.
- **Smart Itinerary & Budget Engine:** Realistic paced schedules with rest periods, travel buffers, 8-category expense breakdowns, emergency buffer, shortfall detection, and practical cost-saving alternatives. Never silently exceeds your selected budget.
- **Honest Data Labeling:** Sample/estimated hotels, ratings, dining spots, and transport fares are explicitly labeled as `sample` or `estimated` whenever live external travel APIs are not configured. No fabricated booking links or fake ticket availability.
- **Strict Dietary Filtering:** Dedicated filtering for Vegetarian, Pure Veg, Jain Food (excluding onion, garlic, root vegetables, and non-veg), Vegan, Non-Veg, and No Preference.
- **Trip Dashboard (`frontend/pages/dashboard.html`):** Day-wise timeline, SVG Donut + bar budget charts, sample hotels, food, transport comparison, interactive map with "Open Maps" links, save/edit/regenerate/delete, cost comparison table, print-to-PDF layout, secure token share links (`shared.html`), and context-aware AI Travel Assistant drawer.
- **Security:** HttpOnly JWT access/refresh cookies, double-submit CSRF protection, `helmet` security headers & CSP, CORS allowlist, input sanitization, Zod validation, bcrypt password hashing, per-route rate limiting, parameterized PostgreSQL queries, and server-side-only AI API keys.
- **Scalability Design:** Stateless Express backend, PostgreSQL connection pooling, Redis response caching (with bounded in-process fallback), gzip compression, pagination, lazy-loaded images, Nginx HTTPS upstream example, Dockerfile (non-root Node 20 Alpine), and Docker Compose.

> **Concurrency Note:** The architecture is engineered to scale toward 500+ concurrent users using stateless workers, connection pooling, and Redis caching. **Do not claim 500+ concurrent users are guaranteed** until you execute the included `k6` or `Artillery` load tests against your actual production infrastructure and inspect latency, error rate, DB pool saturation, CPU, and memory.

---

## Project Structure

```text
YatraSetu/
├── frontend/
│   ├── index.html
│   ├── pages/         (planner, dashboard, auth, destinations, shared, profile)
│   ├── css/           (variables, base, landing, planner, dashboard, auth)
│   ├── js/            (config, api, utils, components, charts, map, assistant, page modules)
│   └── assets/images/ (hero + destination category photography)
├── backend/
│   ├── package.json
│   └── src/
│       ├── config/    (env, db, redis, logger)
│       ├── middleware/(auth, errorHandler, rateLimit, security, validate)
│       ├── validators/
│       ├── models/    (catalog.data, store, user, destination, trip)
│       ├── services/  (auth, budget, itinerary, recommendation, assistant, email)
│       ├── controllers/
│       ├── routes/
│       ├── utils/
│       ├── app.js
│       └── server.js
├── database/
│   ├── migrations/    (001_initial_schema.sql covering all 15 tables + reset tokens, run.js)
│   └── seeds/         (001_seed_data.sql, run.js)
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── security/
│   └── load/          (k6-tripzen.js, artillery-tripzen.yml)
├── Dockerfile
├── docker-compose.yml
├── nginx.conf.example
└── .env.example
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js `>= 18.18`
- PostgreSQL `>= 14` (optional for demo mode with `DATA_STORE=memory`)
- Redis `>= 6` (optional; falls back to bounded in-process cache if unavailable)

### 1. Configure Environment
```bash
cp .env.example .env
# Edit .env with strong random JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, and DB credentials.
# For quick local demo without PostgreSQL/Redis, set:
#   DATA_STORE=memory
#   REDIS_ENABLED=false
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Run Database Migrations & Seeds (PostgreSQL mode)
```bash
npm run migrate
npm run seed
```

### 4. Start Server
```bash
npm run dev
# Visit http://localhost:3000
# Health check: http://localhost:3000/api/health
```

### Docker Compose (Production-Ready Stack)
```bash
docker compose up --build -d
```

---

## Testing & Load Testing

```bash
cd backend
npm test              # Runs unit, integration & security tests via Node test runner
npm run test:unit
npm run test:integration
npm run test:security

# Load testing (requires k6 or artillery installed)
npm run load:k6
npm run load:artillery
```

---

## API Overview

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `GET` | `/api/health` | Public | Service, PostgreSQL pool, Redis, memory health |
| `GET` | `/api/config/public` | Public | Non-secret runtime config (never exposes API keys) |
| `POST` | `/api/auth/register` | Public | Create account + HttpOnly JWT + CSRF cookie |
| `POST` | `/api/auth/login` | Public | Sign in |
| `POST` | `/api/auth/logout` | Public | Clear session cookies |
| `POST` | `/api/auth/forgot-password` | Public | Generate hashed reset token link |
| `POST` | `/api/auth/reset-password` | Public | Consume reset token & update password |
| `GET` | `/api/auth/me` | Required | Current user & profile |
| `PUT` | `/api/auth/profile` | Required | Update profile & default travel preferences |
| `GET` | `/api/categories` | Public | Cached 14 travel categories |
| `GET` | `/api/destinations` | Optional | Search/filter/paginate destinations (Redis-cached) |
| `POST` | `/api/destinations/:slug/save` | Required | Toggle favourite destination |
| `POST` | `/api/trips/generate` | Public | Generate itinerary, budget, stays, food, transport |
| `POST` | `/api/trips` | Required | Save generated trip to PostgreSQL |
| `GET` | `/api/trips` | Required | List user's saved trips |
| `GET` | `/api/trips/:id` | Required | Full trip details |
| `POST` | `/api/trips/:id/regenerate` | Required | Regenerate saved trip with new parameters |
| `DELETE` | `/api/trips/:id` | Required | Delete saved trip |
| `POST` | `/api/trips/:id/share` | Required | Create expiring read-only share token |
| `GET` | `/api/shared/:token` | Public | View shared trip |
| `POST` | `/api/assistant/chat` | Optional | Context-aware AI assistant (OpenAI/Gemini/fallback) |
