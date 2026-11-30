using SerendibLuxe.Domain.Entities;

namespace SerendibLuxe.Infrastructure.Persistence;

public static class CatalogSeeder
{
    public static async Task SeedIfEmptyAsync(SerendibLuxeDbContext db, CancellationToken cancellationToken = default)
    {
        if (db.Destinations.Any())
        {
            return;
        }

        var kandy = NewDestination("Kandy", "kandy", "Central", "Sacred city and cultural capital of the hill country.");
        var sigiriya = NewDestination("Sigiriya", "sigiriya", "North Central", "Ancient rock fortress and UNESCO World Heritage Site.");
        var ella = NewDestination("Ella", "ella", "Uva", "Hill-country village known for viewpoints and tea country walks.");
        var nuwaraEliya = NewDestination("Nuwara Eliya", "nuwara-eliya", "Central", "Cool-climate tea plantations and colonial heritage.");
        var galle = NewDestination("Galle", "galle", "Southern", "UNESCO-listed Dutch fort and coastal luxury stays.");
        var colombo = NewDestination("Colombo", "colombo", "Western", "Sri Lanka's commercial capital and gateway city.");
        var dambulla = NewDestination("Dambulla", "dambulla", "Central", "Cave temple complex on the cultural triangle route.");

        db.Destinations.AddRange(kandy, sigiriya, ella, nuwaraEliya, galle, colombo, dambulla);

        db.TravelPackages.AddRange(
            new TravelPackage
            {
                Name = "Hill Country Tea Trail",
                Slug = "hill-country-tea-trail",
                Summary = "Kandy to Ella by rail, tea estates, and boutique stays.",
                Description = "A four-day luxury hill-country circuit with a private coordinator, scenic train seating, and curated tea-estate visits.",
                DurationDays = 4,
                BasePrice = 285000m,
                CurrencyCode = "LKR",
                DestinationId = ella.Id,
                IsPublished = true,
            },
            new TravelPackage
            {
                Name = "Cultural Triangle Heritage",
                Slug = "cultural-triangle-heritage",
                Summary = "Sigiriya, Dambulla, and Kandy with expert guiding.",
                Description = "Three days among UNESCO sites with a licensed guide, private vehicle, and luxury lodge nights.",
                DurationDays = 3,
                BasePrice = 320000m,
                CurrencyCode = "LKR",
                DestinationId = sigiriya.Id,
                IsPublished = true,
            },
            new TravelPackage
            {
                Name = "Galle Fort Coastal Escape",
                Slug = "galle-fort-coastal-escape",
                Summary = "Boutique fort stay with southern-coast day experiences.",
                Description = "Two nights inside Galle Fort with a chauffeur, sunset ramparts walk, and optional whale-watching add-on.",
                DurationDays = 3,
                BasePrice = 240000m,
                CurrencyCode = "LKR",
                DestinationId = galle.Id,
                IsPublished = true,
            });

        await db.SaveChangesAsync(cancellationToken);
    }

    private static Destination NewDestination(string name, string slug, string region, string summary) =>
        new()
        {
            Name = name,
            Slug = slug,
            Region = region,
            Summary = summary,
            Description = summary,
            IsPublished = true,
        };
}
