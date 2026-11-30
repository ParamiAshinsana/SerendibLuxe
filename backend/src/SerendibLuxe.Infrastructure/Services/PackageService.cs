using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Common;
using SerendibLuxe.Application.Packages;
using SerendibLuxe.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace SerendibLuxe.Infrastructure.Services;

public sealed class PackageService : IPackageService
{
    private readonly SerendibLuxeDbContext _db;

    public PackageService(SerendibLuxeDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<TravelPackageDto>> ListAsync(
        PackageQuery query,
        CancellationToken cancellationToken = default)
    {
        var packages = _db.TravelPackages
            .AsNoTracking()
            .Where(p => p.IsPublished)
            .Include(p => p.Destination)
            .AsQueryable();

        if (query.DestinationId is Guid destinationId)
        {
            packages = packages.Where(p => p.DestinationId == destinationId);
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim();
            packages = packages.Where(p =>
                p.Name.Contains(term) ||
                (p.Summary != null && p.Summary.Contains(term)) ||
                (p.Destination != null && p.Destination.Name.Contains(term)));
        }

        if (query.MinDurationDays is int minDays)
        {
            packages = packages.Where(p => p.DurationDays >= minDays);
        }

        if (query.MaxDurationDays is int maxDays)
        {
            packages = packages.Where(p => p.DurationDays <= maxDays);
        }

        if (query.MinPrice is decimal minPrice)
        {
            packages = packages.Where(p => p.BasePrice >= minPrice);
        }

        if (query.MaxPrice is decimal maxPrice)
        {
            packages = packages.Where(p => p.BasePrice <= maxPrice);
        }

        var items = await packages
            .OrderBy(p => p.Name)
            .ToListAsync(cancellationToken);

        return items.Select(ToDto).ToList();
    }

    public async Task<TravelPackageDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var package = await _db.TravelPackages
            .AsNoTracking()
            .Include(p => p.Destination)
            .FirstOrDefaultAsync(p => p.Id == id && p.IsPublished, cancellationToken);

        return package is null
            ? throw AppException.NotFound("Package not found.")
            : ToDto(package);
    }

    private static TravelPackageDto ToDto(Domain.Entities.TravelPackage p) =>
        new(
            p.Id,
            p.Name,
            p.Slug,
            p.Summary,
            p.Description,
            p.DurationDays,
            p.BasePrice,
            p.CurrencyCode,
            p.DestinationId,
            p.Destination?.Name,
            p.Destination?.Region);
}
