using SerendibLuxe.Domain.Enums;

namespace SerendibLuxe.Domain.Entities;

public class User : BaseEntity
{
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public required string DisplayName { get; set; }
    public UserRole Role { get; set; } = UserRole.Traveler;
    public bool IsActive { get; set; } = true;

    public ICollection<Itinerary> Itineraries { get; set; } = new List<Itinerary>();
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    public ICollection<FavoriteDestination> FavoriteDestinations { get; set; } = new List<FavoriteDestination>();
}
