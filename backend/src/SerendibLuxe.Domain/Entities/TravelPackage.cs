namespace SerendibLuxe.Domain.Entities;

public class TravelPackage : BaseEntity
{
    public required string Name { get; set; }
    public required string Slug { get; set; }
    public string? Summary { get; set; }
    public string? Description { get; set; }
    public int DurationDays { get; set; }
    public decimal BasePrice { get; set; }
    public string CurrencyCode { get; set; } = "LKR";
    public Guid? DestinationId { get; set; }
    public Destination? Destination { get; set; }
    public bool IsPublished { get; set; }

    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
