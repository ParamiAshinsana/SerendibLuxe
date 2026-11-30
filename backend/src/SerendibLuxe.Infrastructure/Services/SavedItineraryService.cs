using System.Text.Json;
using SerendibLuxe.Application.Abstractions;
using SerendibLuxe.Application.Common;
using SerendibLuxe.Application.Itineraries;
using SerendibLuxe.Domain.Entities;
using SerendibLuxe.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace SerendibLuxe.Infrastructure.Services;

public sealed class SavedItineraryService : ISavedItineraryService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly SerendibLuxeDbContext _db;

    public SavedItineraryService(SerendibLuxeDbContext db)
    {
        _db = db;
    }

    public async Task<SavedItineraryDetailDto> CreateAsync(
        Guid userId,
        SaveItineraryRequest request,
        CancellationToken cancellationToken = default)
    {
        ValidateDates(request.StartDate, request.EndDate);

        var itinerary = new Itinerary
        {
            UserId = userId,
            Title = request.Title.Trim(),
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            BudgetAmount = request.BudgetAmount,
            CurrencyCode = string.IsNullOrWhiteSpace(request.CurrencyCode) ? "LKR" : request.CurrencyCode.ToUpperInvariant(),
            AiResponseJson = request.Plan is null ? null : JsonSerializer.Serialize(request.Plan, JsonOptions),
        };

        itinerary.Items = await BuildItemsFromPlanAsync(request.Plan, itinerary.CurrencyCode, cancellationToken);
        _db.Itineraries.Add(itinerary);
        await _db.SaveChangesAsync(cancellationToken);

        return await GetAsync(userId, itinerary.Id, cancellationToken);
    }

    public async Task<IReadOnlyList<SavedItinerarySummaryDto>> ListAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _db.Itineraries
            .AsNoTracking()
            .Where(i => i.UserId == userId)
            .OrderByDescending(i => i.CreatedAtUtc)
            .Select(i => new SavedItinerarySummaryDto(
                i.Id,
                i.Title,
                i.StartDate,
                i.EndDate,
                i.BudgetAmount,
                i.CurrencyCode,
                i.Items.Count,
                i.CreatedAtUtc))
            .ToListAsync(cancellationToken);
    }

    public async Task<SavedItineraryDetailDto> GetAsync(
        Guid userId,
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var itinerary = await LoadOwnedAsync(userId, id, cancellationToken);
        return ToDetail(itinerary);
    }

    public async Task<SavedItineraryDetailDto> UpdateAsync(
        Guid userId,
        Guid id,
        UpdateSavedItineraryRequest request,
        CancellationToken cancellationToken = default)
    {
        ValidateDates(request.StartDate, request.EndDate);

        var itinerary = await _db.Itineraries
            .Include(i => i.Items)
            .FirstOrDefaultAsync(i => i.Id == id && i.UserId == userId, cancellationToken)
            ?? throw AppException.NotFound("Itinerary not found.");

        itinerary.Title = request.Title.Trim();
        itinerary.StartDate = request.StartDate;
        itinerary.EndDate = request.EndDate;
        itinerary.BudgetAmount = request.BudgetAmount;
        itinerary.CurrencyCode = string.IsNullOrWhiteSpace(request.CurrencyCode)
            ? itinerary.CurrencyCode
            : request.CurrencyCode.ToUpperInvariant();
        itinerary.UpdatedAtUtc = DateTime.UtcNow;

        _db.ItineraryItems.RemoveRange(itinerary.Items);
        itinerary.Items.Clear();
        await _db.SaveChangesAsync(cancellationToken);

        var destinationIds = request.Items
            .Where(i => i.DestinationId.HasValue)
            .Select(i => i.DestinationId!.Value)
            .Distinct()
            .ToList();
        var validDestinations = await _db.Destinations
            .Where(d => destinationIds.Contains(d.Id))
            .Select(d => d.Id)
            .ToListAsync(cancellationToken);
        var validSet = validDestinations.ToHashSet();

        foreach (var item in request.Items.OrderBy(i => i.DayNumber).ThenBy(i => i.SortOrder))
        {
            itinerary.Items.Add(new ItineraryItem
            {
                DayNumber = item.DayNumber,
                SortOrder = item.SortOrder,
                Title = item.Title.Trim(),
                Notes = item.Notes,
                EstimatedCost = item.EstimatedCost,
                CurrencyCode = item.CurrencyCode ?? itinerary.CurrencyCode,
                DestinationId = item.DestinationId is Guid destId && validSet.Contains(destId) ? destId : null,
            });
        }

        await _db.SaveChangesAsync(cancellationToken);
        return await GetAsync(userId, id, cancellationToken);
    }

    public async Task DeleteAsync(Guid userId, Guid id, CancellationToken cancellationToken = default)
    {
        var itinerary = await LoadOwnedAsync(userId, id, cancellationToken);
        _db.Itineraries.Remove(itinerary);
        await _db.SaveChangesAsync(cancellationToken);
    }

    private async Task<Itinerary> LoadOwnedAsync(Guid userId, Guid id, CancellationToken cancellationToken)
    {
        var itinerary = await _db.Itineraries
            .Include(i => i.Items)
            .ThenInclude(item => item.Destination)
            .FirstOrDefaultAsync(i => i.Id == id && i.UserId == userId, cancellationToken);

        return itinerary ?? throw AppException.NotFound("Itinerary not found.");
    }

    private async Task<List<ItineraryItem>> BuildItemsFromPlanAsync(
        ItineraryPlanResponse? plan,
        string currencyCode,
        CancellationToken cancellationToken)
    {
        var items = new List<ItineraryItem>();
        if (plan?.Days is null || plan.Days.Count == 0)
        {
            return items;
        }

        var slugs = plan.Days
            .SelectMany(d => d.Activities)
            .Select(a => a.DestinationSlug)
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Select(s => s!.Trim().ToLowerInvariant())
            .Distinct()
            .ToList();

        var destinations = await _db.Destinations
            .Where(d => slugs.Contains(d.Slug.ToLower()))
            .ToListAsync(cancellationToken);
        var bySlug = destinations.ToDictionary(d => d.Slug.ToLowerInvariant(), StringComparer.OrdinalIgnoreCase);

        var sort = 0;
        foreach (var day in plan.Days.OrderBy(d => d.DayNumber))
        {
            foreach (var activity in day.Activities)
            {
                Guid? destinationId = null;
                if (!string.IsNullOrWhiteSpace(activity.DestinationSlug)
                    && bySlug.TryGetValue(activity.DestinationSlug.Trim().ToLowerInvariant(), out var destination))
                {
                    destinationId = destination.Id;
                }

                items.Add(new ItineraryItem
                {
                    DayNumber = day.DayNumber,
                    SortOrder = sort++,
                    Title = activity.Title,
                    Notes = activity.Notes,
                    EstimatedCost = activity.EstimatedCost,
                    CurrencyCode = activity.CurrencyCode ?? currencyCode,
                    DestinationId = destinationId,
                });
            }
        }

        return items;
    }

    private static void ValidateDates(DateOnly? start, DateOnly? end)
    {
        if (start is not null && end is not null && end < start)
        {
            throw AppException.BadRequest("End date cannot be earlier than start date.");
        }
    }

    private static SavedItineraryDetailDto ToDetail(Itinerary itinerary) =>
        new(
            itinerary.Id,
            itinerary.Title,
            itinerary.StartDate,
            itinerary.EndDate,
            itinerary.BudgetAmount,
            itinerary.CurrencyCode,
            itinerary.Items
                .OrderBy(i => i.DayNumber)
                .ThenBy(i => i.SortOrder)
                .Select(i => new SavedItineraryItemDto(
                    i.Id,
                    i.DayNumber,
                    i.SortOrder,
                    i.Title,
                    i.Notes,
                    i.EstimatedCost,
                    i.CurrencyCode,
                    i.Destination?.Name))
                .ToList());
}
