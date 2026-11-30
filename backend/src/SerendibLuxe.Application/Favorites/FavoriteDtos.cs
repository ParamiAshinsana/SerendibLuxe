namespace SerendibLuxe.Application.Favorites;

public sealed record FavoriteDto(
    Guid Id,
    Guid DestinationId,
    string Name,
    string Slug,
    string Region,
    string? Summary,
    DateTime CreatedAtUtc);
