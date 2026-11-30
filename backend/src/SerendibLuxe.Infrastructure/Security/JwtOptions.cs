namespace SerendibLuxe.Infrastructure.Security;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "SerendibLuxe";
    public string Audience { get; set; } = "SerendibLuxe.Web";
    public string SigningKey { get; set; } = "SerendibLuxe-Dev-SigningKey-ChangeMe-32b!";
    public int AccessTokenMinutes { get; set; } = 120;
}
