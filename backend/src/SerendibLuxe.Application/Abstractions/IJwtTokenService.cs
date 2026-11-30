using SerendibLuxe.Domain.Entities;

namespace SerendibLuxe.Application.Abstractions;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiresAtUtc) CreateAccessToken(User user);
}
