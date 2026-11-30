using SerendibLuxe.Application.Bookings;

namespace SerendibLuxe.Application.Abstractions;

public interface IBookingService
{
    Task<BookingDto> CreateAsync(Guid userId, CreateBookingRequest request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<BookingDto>> ListAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<BookingDto> GetAsync(Guid userId, Guid id, CancellationToken cancellationToken = default);
    Task<BookingDto> CancelAsync(Guid userId, Guid id, CancellationToken cancellationToken = default);
}
