using SerendibLuxe.Domain.Enums;

namespace SerendibLuxe.Application.Abstractions;

public interface ICurrentUser
{
    bool IsAuthenticated { get; }
    Guid? UserId { get; }
    string? Email { get; }
    UserRole? Role { get; }
}
