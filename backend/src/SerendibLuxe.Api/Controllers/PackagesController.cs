using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Packages;
using Microsoft.AspNetCore.Mvc;

namespace SerendibLuxe.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class PackagesController : ControllerBase
{
    private readonly IPackageService _packages;

    public PackagesController(IPackageService packages)
    {
        _packages = packages;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<TravelPackageDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<TravelPackageDto>>> List(
        [FromQuery] Guid? destinationId,
        [FromQuery] string? search,
        [FromQuery] int? minDurationDays,
        [FromQuery] int? maxDurationDays,
        [FromQuery] decimal? minPrice,
        [FromQuery] decimal? maxPrice,
        CancellationToken cancellationToken)
    {
        var query = new PackageQuery(destinationId, search, minDurationDays, maxDurationDays, minPrice, maxPrice);
        var items = await _packages.ListAsync(query, cancellationToken);
        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(TravelPackageDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TravelPackageDto>> Get(Guid id, CancellationToken cancellationToken)
    {
        var item = await _packages.GetByIdAsync(id, cancellationToken);
        return Ok(item);
    }
}
