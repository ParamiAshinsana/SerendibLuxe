using System.ComponentModel.DataAnnotations;
using SerendibLuxe.Domain.Enums;

namespace SerendibLuxe.Application.Auth;

public sealed record RegisterRequest(
    [Required, EmailAddress, MaxLength(256)] string Email,
    [Required, MinLength(8), MaxLength(100)] string Password,
    [Required, MinLength(2), MaxLength(200)] string DisplayName);

public sealed record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public sealed record UpdateProfileRequest(
    [Required, MinLength(2), MaxLength(200)] string DisplayName);

public sealed record UserProfileDto(Guid Id, string Email, string DisplayName, UserRole Role, bool IsActive);

public sealed record AuthResponse(string AccessToken, DateTime ExpiresAtUtc, UserProfileDto User);
