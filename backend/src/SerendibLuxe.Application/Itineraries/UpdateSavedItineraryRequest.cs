using System.ComponentModel.DataAnnotations;

namespace SerendibLuxe.Application.Itineraries;

public sealed record UpdateSavedItineraryRequest(
    [Required, MinLength(2), MaxLength(300)] string Title,
    DateOnly? StartDate,
    DateOnly? EndDate,
    decimal? BudgetAmount,
    [MaxLength(3)] string CurrencyCode,
    IReadOnlyList<UpdateItineraryItemRequest> Items);

public sealed record UpdateItineraryItemRequest(
    Guid? Id,
    [Range(1, 365)] int DayNumber,
    int SortOrder,
    [Required, MinLength(1), MaxLength(300)] string Title,
    string? Notes,
    decimal? EstimatedCost,
    string? CurrencyCode,
    Guid? DestinationId);
