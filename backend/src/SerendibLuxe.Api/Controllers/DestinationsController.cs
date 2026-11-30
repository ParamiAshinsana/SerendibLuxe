using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Destinations;
using SerendibLuxe.Infrastructure.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace SerendibLuxe.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class DestinationsController : ControllerBase
{
    private readonly SerendibLuxeDbContext _db;
    private readonly ICurrentUser _currentUser;

    public DestinationsController(SerendibLuxeDbContext db, ICurrentUser currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<DestinationListItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<DestinationListItemDto>>> List(CancellationToken cancellationToken)
    {
        var favoriteIds = await GetFavoriteIdsAsync(cancellationToken);

        var destinations = await _db.Destinations
            .AsNoTracking()
            .Where(d => d.IsPublished)
            .OrderBy(d => d.Name)
            .ToListAsync(cancellationToken);

        var items = destinations
            .Select(d => new DestinationListItemDto(
                d.Id,
                d.Name,
                d.Slug,
                d.Region,
                d.Summary,
                favoriteIds.Contains(d.Id)))
            .ToList();

        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(DestinationDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DestinationDetailDto>> Get(Guid id, CancellationToken cancellationToken)
    {
        var destination = await _db.Destinations
            .AsNoTracking()
            .FirstOrDefaultAsync(d => d.Id == id && d.IsPublished, cancellationToken);

        if (destination is null)
        {
            return NotFound();
        }

        var favoriteIds = await GetFavoriteIdsAsync(cancellationToken);
        return Ok(new DestinationDetailDto(
            destination.Id,
            destination.Name,
            destination.Slug,
            destination.Region,
            destination.Summary,
            destination.Description,
            destination.Latitude,
            destination.Longitude,
            favoriteIds.Contains(destination.Id)));
    }

    private async Task<HashSet<Guid>> GetFavoriteIdsAsync(CancellationToken cancellationToken)
    {
        if (!_currentUser.IsAuthenticated || _currentUser.UserId is null)
        {
            return [];
        }

        var ids = await _db.FavoriteDestinations
            .AsNoTracking()
            .Where(f => f.UserId == _currentUser.UserId)
            .Select(f => f.DestinationId)
            .ToListAsync(cancellationToken);

        return ids.ToHashSet();
    }
}
