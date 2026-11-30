using System.ComponentModel.DataAnnotations;

namespace SerendibLuxe.Application.Itineraries;

public sealed record SaveItineraryRequest(
    [Required, MinLength(2), MaxLength(300)] string Title,
    DateOnly? StartDate,
    DateOnly? EndDate,
    decimal? BudgetAmount,
    [MaxLength(3)] string CurrencyCode,
    ItineraryPlanResponse? Plan);
