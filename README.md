# SerendibLuxe AI

Agentic AI-powered luxury travel planning and management platform for Sri Lanka.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS, Vite |
| Backend | ASP.NET Core Web API, C#, Entity Framework Core |
| Database | MySQL 8 (Pomelo EF provider) |
| AI service | Python, FastAPI, LangGraph, LLM API |

## Repository layout

```
SerendibLuxe/
├── docs/                 # SRS, architecture, API notes, DB design
├── frontend/             # Traveler & portal UI (React)
├── backend/              # Core API, booking, auth, pricing validation
├── ai-service/           # Multi-agent itinerary planning (FastAPI)
└── docker-compose.yml    # Local full stack (when Docker is installed)
```

## Prerequisites

- **Node.js** 20+ (installed)
- **Python** 3.11+ (installed)
- **.NET SDK** 8.0+ — [Download](https://dotnet.microsoft.com/download) (required for backend)
- **Docker Desktop** (optional, for MySQL + composed services)

## Quick start (development)

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Default: `http://localhost:5173`. Set `VITE_API_BASE_URL` in `.env` when the backend is running.

### AI service

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

OpenAPI: `http://localhost:8000/docs`

### Backend

After installing the .NET SDK:

```bash
cd backend
dotnet restore
dotnet run --project src/SerendibLuxe.Api
```

Swagger: `https://localhost:7xxx/swagger` (see launchSettings).

### MySQL

Use Docker Compose (`docker compose up mysql`) or a local MySQL 8 instance. Connection string in `backend/src/SerendibLuxe.Api/appsettings.json` (use user secrets or `.env` for passwords in development).

## Development phases

1. Requirements, architecture, database design, repository setup (**current**)
2. Authentication & RBAC
3. Destinations & packages
4. Itinerary planning & AI integration
5. Bookings & payment sandbox
6. Provider portals & admin dashboard
7. Testing, documentation, report

See [docs/SRS.md](docs/SRS.md) and [docs/architecture.md](docs/architecture.md).

## Security note

Never commit API keys, payment credentials, or production connection strings. Use environment variables and user secrets.
