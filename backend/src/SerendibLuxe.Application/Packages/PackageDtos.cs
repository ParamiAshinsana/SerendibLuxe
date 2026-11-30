namespace SerendibLuxe.Application.Packages;

public sealed record PackageQuery(
    Guid? DestinationId,
    string? Search,
    int? MinDurationDays,
    int? MaxDurationDays,
    decimal? MinPrice,
    decimal? MaxPrice);

public sealed record TravelPackageDto(
    Guid Id,
    string Name,
    string Slug,
    string? Summary,
    string? Description,
    int DurationDays,
    decimal BasePrice,
    string CurrencyCode,
    Guid? DestinationId,
    string? DestinationName,
    string? DestinationRegion);
