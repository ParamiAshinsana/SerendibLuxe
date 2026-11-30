using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Common;
using SerendibLuxe.Application.Itineraries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SerendibLuxe.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ItinerariesController : ControllerBase
{
    private readonly IItineraryPlanningService _planningService;
    private readonly ISavedItineraryService _savedItineraries;
    private readonly ICurrentUser _currentUser;

    public ItinerariesController(
        IItineraryPlanningService planningService,
        ISavedItineraryService savedItineraries,
        ICurrentUser currentUser)
    {
        _planningService = planningService;
        _savedItineraries = savedItineraries;
        _currentUser = currentUser;
    }

    /// <summary>
    /// Request an AI-assisted itinerary draft. Final pricing and bookings are validated separately.
    /// </summary>
    [HttpPost("plan")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ItineraryPlanResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<ItineraryPlanResponse>> Plan(
        [FromBody] ItineraryPlanRequest request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.UserMessage))
        {
            return BadRequest(new { title = "BadRequest", status = 400, detail = "User message is required.", code = "request_error" });
        }

        var result = await _planningService.PlanAsync(request, cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    [Authorize]
    [ProducesResponseType(typeof(SavedItineraryDetailDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<SavedItineraryDetailDto>> Create(
        [FromBody] SaveItineraryRequest request,
        CancellationToken cancellationToken)
    {
        var created = await _savedItineraries.CreateAsync(_currentUser.RequireUserId(), request, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpGet]
    [Authorize]
    [ProducesResponseType(typeof(IReadOnlyList<SavedItinerarySummaryDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<SavedItinerarySummaryDto>>> List(CancellationToken cancellationToken)
    {
        var items = await _savedItineraries.ListAsync(_currentUser.RequireUserId(), cancellationToken);
        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(SavedItineraryDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SavedItineraryDetailDto>> Get(Guid id, CancellationToken cancellationToken)
    {
        var item = await _savedItineraries.GetAsync(_currentUser.RequireUserId(), id, cancellationToken);
        return Ok(item);
    }

    [HttpPut("{id:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(SavedItineraryDetailDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<SavedItineraryDetailDto>> Update(
        Guid id,
        [FromBody] UpdateSavedItineraryRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _savedItineraries.UpdateAsync(_currentUser.RequireUserId(), id, request, cancellationToken);
        return Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _savedItineraries.DeleteAsync(_currentUser.RequireUserId(), id, cancellationToken);
        return NoContent();
    }
}
