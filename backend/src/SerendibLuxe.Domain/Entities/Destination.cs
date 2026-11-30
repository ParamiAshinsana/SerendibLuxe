namespace SerendibLuxe.Domain.Entities;

public class Destination : BaseEntity
{
    public required string Name { get; set; }
    public required string Slug { get; set; }
    public required string Region { get; set; }
    public string? Summary { get; set; }
    public string? Description { get; set; }
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
    public bool IsPublished { get; set; }

    public ICollection<TravelPackage> Packages { get; set; } = new List<TravelPackage>();
    public ICollection<FavoriteDestination> FavoriteDestinations { get; set; } = new List<FavoriteDestination>();
    public ICollection<ItineraryItem> ItineraryItems { get; set; } = new List<ItineraryItem>();
}
