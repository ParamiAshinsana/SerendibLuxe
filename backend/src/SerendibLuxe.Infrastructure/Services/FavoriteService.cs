using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Common;
using SerendibLuxe.Application.Favorites;
using SerendibLuxe.Domain.Entities;
using SerendibLuxe.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace SerendibLuxe.Infrastructure.Services;

public sealed class FavoriteService : IFavoriteService
{
    private readonly SerendibLuxeDbContext _db;

    public FavoriteService(SerendibLuxeDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<FavoriteDto>> ListAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var items = await _db.FavoriteDestinations
            .AsNoTracking()
            .Where(f => f.UserId == userId)
            .Include(f => f.Destination)
            .OrderByDescending(f => f.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return items.Select(ToDto).ToList();
    }

    public async Task<FavoriteDto> AddAsync(Guid userId, Guid destinationId, CancellationToken cancellationToken = default)
    {
        var destination = await _db.Destinations
            .FirstOrDefaultAsync(d => d.Id == destinationId && d.IsPublished, cancellationToken)
            ?? throw AppException.NotFound("Destination not found.");

        var exists = await _db.FavoriteDestinations
            .AnyAsync(f => f.UserId == userId && f.DestinationId == destinationId, cancellationToken);
        if (exists)
        {
            throw AppException.Conflict("This destination is already in your favorites.");
        }

        var favorite = new FavoriteDestination
        {
            UserId = userId,
            DestinationId = destinationId,
            Destination = destination,
        };

        _db.FavoriteDestinations.Add(favorite);
        await _db.SaveChangesAsync(cancellationToken);
        return ToDto(favorite);
    }

    public async Task RemoveAsync(Guid userId, Guid destinationId, CancellationToken cancellationToken = default)
    {
        var favorite = await _db.FavoriteDestinations
            .FirstOrDefaultAsync(f => f.UserId == userId && f.DestinationId == destinationId, cancellationToken)
            ?? throw AppException.NotFound("Favorite not found.");

        _db.FavoriteDestinations.Remove(favorite);
        await _db.SaveChangesAsync(cancellationToken);
    }

    private static FavoriteDto ToDto(FavoriteDestination favorite) =>
        new(
            favorite.Id,
            favorite.DestinationId,
            favorite.Destination!.Name,
            favorite.Destination.Slug,
            favorite.Destination.Region,
            favorite.Destination.Summary,
            favorite.CreatedAtUtc);
}
