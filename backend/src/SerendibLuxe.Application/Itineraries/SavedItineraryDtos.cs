namespace SerendibLuxe.Application.Itineraries;

public sealed record SavedItinerarySummaryDto(
    Guid Id,
    string Title,
    DateOnly? StartDate,
    DateOnly? EndDate,
    decimal? BudgetAmount,
    string CurrencyCode,
    int ItemCount,
    DateTime CreatedAtUtc);

public sealed record SavedItineraryDetailDto(
    Guid Id,
    string Title,
    DateOnly? StartDate,
    DateOnly? EndDate,
    decimal? BudgetAmount,
    string CurrencyCode,
    IReadOnlyList<SavedItineraryItemDto> Items);

public sealed record SavedItineraryItemDto(
    Guid Id,
    int DayNumber,
    int SortOrder,
    string Title,
    string? Notes,
    decimal? EstimatedCost,
    string? CurrencyCode,
    string? DestinationName);
