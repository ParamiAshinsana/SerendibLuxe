namespace SerendibLuxe.Domain.Entities;

public class FavoriteDestination : BaseEntity
{
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public Guid DestinationId { get; set; }
    public Destination? Destination { get; set; }
}
