using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Bookings;
using SerendibLuxe.Application.Common;
using SerendibLuxe.Domain.Entities;
using SerendibLuxe.Domain.Enums;
using SerendibLuxe.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace SerendibLuxe.Infrastructure.Services;

public sealed class BookingService : IBookingService
{
    private readonly SerendibLuxeDbContext _db;
    private readonly ILogger<BookingService> _logger;

    public BookingService(SerendibLuxeDbContext db, ILogger<BookingService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<BookingDto> CreateAsync(
        Guid userId,
        CreateBookingRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.ItineraryId is null && request.PackageId is null)
        {
            throw AppException.BadRequest("A booking must reference a package or a saved itinerary.");
        }

        var guestCount = request.GuestCount < 1 ? 1 : request.GuestCount;
        if (guestCount > 50)
        {
            throw AppException.BadRequest("Guest count cannot exceed 50.");
        }

        Itinerary? itinerary = null;
        if (request.ItineraryId is Guid itineraryId)
        {
            itinerary = await _db.Itineraries
                .Include(i => i.Items)
                .FirstOrDefaultAsync(i => i.Id == itineraryId && i.UserId == userId, cancellationToken)
                ?? throw AppException.NotFound("Itinerary not found.");
        }

        TravelPackage? package = null;
        if (request.PackageId is Guid packageId)
        {
            package = await _db.TravelPackages
                .FirstOrDefaultAsync(p => p.Id == packageId && p.IsPublished, cancellationToken)
                ?? throw AppException.NotFound("Package not found.");
        }

        var (total, currency) = CalculateTotals(package, itinerary, guestCount);

        var booking = new Booking
        {
            UserId = userId,
            ItineraryId = itinerary?.Id,
            TravelPackageId = package?.Id,
            Reference = NewReference(),
            Status = BookingStatus.PendingPayment,
            TotalAmount = total,
            CurrencyCode = currency,
            GuestCount = guestCount,
            TravelStartDate = request.TravelStartDate ?? itinerary?.StartDate,
            Notes = request.Notes,
        };

        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync(cancellationToken);
        _logger.LogInformation("Created booking {Reference} for user {UserId}", booking.Reference, userId);

        return await GetAsync(userId, booking.Id, cancellationToken);
    }

    public async Task<IReadOnlyList<BookingDto>> ListAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var bookings = await _db.Bookings
            .AsNoTracking()
            .Where(b => b.UserId == userId)
            .Include(b => b.Itinerary)
            .Include(b => b.TravelPackage)
            .OrderByDescending(b => b.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return bookings.Select(ToDto).ToList();
    }

    public async Task<BookingDto> GetAsync(Guid userId, Guid id, CancellationToken cancellationToken = default)
    {
        var booking = await LoadOwnedAsync(userId, id, cancellationToken);
        return ToDto(booking);
    }

    public async Task<BookingDto> CancelAsync(Guid userId, Guid id, CancellationToken cancellationToken = default)
    {
        var booking = await LoadOwnedAsync(userId, id, cancellationToken);

        if (booking.Status is BookingStatus.Cancelled)
        {
            throw AppException.Conflict("This booking is already cancelled.");
        }

        if (booking.Status is BookingStatus.Completed)
        {
            throw AppException.Conflict("Completed bookings cannot be cancelled.");
        }

        booking.Status = BookingStatus.Cancelled;
        booking.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);
        return ToDto(booking);
    }

    private async Task<Booking> LoadOwnedAsync(Guid userId, Guid id, CancellationToken cancellationToken)
    {
        var booking = await _db.Bookings
            .Include(b => b.Itinerary)
            .Include(b => b.TravelPackage)
            .FirstOrDefaultAsync(b => b.Id == id && b.UserId == userId, cancellationToken);

        return booking ?? throw AppException.NotFound("Booking not found.");
    }

    private static (decimal Total, string Currency) CalculateTotals(
        TravelPackage? package,
        Itinerary? itinerary,
        int guestCount)
    {
        if (package is not null)
        {
            return (package.BasePrice * guestCount, package.CurrencyCode);
        }

        var itemTotal = itinerary!.Items
            .Where(i => i.EstimatedCost.HasValue)
            .Sum(i => i.EstimatedCost!.Value);

        if (itemTotal > 0)
        {
            return (itemTotal, itinerary.CurrencyCode);
        }

        return (itinerary.BudgetAmount ?? 0, itinerary.CurrencyCode);
    }

    private static string NewReference() =>
        $"CM-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";

    private static BookingDto ToDto(Booking booking) =>
        new(
            booking.Id,
            booking.Reference,
            booking.Status,
            booking.TotalAmount,
            booking.CurrencyCode,
            booking.ItineraryId,
            booking.Itinerary?.Title,
            booking.TravelPackageId,
            booking.TravelPackage?.Name,
            booking.GuestCount,
            booking.TravelStartDate,
            booking.Notes,
            booking.CreatedAtUtc);
}
