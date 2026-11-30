using System.ComponentModel.DataAnnotations;
using SerendibLuxe.Domain.Enums;

namespace SerendibLuxe.Application.Bookings;

public sealed record CreateBookingRequest(
    Guid? ItineraryId,
    Guid? PackageId,
    [Range(1, 50)] int GuestCount = 1,
    DateOnly? TravelStartDate = null,
    [MaxLength(1000)] string? Notes = null);

public sealed record BookingDto(
    Guid Id,
    string Reference,
    BookingStatus Status,
    decimal TotalAmount,
    string CurrencyCode,
    Guid? ItineraryId,
    string? ItineraryTitle,
    Guid? PackageId,
    string? PackageName,
    int GuestCount,
    DateOnly? TravelStartDate,
    string? Notes,
    DateTime CreatedAtUtc);
