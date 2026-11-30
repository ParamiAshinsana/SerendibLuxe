# SerendibLuxe API

Layered ASP.NET Core 8 Web API.

## Projects

- `SerendibLuxe.Api` — HTTP surface
- `SerendibLuxe.Application` — use cases and DTOs
- `SerendibLuxe.Domain` — entities
- `SerendibLuxe.Infrastructure` — EF Core (MySQL), AI HTTP client, JWT, password hashing
- `SerendibLuxe.Api.Tests` — isolated in-memory API tests (does not use your MySQL database)

## Commands

```bash
dotnet restore
dotnet build
dotnet run --project src/SerendibLuxe.Api
```

Swagger: http://localhost:8080/swagger  
Health: http://localhost:8080/health

## EF Core migrations

The initial schema is already in the repository (`Persistence/Migrations`). Apply it to MySQL after the `serendibluxe` database and user exist:

```bash
dotnet tool install --global dotnet-ef
dotnet ef database update -p src/SerendibLuxe.Infrastructure -s src/SerendibLuxe.Api
```

To add a later migration:

```bash
dotnet ef migrations add MigrationName -p src/SerendibLuxe.Infrastructure -s src/SerendibLuxe.Api --output-dir Persistence/Migrations
dotnet ef database update -p src/SerendibLuxe.Infrastructure -s src/SerendibLuxe.Api
```

Connection string: `src/SerendibLuxe.Api/appsettings.json` → `ConnectionStrings:Default`.

In Development, the API also applies pending migrations and seeds published destinations/packages if the catalog is empty.

## Tests

```bash
dotnet test tests/SerendibLuxe.Api.Tests/SerendibLuxe.Api.Tests.csproj
```

These tests use EF Core InMemory and never touch the local `serendibluxe` MySQL database.

## Auth

JWT settings live in `appsettings.json` under `Jwt`. Use `Authorization: Bearer <token>` for private endpoints. Configure the token in Swagger with the Bearer scheme.
