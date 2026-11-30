using System.Net;
using System.Net.Http.Json;
using SerendibLuxe.Application.Destinations;
using SerendibLuxe.Application.Itineraries;
using SerendibLuxe.Application.Packages;
using Xunit;

namespace SerendibLuxe.Api.Tests;

public sealed class CatalogApiTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public CatalogApiTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Health_ReturnsHealthy()
    {
        var client = _factory.CreateSeededClient();
        var response = await client.GetAsync("/health");
        response.EnsureSuccessStatusCode();
        var json = await response.Content.ReadAsStringAsync();
        Assert.Contains("healthy", json);
    }

    [Fact]
    public async Task Destinations_List_ReturnsOnlyPublished()
    {
        var client = _factory.CreateSeededClient();
        var response = await client.GetAsync("/api/destinations");
        response.EnsureSuccessStatusCode();
        var items = await response.Content.ReadFromJsonAsync<List<DestinationListItemDto>>(TestHttp.Json);
        Assert.NotNull(items);
        Assert.Contains(items!, d => d.Id == CustomWebApplicationFactory.EllaId);
        Assert.DoesNotContain(items!, d => d.Id == CustomWebApplicationFactory.UnpublishedDestinationId);
    }

    [Fact]
    public async Task Packages_ListAndGet_ReturnPublishedDetails()
    {
        var client = _factory.CreateSeededClient();
        var list = await client.GetAsync("/api/packages");
        list.EnsureSuccessStatusCode();
        var packages = await list.Content.ReadFromJsonAsync<List<TravelPackageDto>>(TestHttp.Json);
        Assert.Contains(packages!, p => p.Id == CustomWebApplicationFactory.HillCountryPackageId);
        Assert.DoesNotContain(packages!, p => p.Id == CustomWebApplicationFactory.UnpublishedPackageId);

        var detail = await client.GetAsync($"/api/packages/{CustomWebApplicationFactory.HillCountryPackageId}");
        detail.EnsureSuccessStatusCode();
        var package = await detail.Content.ReadFromJsonAsync<TravelPackageDto>(TestHttp.Json);
        Assert.Equal("Hill Country Tea Trail", package!.Name);
        Assert.Equal(4, package.DurationDays);
        Assert.Equal(285000m, package.BasePrice);
        Assert.Equal("Ella", package.DestinationName);

        var missing = await client.GetAsync($"/api/packages/{CustomWebApplicationFactory.UnpublishedPackageId}");
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
    }

    [Fact]
    public async Task Packages_FilterByDestination()
    {
        var client = _factory.CreateSeededClient();
        var response = await client.GetAsync($"/api/packages?destinationId={CustomWebApplicationFactory.EllaId}");
        response.EnsureSuccessStatusCode();
        var packages = await response.Content.ReadFromJsonAsync<List<TravelPackageDto>>(TestHttp.Json);
        Assert.All(packages!, p => Assert.Equal(CustomWebApplicationFactory.EllaId, p.DestinationId));
    }

    [Fact]
    public async Task Itineraries_Plan_ReturnsStructuredResponse()
    {
        var client = _factory.CreateSeededClient();
        var response = await client.PostAsJsonAsync("/api/itineraries/plan", new
        {
            userMessage = "Three days in the hill country",
            budgetAmount = 250000,
            currencyCode = "LKR",
            durationDays = 3,
            preferredDestinations = new[] { "Ella", "Kandy" },
            interests = new[] { "nature" },
            groupSize = 2,
        }, TestHttp.Json);

        response.EnsureSuccessStatusCode();
        var plan = await response.Content.ReadFromJsonAsync<ItineraryPlanResponse>(TestHttp.Json);
        Assert.NotNull(plan);
        Assert.True(plan!.Days.Count >= 1);
        Assert.Equal("LKR", plan.CurrencyCode);
    }
}
