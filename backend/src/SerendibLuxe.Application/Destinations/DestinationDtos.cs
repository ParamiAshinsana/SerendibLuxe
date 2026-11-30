namespace SerendibLuxe.Application.Destinations;

public sealed record DestinationListItemDto(
    Guid Id,
    string Name,
    string Slug,
    string Region,
    string? Summary,
    bool IsFavorite);

public sealed record DestinationDetailDto(
    Guid Id,
    string Name,
    string Slug,
    string Region,
    string? Summary,
    string? Description,
    decimal? Latitude,
    decimal? Longitude,
    bool IsFavorite);

public sealed record UpsertDestinationRequest(
    string Name,
    string Slug,
    string Region,
    string? Summary,
    string? Description,
    decimal? Latitude,
    decimal? Longitude,
    bool IsPublished);
