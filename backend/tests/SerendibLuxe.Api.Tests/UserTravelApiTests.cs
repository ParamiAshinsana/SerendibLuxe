using System.Net;
using System.Net.Http.Json;
using SerendibLuxe.Application.Bookings;
using SerendibLuxe.Application.Favorites;
using SerendibLuxe.Application.Itineraries;
using SerendibLuxe.Domain.Enums;
using Xunit;

namespace SerendibLuxe.Api.Tests;

public sealed class UserTravelApiTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public UserTravelApiTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Favorites_RequireAuth_AndAreUserScoped()
    {
        var client = _factory.CreateSeededClient();
        var anonymous = await client.GetAsync("/api/favorites");
        Assert.Equal(HttpStatusCode.Unauthorized, anonymous.StatusCode);

        var userA = await TestHttp.RegisterAsync(client);
        client.WithToken(userA.AccessToken);

        var created = await client.PostAsync($"/api/favorites/{CustomWebApplicationFactory.EllaId}", null);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);

        var duplicate = await client.PostAsync($"/api/favorites/{CustomWebApplicationFactory.EllaId}", null);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);

        var missingDestination = await client.PostAsync($"/api/favorites/{Guid.NewGuid()}", null);
        Assert.Equal(HttpStatusCode.NotFound, missingDestination.StatusCode);

        var list = await client.GetFromJsonAsync<List<FavoriteDto>>("/api/favorites", TestHttp.Json);
        Assert.Single(list!);
        Assert.Equal(CustomWebApplicationFactory.EllaId, list![0].DestinationId);

        var otherClient = _factory.CreateClient();
        var userB = await TestHttp.RegisterAsync(otherClient);
        otherClient.WithToken(userB.AccessToken);
        var otherFavorites = await otherClient.GetFromJsonAsync<List<FavoriteDto>>("/api/favorites", TestHttp.Json);
        Assert.Empty(otherFavorites!);

        var deleted = await client.DeleteAsync($"/api/favorites/{CustomWebApplicationFactory.EllaId}");
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        var afterDelete = await client.GetFromJsonAsync<List<FavoriteDto>>("/api/favorites", TestHttp.Json);
        Assert.Empty(afterDelete!);
    }

    [Fact]
    public async Task SavedItineraries_Crud_IsUserScoped()
    {
        var client = _factory.CreateSeededClient();
        var user = await TestHttp.RegisterAsync(client);
        client.WithToken(user.AccessToken);

        var create = await client.PostAsJsonAsync("/api/itineraries", new
        {
            title = "Hill country draft",
            startDate = "2026-12-01",
            endDate = "2026-12-04",
            budgetAmount = 250000,
            currencyCode = "LKR",
            plan = new
            {
                title = "Hill country draft",
                days = new[]
                {
                    new
                    {
                        dayNumber = 1,
                        activities = new[]
                        {
                            new
                            {
                                title = "Explore Ella",
                                destinationSlug = "ella",
                                notes = "Nine Arches",
                                estimatedCost = 15000,
                                currencyCode = "LKR",
                            },
                        },
                    },
                },
                estimatedTotal = 15000,
                currencyCode = "LKR",
                warnings = Array.Empty<string>(),
                source = "test",
            },
        }, TestHttp.Json);

        Assert.Equal(HttpStatusCode.Created, create.StatusCode);
        var created = await create.Content.ReadFromJsonAsync<SavedItineraryDetailDto>(TestHttp.Json);
        Assert.Equal("Hill country draft", created!.Title);
        Assert.Single(created.Items);
        Assert.Equal("Ella", created.Items[0].DestinationName);

        var list = await client.GetFromJsonAsync<List<SavedItinerarySummaryDto>>("/api/itineraries", TestHttp.Json);
        Assert.Contains(list!, i => i.Id == created.Id);

        var fetched = await client.GetFromJsonAsync<SavedItineraryDetailDto>($"/api/itineraries/{created.Id}", TestHttp.Json);
        Assert.Equal(created.Id, fetched!.Id);

        var update = await client.PutAsJsonAsync($"/api/itineraries/{created.Id}", new
        {
            title = "Updated hill country",
            startDate = "2026-12-01",
            endDate = "2026-12-05",
            budgetAmount = 300000,
            currencyCode = "LKR",
            items = new[]
            {
                new
                {
                    dayNumber = 1,
                    sortOrder = 0,
                    title = "Arrive Ella",
                    notes = "Check in",
                    estimatedCost = 20000,
                    currencyCode = "LKR",
                    destinationId = CustomWebApplicationFactory.EllaId,
                },
            },
        }, TestHttp.Json);
        if (!update.IsSuccessStatusCode)
        {
            throw new HttpRequestException($"{(int)update.StatusCode}: {await update.Content.ReadAsStringAsync()}");
        }
        var updated = await update.Content.ReadFromJsonAsync<SavedItineraryDetailDto>(TestHttp.Json);
        Assert.Equal("Updated hill country", updated!.Title);
        Assert.Equal("Arrive Ella", updated.Items[0].Title);

        var otherClient = _factory.CreateClient();
        var otherUser = await TestHttp.RegisterAsync(otherClient);
        otherClient.WithToken(otherUser.AccessToken);
        var forbidden = await otherClient.GetAsync($"/api/itineraries/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, forbidden.StatusCode);

        var deleted = await client.DeleteAsync($"/api/itineraries/{created.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        var missing = await client.GetAsync($"/api/itineraries/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
    }

    [Fact]
    public async Task Bookings_CreateGetAndCancel()
    {
        var client = _factory.CreateSeededClient();
        var user = await TestHttp.RegisterAsync(client);
        client.WithToken(user.AccessToken);

        var invalid = await client.PostAsJsonAsync("/api/bookings", new { guestCount = 2 }, TestHttp.Json);
        Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);

        var createdResponse = await client.PostAsJsonAsync("/api/bookings", new
        {
            packageId = CustomWebApplicationFactory.HillCountryPackageId,
            guestCount = 2,
            travelStartDate = "2026-12-10",
            notes = "Window seats if possible",
        }, TestHttp.Json);
        Assert.Equal(HttpStatusCode.Created, createdResponse.StatusCode);
        var created = await createdResponse.Content.ReadFromJsonAsync<BookingDto>(TestHttp.Json);
        Assert.Equal(BookingStatus.PendingPayment, created!.Status);
        Assert.Equal(570000m, created.TotalAmount);
        Assert.False(string.IsNullOrWhiteSpace(created.Reference));

        var fetched = await client.GetFromJsonAsync<BookingDto>($"/api/bookings/{created.Id}", TestHttp.Json);
        Assert.Equal(created.Reference, fetched!.Reference);

        var list = await client.GetFromJsonAsync<List<BookingDto>>("/api/bookings", TestHttp.Json);
        Assert.Contains(list!, b => b.Id == created.Id);

        var otherClient = _factory.CreateClient();
        var otherUser = await TestHttp.RegisterAsync(otherClient);
        otherClient.WithToken(otherUser.AccessToken);
        var hidden = await otherClient.GetAsync($"/api/bookings/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, hidden.StatusCode);

        var cancelled = await client.PutAsync($"/api/bookings/{created.Id}/cancel", null);
        cancelled.EnsureSuccessStatusCode();
        var cancelledBody = await cancelled.Content.ReadFromJsonAsync<BookingDto>(TestHttp.Json);
        Assert.Equal(BookingStatus.Cancelled, cancelledBody!.Status);

        var again = await client.PutAsync($"/api/bookings/{created.Id}/cancel", null);
        Assert.Equal(HttpStatusCode.Conflict, again.StatusCode);
    }

    [Fact]
    public async Task SavedItineraries_RequireAuthentication()
    {
        var client = _factory.CreateSeededClient();
        var response = await client.GetAsync("/api/itineraries");
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}
