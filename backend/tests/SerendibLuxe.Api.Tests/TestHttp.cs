using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using SerendibLuxe.Application.Auth;

namespace SerendibLuxe.Api.Tests;

internal static class TestHttp
{
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() },
    };

    public static async Task<AuthResponse> RegisterAsync(
        HttpClient client,
        string? email = null,
        string password = "Password123",
        string displayName = "Traveler One")
    {
        email ??= $"user-{Guid.NewGuid():N}@serendibluxe.test";
        var response = await client.PostAsJsonAsync("/api/auth/register", new
        {
            email,
            password,
            displayName,
        }, Json);
        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync();
            throw new HttpRequestException($"{(int)response.StatusCode} {response.StatusCode}: {error}");
        }
        var body = await response.Content.ReadFromJsonAsync<AuthResponse>(Json);
        return body ?? throw new InvalidOperationException("Register returned an empty body.");
    }

    public static HttpClient WithToken(this HttpClient client, string token)
    {
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }
}
