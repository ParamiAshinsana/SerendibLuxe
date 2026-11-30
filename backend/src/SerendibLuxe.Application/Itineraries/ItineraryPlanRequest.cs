namespace SerendibLuxe.Application.Itineraries;

public sealed record ItineraryPlanRequest(
    string UserMessage,
    decimal? BudgetAmount,
    string CurrencyCode,
    int? DurationDays,
    DateOnly? StartDate,
    IReadOnlyList<string> PreferredDestinations,
    IReadOnlyList<string> Interests,
    int GroupSize);
