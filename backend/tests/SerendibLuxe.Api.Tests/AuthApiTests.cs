using System.Net;
using System.Net.Http.Json;
using SerendibLuxe.Application.Auth;
using Xunit;

namespace SerendibLuxe.Api.Tests;

public sealed class AuthApiTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public AuthApiTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Register_Then_Login_Returns_Jwt_And_Profile()
    {
        var client = _factory.CreateSeededClient();
        var email = $"auth-{Guid.NewGuid():N}@serendibluxe.test";

        var registered = await TestHttp.RegisterAsync(client, email, "Password123", "Nimal Perera");
        Assert.False(string.IsNullOrWhiteSpace(registered.AccessToken));
        Assert.Equal(email, registered.User.Email);
        Assert.Equal("Nimal Perera", registered.User.DisplayName);

        var login = await client.PostAsJsonAsync("/api/auth/login", new { email, password = "Password123" }, TestHttp.Json);
        login.EnsureSuccessStatusCode();
        var loggedIn = await login.Content.ReadFromJsonAsync<AuthResponse>(TestHttp.Json);
        Assert.NotNull(loggedIn);
        Assert.False(string.IsNullOrWhiteSpace(loggedIn!.AccessToken));

        client.WithToken(loggedIn.AccessToken);
        var me = await client.GetAsync("/api/auth/me");
        me.EnsureSuccessStatusCode();
        var profile = await me.Content.ReadFromJsonAsync<UserProfileDto>(TestHttp.Json);
        Assert.Equal(email, profile!.Email);

        var updated = await client.PutAsJsonAsync("/api/auth/profile", new { displayName = "Nimal P" }, TestHttp.Json);
        updated.EnsureSuccessStatusCode();
        var updatedProfile = await updated.Content.ReadFromJsonAsync<UserProfileDto>(TestHttp.Json);
        Assert.Equal("Nimal P", updatedProfile!.DisplayName);
    }

    [Fact]
    public async Task Register_DuplicateEmail_ReturnsConflict()
    {
        var client = _factory.CreateSeededClient();
        var email = $"dup-{Guid.NewGuid():N}@serendibluxe.test";
        await TestHttp.RegisterAsync(client, email);

        var duplicate = await client.PostAsJsonAsync("/api/auth/register", new
        {
            email,
            password = "Password123",
            displayName = "Someone Else",
        }, TestHttp.Json);

        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
    }

    [Fact]
    public async Task Login_InvalidPassword_ReturnsUnauthorized()
    {
        var client = _factory.CreateSeededClient();
        var email = $"bad-{Guid.NewGuid():N}@serendibluxe.test";
        await TestHttp.RegisterAsync(client, email, "Password123");

        var login = await client.PostAsJsonAsync("/api/auth/login", new { email, password = "WrongPass1" }, TestHttp.Json);
        Assert.Equal(HttpStatusCode.Unauthorized, login.StatusCode);
    }

    [Fact]
    public async Task Me_WithoutToken_ReturnsUnauthorized()
    {
        var client = _factory.CreateSeededClient();
        var me = await client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, me.StatusCode);
    }

    [Fact]
    public async Task Register_InvalidPayload_ReturnsBadRequest()
    {
        var client = _factory.CreateSeededClient();
        var response = await client.PostAsJsonAsync("/api/auth/register", new
        {
            email = "not-an-email",
            password = "123",
            displayName = "A",
        }, TestHttp.Json);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
