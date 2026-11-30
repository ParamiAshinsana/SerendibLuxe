# System architecture

## Logical view

```mermaid
flowchart TB
  subgraph clients [Clients]
    Web[React SPA]
  end

  subgraph core [Core platform]
    API[ASP.NET Core API]
    DB[(MySQL 8)]
  end

  subgraph ai [AI plane]
    AIS[FastAPI + LangGraph]
    LLM[LLM API]
  end

  subgraph external [External integrations]
    Weather[Weather API]
    Maps[Maps / Routing API]
    FX[Exchange rates]
    Pay[Payment sandbox]
  end

  Web -->|HTTPS REST| API
  API --> DB
  API -->|Itinerary request| AIS
  AIS --> LLM
  API --> Weather
  API --> Maps
  API --> FX
  API --> Pay
  AIS -->|Read-only catalog snapshot| API
```

## Backend layering

| Layer | Project | Responsibility |
| --- | --- | --- |
| Presentation | `SerendibLuxe.Api` | Controllers, auth, validation, OpenAPI |
| Application | `SerendibLuxe.Application` | Use cases, DTOs, interfaces |
| Domain | `SerendibLuxe.Domain` | Entities, enums, domain rules |
| Infrastructure | `SerendibLuxe.Infrastructure` | EF Core, repositories, external clients |

## Trust boundaries

- **AI service** proposes itineraries; it does not create bookings or set authoritative prices.
- **API** validates permissions, inventory, pricing rules, and persists bookings inside transactions.
- **Payment provider** callbacks verified and processed idempotently on the API.

## Communication

- Frontend ↔ API: JSON REST, JWT bearer auth.
- API ↔ AI: REST contract (`POST /v1/itinerary/plan`) with structured request/response schemas shared via documentation (future: OpenAPI package or JSON Schema).

## Local runtime

`docker-compose.yml` runs MySQL, AI service, API, and static frontend. Individual services can run natively during development (see root README).
