using System.Text;
using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Infrastructure.Ai;
using SerendibLuxe.Infrastructure.Persistence;
using SerendibLuxe.Infrastructure.Security;
using SerendibLuxe.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;

namespace SerendibLuxe.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Default")
            ?? "Server=localhost;Port=3306;Database=serendibluxe;User=serendibluxe;Password=serendibluxe_dev;";

        var serverVersion = ServerVersion.Parse("8.0.36-mysql");
        services.AddDbContext<SerendibLuxeDbContext>(options =>
            options.UseMySql(connectionString, serverVersion));

        services.Configure<AiServiceOptions>(configuration.GetSection(AiServiceOptions.SectionName));
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));
        services.AddHttpClient<IItineraryPlanningService, AiItineraryPlanningService>();

        services.AddHttpContextAccessor();
        services.AddScoped<ICurrentUser, CurrentUser>();
        services.AddSingleton<IPasswordHasher, BcryptPasswordHasher>();
        services.AddSingleton<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IPackageService, PackageService>();
        services.AddScoped<IFavoriteService, FavoriteService>();
        services.AddScoped<ISavedItineraryService, SavedItineraryService>();
        services.AddScoped<IBookingService, BookingService>();

        var jwt = configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>() ?? new JwtOptions();
        if (string.IsNullOrWhiteSpace(jwt.SigningKey) || jwt.SigningKey.Length < 32)
        {
            jwt.SigningKey = "SerendibLuxe-Dev-SigningKey-ChangeMe-32b!";
        }

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateIssuerSigningKey = true,
                    ValidateLifetime = true,
                    ValidIssuer = jwt.Issuer,
                    ValidAudience = jwt.Audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SigningKey)),
                    ClockSkew = TimeSpan.FromMinutes(1),
                };
            });
        services.AddAuthorization();

        return services;
    }
}
