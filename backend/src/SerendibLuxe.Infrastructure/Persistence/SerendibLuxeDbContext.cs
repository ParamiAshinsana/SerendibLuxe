using SerendibLuxe.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SerendibLuxe.Infrastructure.Persistence;

public class SerendibLuxeDbContext : DbContext
{
    public SerendibLuxeDbContext(DbContextOptions<SerendibLuxeDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Destination> Destinations => Set<Destination>();
    public DbSet<TravelPackage> TravelPackages => Set<TravelPackage>();
    public DbSet<FavoriteDestination> FavoriteDestinations => Set<FavoriteDestination>();
    public DbSet<Itinerary> Itineraries => Set<Itinerary>();
    public DbSet<ItineraryItem> ItineraryItems => Set<ItineraryItem>();
    public DbSet<Booking> Bookings => Set<Booking>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            if (typeof(BaseEntity).IsAssignableFrom(entityType.ClrType))
            {
                modelBuilder.Entity(entityType.ClrType).Property(nameof(BaseEntity.Id)).ValueGeneratedNever();
            }
        }

        modelBuilder.Entity<User>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Email).HasMaxLength(256).IsRequired();
            e.Property(x => x.DisplayName).HasMaxLength(200).IsRequired();
            e.Property(x => x.PasswordHash).HasMaxLength(200).IsRequired();
            e.Property(x => x.Role).HasConversion<string>().HasMaxLength(50);
            e.HasMany(x => x.Itineraries)
                .WithOne(x => x.User!)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasMany(x => x.Bookings)
                .WithOne(x => x.User!)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasMany(x => x.FavoriteDestinations)
                .WithOne(x => x.User!)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Destination>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();
            e.Property(x => x.Slug).HasMaxLength(200).IsRequired();
            e.Property(x => x.Region).HasMaxLength(100).IsRequired();
            e.Property(x => x.Summary).HasMaxLength(500);
            e.Property(x => x.Latitude).HasPrecision(9, 6);
            e.Property(x => x.Longitude).HasPrecision(9, 6);
        });

        modelBuilder.Entity<TravelPackage>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();
            e.Property(x => x.Slug).HasMaxLength(200).IsRequired();
            e.Property(x => x.Summary).HasMaxLength(500);
            e.Property(x => x.CurrencyCode).HasMaxLength(3).IsRequired();
            e.Property(x => x.BasePrice).HasPrecision(18, 2);
            e.HasOne(x => x.Destination)
                .WithMany(x => x.Packages)
                .HasForeignKey(x => x.DestinationId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<FavoriteDestination>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.UserId, x.DestinationId }).IsUnique();
            e.HasOne(x => x.Destination)
                .WithMany(x => x.FavoriteDestinations)
                .HasForeignKey(x => x.DestinationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Itinerary>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Title).HasMaxLength(300).IsRequired();
            e.Property(x => x.CurrencyCode).HasMaxLength(3).IsRequired();
            e.Property(x => x.BudgetAmount).HasPrecision(18, 2);
            e.HasMany(x => x.Items)
                .WithOne(x => x.Itinerary!)
                .HasForeignKey(x => x.ItineraryId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ItineraryItem>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Title).HasMaxLength(300).IsRequired();
            e.Property(x => x.CurrencyCode).HasMaxLength(3);
            e.Property(x => x.EstimatedCost).HasPrecision(18, 2);
            e.HasIndex(x => new { x.ItineraryId, x.DayNumber, x.SortOrder });
            e.HasOne(x => x.Destination)
                .WithMany(x => x.ItineraryItems)
                .HasForeignKey(x => x.DestinationId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Booking>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Reference).IsUnique();
            e.Property(x => x.Reference).HasMaxLength(32).IsRequired();
            e.Property(x => x.CurrencyCode).HasMaxLength(3).IsRequired();
            e.Property(x => x.TotalAmount).HasPrecision(18, 2);
            e.Property(x => x.Notes).HasMaxLength(1000);
            e.Property(x => x.PaymentProvider).HasMaxLength(50);
            e.Property(x => x.PaymentReference).HasMaxLength(100);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(50);
            e.Property(x => x.RowVersion).IsConcurrencyToken();
            e.HasOne(x => x.Itinerary)
                .WithMany()
                .HasForeignKey(x => x.ItineraryId)
                .OnDelete(DeleteBehavior.SetNull);
            e.HasOne(x => x.TravelPackage)
                .WithMany(x => x.Bookings)
                .HasForeignKey(x => x.TravelPackageId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
