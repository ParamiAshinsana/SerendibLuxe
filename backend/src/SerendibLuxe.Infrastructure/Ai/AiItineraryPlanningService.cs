using System.Net.Http.Json;
using System.Text.Json;
using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Itineraries;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace SerendibLuxe.Infrastructure.Ai;

public sealed class AiServiceOptions
{
    public const string SectionName = "AiService";
    public string BaseUrl { get; set; } = "http://localhost:8000";
    public int TimeoutSeconds { get; set; } = 120;
}

public sealed class AiItineraryPlanningService : IItineraryPlanningService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly HttpClient _httpClient;
    private readonly ILogger<AiItineraryPlanningService> _logger;

    public AiItineraryPlanningService(
        HttpClient httpClient,
        IOptions<AiServiceOptions> options,
        ILogger<AiItineraryPlanningService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
        _httpClient.BaseAddress = new Uri(options.Value.BaseUrl.TrimEnd('/') + "/");
        _httpClient.Timeout = TimeSpan.FromSeconds(options.Value.TimeoutSeconds);
    }

    public async Task<ItineraryPlanResponse> PlanAsync(
        ItineraryPlanRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            using var response = await _httpClient.PostAsJsonAsync(
                "v1/itinerary/plan",
                request,
                JsonOptions,
                cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning(
                    "AI service returned {StatusCode} for itinerary plan",
                    response.StatusCode);
                return FallbackResponse(request, "ai-unavailable");
            }

            var plan = await response.Content.ReadFromJsonAsync<ItineraryPlanResponse>(
                JsonOptions,
                cancellationToken);

            return plan ?? FallbackResponse(request, "ai-empty-response");
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            _logger.LogError(ex, "AI service request failed");
            return FallbackResponse(request, "ai-error");
        }
    }

    private static ItineraryPlanResponse FallbackResponse(ItineraryPlanRequest request, string source)
    {
        var days = request.DurationDays is > 0 and var d
            ? d
            : 1;

        var dayPlans = Enumerable.Range(1, days)
            .Select(day => new ItineraryDayPlan(
                day,
                new[]
                {
                    new ItineraryActivityPlan(
                        "Explore at your own pace",
                        null,
                        "AI planning is temporarily unavailable. Adjust this draft manually.",
                        null,
                        request.CurrencyCode),
                }))
            .ToList();

        return new ItineraryPlanResponse(
            Title: "Draft itinerary",
            Days: dayPlans,
            EstimatedTotal: null,
            CurrencyCode: request.CurrencyCode,
            Warnings: new[]
            {
                "The AI assistant could not be reached. This is a placeholder plan only.",
                "Prices and availability must be confirmed in the app before booking.",
            },
            Source: source);
    }
}
