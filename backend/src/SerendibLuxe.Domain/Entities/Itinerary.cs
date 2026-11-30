namespace SerendibLuxe.Domain.Entities;

public class Itinerary : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public required string Title { get; set; }
    public DateOnly? StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public decimal? BudgetAmount { get; set; }
    public string CurrencyCode { get; set; } = "LKR";
    public string? AiRequestJson { get; set; }
    public string? AiResponseJson { get; set; }

    public ICollection<ItineraryItem> Items { get; set; } = new List<ItineraryItem>();
}
