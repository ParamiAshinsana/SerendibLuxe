using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Common;
using SerendibLuxe.Application.Favorites;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SerendibLuxe.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class FavoritesController : ControllerBase
{
    private readonly IFavoriteService _favorites;
    private readonly ICurrentUser _currentUser;

    public FavoritesController(IFavoriteService favorites, ICurrentUser currentUser)
    {
        _favorites = favorites;
        _currentUser = currentUser;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<FavoriteDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<FavoriteDto>>> List(CancellationToken cancellationToken)
    {
        var items = await _favorites.ListAsync(_currentUser.RequireUserId(), cancellationToken);
        return Ok(items);
    }

    [HttpPost("{destinationId:guid}")]
    [ProducesResponseType(typeof(FavoriteDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<FavoriteDto>> Add(Guid destinationId, CancellationToken cancellationToken)
    {
        var favorite = await _favorites.AddAsync(_currentUser.RequireUserId(), destinationId, cancellationToken);
        return Created($"/api/favorites/{destinationId}", favorite);
    }

    [HttpDelete("{destinationId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Remove(Guid destinationId, CancellationToken cancellationToken)
    {
        await _favorites.RemoveAsync(_currentUser.RequireUserId(), destinationId, cancellationToken);
        return NoContent();
    }
}
