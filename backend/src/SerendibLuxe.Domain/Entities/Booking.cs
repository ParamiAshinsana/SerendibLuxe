using SerendibLuxe.Domain.Enums;

namespace SerendibLuxe.Domain.Entities;

public class Booking : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public Guid? ItineraryId { get; set; }
    public Itinerary? Itinerary { get; set; }

    public Guid? TravelPackageId { get; set; }
    public TravelPackage? TravelPackage { get; set; }

    public required string Reference { get; set; }
    public BookingStatus Status { get; set; } = BookingStatus.PendingPayment;
    public decimal TotalAmount { get; set; }
    public string CurrencyCode { get; set; } = "LKR";
    public int GuestCount { get; set; } = 1;
    public DateOnly? TravelStartDate { get; set; }
    public string? Notes { get; set; }

    /// <summary>
    /// Reserved for a future payment gateway. Do not store card data here.
    /// </summary>
    public string? PaymentProvider { get; set; }
    public string? PaymentReference { get; set; }

    public uint RowVersion { get; set; }
}
