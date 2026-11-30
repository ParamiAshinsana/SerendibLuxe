using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Auth;
using SerendibLuxe.Application.Common;
using SerendibLuxe.Domain.Entities;
using SerendibLuxe.Domain.Enums;
using SerendibLuxe.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace SerendibLuxe.Infrastructure.Services;

public sealed class AuthService : IAuthService
{
    private readonly SerendibLuxeDbContext _db;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenService _jwtTokenService;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        SerendibLuxeDbContext db,
        IPasswordHasher passwordHasher,
        IJwtTokenService jwtTokenService,
        ILogger<AuthService> logger)
    {
        _db = db;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
        _logger = logger;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        var email = NormalizeEmail(request.Email);
        ValidatePassword(request.Password);
        ValidateDisplayName(request.DisplayName);

        if (await _db.Users.AnyAsync(u => u.Email == email, cancellationToken))
        {
            throw AppException.Conflict("An account with this email already exists.");
        }

        var user = new User
        {
            Email = email,
            PasswordHash = _passwordHasher.Hash(request.Password),
            DisplayName = request.DisplayName.Trim(),
            Role = UserRole.Traveler,
            IsActive = true,
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync(cancellationToken);
        _logger.LogInformation("Registered user {UserId}", user.Id);

        return CreateAuthResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var email = NormalizeEmail(request.Email);
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email, cancellationToken);

        if (user is null || !_passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            throw AppException.Unauthorized("Invalid email or password.");
        }

        if (!user.IsActive)
        {
            throw AppException.Forbidden("This account is disabled.");
        }

        return CreateAuthResponse(user);
    }

    public async Task<UserProfileDto?> GetProfileAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);
        return user is null ? null : ToProfile(user);
    }

    public async Task<UserProfileDto> UpdateProfileAsync(
        Guid userId,
        UpdateProfileRequest request,
        CancellationToken cancellationToken = default)
    {
        ValidateDisplayName(request.DisplayName);

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw AppException.NotFound("User not found.");

        user.DisplayName = request.DisplayName.Trim();
        user.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);

        return ToProfile(user);
    }

    private AuthResponse CreateAuthResponse(User user)
    {
        var (token, expires) = _jwtTokenService.CreateAccessToken(user);
        return new AuthResponse(token, expires, ToProfile(user));
    }

    private static UserProfileDto ToProfile(User user) =>
        new(user.Id, user.Email, user.DisplayName, user.Role, user.IsActive);

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();

    private static void ValidatePassword(string password)
    {
        if (string.IsNullOrWhiteSpace(password) || password.Length < 8)
        {
            throw AppException.BadRequest("Password must be at least 8 characters.");
        }
    }

    private static void ValidateDisplayName(string displayName)
    {
        if (string.IsNullOrWhiteSpace(displayName) || displayName.Trim().Length < 2)
        {
            throw AppException.BadRequest("Display name must be at least 2 characters.");
        }
    }
}
