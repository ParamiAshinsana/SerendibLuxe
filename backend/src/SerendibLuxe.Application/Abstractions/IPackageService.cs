using SerendibLuxe.Application.Packages;

namespace SerendibLuxe.Application.Abstractions;

public interface IPackageService
{
    Task<IReadOnlyList<TravelPackageDto>> ListAsync(PackageQuery query, CancellationToken cancellationToken = default);
    Task<TravelPackageDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
}
