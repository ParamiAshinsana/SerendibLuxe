using SerendibLuxe.Application.Favorites;

namespace SerendibLuxe.Application.Abstractions;

public interface IFavoriteService
{
    Task<IReadOnlyList<FavoriteDto>> ListAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<FavoriteDto> AddAsync(Guid userId, Guid destinationId, CancellationToken cancellationToken = default);
    Task RemoveAsync(Guid userId, Guid destinationId, CancellationToken cancellationToken = default);
}
