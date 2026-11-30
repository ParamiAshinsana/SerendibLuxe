# Database design (conceptual)

Primary store: **MySQL 8** via Entity Framework Core (Pomelo).

## Core entities

```mermaid
erDiagram
  User ||--o{ Booking : places
  User ||--o{ Itinerary : owns
  User }o--|| Role : has
  Itinerary ||--|{ ItineraryItem : contains
  ItineraryItem }o--o| Destination : references
  ItineraryItem }o--o| TravelPackage : references
  Booking ||--|{ BookingLine : includes
  Booking ||--o| PaymentTransaction : settles
  ServiceProvider ||--o{ AvailabilitySlot : offers
  TourGuideProfile }o--|| User : extends
  Destination ||--o{ Review : receives
```

## Tables (planned)

| Table | Notes |
| --- | --- |
| `Users`, `Roles`, `UserRoles` | Auth & RBAC |
| `Destinations`, `TravelPackages`, `PackageInclusions` | Catalog |
| `Itineraries`, `ItineraryItems` | Saved plans; items ordered by day/sequence |
| `ServiceProviders`, `AvailabilitySlots` | Guides, transport |
| `Bookings`, `BookingLines` | Status workflow; optimistic concurrency token |
| `PaymentTransactions` | Sandbox refs; idempotency keys |
| `Reviews`, `Notifications`, `AuditLogs` | Engagement & compliance |

## Conventions

- UTC timestamps (`CreatedAt`, `UpdatedAt`).
- Soft delete optional for catalog entities.
- Money stored as `decimal(18,2)` with ISO currency code column.
- Booking rows use row version / concurrency token for conflict detection.

Migrations will live in `SerendibLuxe.Infrastructure` once the .NET SDK is available.
