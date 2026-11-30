using SerendibLuxe.Domain.Entities;
using SerendibLuxe.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace SerendibLuxe.Api.Tests;

public sealed class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    public static readonly Guid EllaId = Guid.Parse("11111111-1111-1111-1111-111111111111");
    public static readonly Guid GalleId = Guid.Parse("22222222-2222-2222-2222-222222222222");
    public static readonly Guid UnpublishedDestinationId = Guid.Parse("33333333-3333-3333-3333-333333333333");
    public static readonly Guid HillCountryPackageId = Guid.Parse("44444444-4444-4444-4444-444444444444");
    public static readonly Guid UnpublishedPackageId = Guid.Parse("55555555-5555-5555-5555-555555555555");

    private readonly string _databaseName = $"serendibluxe-tests-{Guid.NewGuid():N}";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.ConfigureTestServices(services =>
        {
            var remove = services
                .Where(d =>
                    d.ServiceType == typeof(DbContextOptions<SerendibLuxeDbContext>) ||
                    d.ServiceType == typeof(SerendibLuxeDbContext) ||
                    d.ServiceType == typeof(DbContextOptions) ||
                    (d.ServiceType.IsGenericType
                     && d.ServiceType.GetGenericTypeDefinition() == typeof(DbContextOptions<>)))
                .ToList();
            foreach (var descriptor in remove)
            {
                services.Remove(descriptor);
            }

            services.AddDbContext<SerendibLuxeDbContext>(options =>
                options.UseInMemoryDatabase(_databaseName));
        });
    }

    public HttpClient CreateSeededClient()
    {
        var client = CreateClient();
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<SerendibLuxeDbContext>();
        db.Database.EnsureCreated();
        if (!db.Destinations.Any())
        {
            Seed(db);
        }

        return client;
    }

    private static void Seed(SerendibLuxeDbContext db)
    {
        db.Destinations.AddRange(
            new Destination
            {
                Id = EllaId,
                Name = "Ella",
                Slug = "ella",
                Region = "Uva",
                Summary = "Hill-country village",
                IsPublished = true,
            },
            new Destination
            {
                Id = GalleId,
                Name = "Galle",
                Slug = "galle",
                Region = "Southern",
                Summary = "Coastal fort city",
                IsPublished = true,
            },
            new Destination
            {
                Id = UnpublishedDestinationId,
                Name = "Hidden Cove",
                Slug = "hidden-cove",
                Region = "Southern",
                IsPublished = false,
            });

        db.TravelPackages.AddRange(
            new TravelPackage
            {
                Id = HillCountryPackageId,
                Name = "Hill Country Tea Trail",
                Slug = "hill-country-tea-trail",
                Summary = "Kandy to Ella",
                Description = "Four-day tea country circuit",
                DurationDays = 4,
                BasePrice = 285000m,
                CurrencyCode = "LKR",
                DestinationId = EllaId,
                IsPublished = true,
            },
            new TravelPackage
            {
                Id = UnpublishedPackageId,
                Name = "Draft Package",
                Slug = "draft-package",
                DurationDays = 2,
                BasePrice = 1000m,
                IsPublished = false,
            });

        db.SaveChanges();
    }
}
