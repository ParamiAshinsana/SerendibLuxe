using SerendibLuxe.Application.Itineraries;

namespace SerendibLuxe.Application.Abstractions;

public interface IItineraryPlanningService
{
    Task<ItineraryPlanResponse> PlanAsync(
        ItineraryPlanRequest request,
        CancellationToken cancellationToken = default);
}
