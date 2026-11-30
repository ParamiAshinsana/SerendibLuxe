namespace SerendibLuxe.Domain.Entities;

public class ItineraryItem : BaseEntity
{
    public Guid ItineraryId { get; set; }
    public Itinerary? Itinerary { get; set; }

    public int DayNumber { get; set; }
    public int SortOrder { get; set; }
    public Guid? DestinationId { get; set; }
    public Destination? Destination { get; set; }
    public required string Title { get; set; }
    public string? Notes { get; set; }
    public decimal? EstimatedCost { get; set; }
    public string? CurrencyCode { get; set; }
}
