using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace SerendibLuxe.Infrastructure.Persistence;

public sealed class SerendibLuxeDbContextFactory : IDesignTimeDbContextFactory<SerendibLuxeDbContext>
{
    public SerendibLuxeDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Default")
            ?? "Server=localhost;Port=3306;Database=serendibluxe;User=serendibluxe;Password=serendibluxe_dev;";

        var options = new DbContextOptionsBuilder<SerendibLuxeDbContext>()
            .UseMySql(connectionString, ServerVersion.Parse("8.0.36-mysql"))
            .Options;

        return new SerendibLuxeDbContext(options);
    }
}
