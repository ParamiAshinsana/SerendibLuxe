using SerendibLuxe.Application.Itineraries;

namespace SerendibLuxe.Application.Abstractions;

public interface ISavedItineraryService
{
    Task<SavedItineraryDetailDto> CreateAsync(Guid userId, SaveItineraryRequest request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<SavedItinerarySummaryDto>> ListAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<SavedItineraryDetailDto> GetAsync(Guid userId, Guid id, CancellationToken cancellationToken = default);
    Task<SavedItineraryDetailDto> UpdateAsync(Guid userId, Guid id, UpdateSavedItineraryRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid userId, Guid id, CancellationToken cancellationToken = default);
}
