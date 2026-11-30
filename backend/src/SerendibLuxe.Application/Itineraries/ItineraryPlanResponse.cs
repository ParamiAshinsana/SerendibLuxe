namespace SerendibLuxe.Application.Itineraries;

public sealed record ItineraryPlanResponse(
    string Title,
    IReadOnlyList<ItineraryDayPlan> Days,
    decimal? EstimatedTotal,
    string CurrencyCode,
    IReadOnlyList<string> Warnings,
    string Source);

public sealed record ItineraryDayPlan(
    int DayNumber,
    IReadOnlyList<ItineraryActivityPlan> Activities);

public sealed record ItineraryActivityPlan(
    string Title,
    string? DestinationSlug,
    string? Notes,
    decimal? EstimatedCost,
    string? CurrencyCode);
