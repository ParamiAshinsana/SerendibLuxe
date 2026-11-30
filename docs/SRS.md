# Software Requirements Specification (summary)

**Product:** SerendibLuxe AI — agentic travel planning and management for Sri Lanka  
**Version:** 0.1 (draft)  
**Status:** Phase 1 — foundation

## 1. Purpose

Provide a unified platform for travelers to discover, plan, book, and manage Sri Lanka trips, with AI-assisted itinerary generation, validated pricing and bookings on the core backend, and role-based portals for guides, coordinators, and administrators.

## 2. User roles

| Role | Capabilities (high level) |
| --- | --- |
| Traveler | Register, profile, explore destinations/packages, AI itineraries, favorites, bookings, payments (sandbox), history |
| Tour guide | Profile, expertise, availability, assigned bookings |
| Chauffeur / transport | Optional scope: vehicle/availability, assignments |
| Travel coordinator | Review itineraries, assignments, coordination |
| Administrator | Users, destinations, packages, services, bookings, pricing, settings, reports |

All authorization enforced **server-side** (RBAC).

## 3. Functional requirements (selected)

### 3.1 Travel planning

- Collect preferences: budget, duration, group size, dates, activities, transport.
- Generate structured itineraries via multi-agent AI workflow (LangGraph).
- AI must not invent prices, availability, or destination facts; use backend/catalog data.
- User can edit, save, and revisit plans; favorites for destinations.
- Route ordering and durations from mapping provider where available; weather from external API.
- Display LKR and USD; conversion via external rates if implemented.
- **Final prices and bookings** computed and validated by ASP.NET backend only.

### 3.2 Bookings & payments

- Review itinerary + estimated cost before booking.
- Transactional booking creation; concurrency control against double booking.
- Payment sandbox first; idempotent webhook handling; no raw card storage.

### 3.3 Management

- Admin CRUD for catalog and platform data.
- Provider portals per role.
- Reports: bookings, revenue, popular destinations, feedback, performance (as scope allows).

## 4. Non-functional requirements

- Security: hashed passwords, JWT/session auth, validation, secrets via environment.
- Reliability: graceful degradation when AI or external APIs fail; structured logging; health checks.
- Testing: .NET unit/integration, Vitest + RTL (frontend), pytest (AI), Playwright (E2E).
- Deployability: Docker Compose locally; cloud-ready layout.

## 5. AI service (multi-agent)

1. **Intent / preferences** — parse user request.
2. **Destination suitability** — match catalog + weather + preferences.
3. **Routing / transport** — sequence and legs from mapping data.
4. **Budget review** — flag over-budget, unrealistic schedules, missing costs.

Coordinator merges outputs into a **structured itinerary DTO** returned to the backend.

## 6. Out of scope (initial release)

- Live payment gateway production credentials.
- Real-time fleet GPS.
- Commercial branding/legal clearance.

## 7. Documentation deliverables

Architecture diagrams, ER diagram, OpenAPI, AI workflow design, security notes, test results, install guide, user guides, academic project report.
