using System.Net;
using System.Text.Json;
using SerendibLuxe.Application.Common;
using Microsoft.EntityFrameworkCore;

namespace SerendibLuxe.Api.Middleware;

public sealed class ExceptionHandlingMiddleware
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (AppException ex)
        {
            await WriteAsync(context, ex.StatusCode, ex.Message, ex.StatusCode == 500 ? "error" : "request_error");
        }
        catch (DbUpdateConcurrencyException ex)
        {
            _logger.LogWarning(ex, "Concurrency conflict");
            var environment = context.RequestServices.GetRequiredService<IHostEnvironment>();
            var detail = environment.IsEnvironment("Testing")
                ? "Concurrency: " + string.Join(",", ex.Entries.Select(e => e.Metadata.ClrType.Name))
                : "The record was updated by another request.";
            await WriteAsync(context, StatusCodes.Status409Conflict, detail, "conflict");
        }
        catch (DbUpdateException ex)
        {
            _logger.LogWarning(ex, "Database update failed");
            var environment = context.RequestServices.GetRequiredService<IHostEnvironment>();
            var detail = environment.IsEnvironment("Testing")
                ? ex.GetBaseException().Message
                : "The request could not be saved because it conflicts with existing data.";
            await WriteAsync(context, StatusCodes.Status409Conflict, detail, "conflict");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception");
            var environment = context.RequestServices.GetRequiredService<IHostEnvironment>();
            var detail = environment.IsEnvironment("Testing")
                ? ex.GetType().Name + ": " + ex.Message
                : "An unexpected error occurred.";
            await WriteAsync(
                context,
                StatusCodes.Status500InternalServerError,
                detail,
                "error");
        }
    }

    private static async Task WriteAsync(HttpContext context, int statusCode, string detail, string code)
    {
        if (context.Response.HasStarted)
        {
            return;
        }

        context.Response.Clear();
        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";

        var payload = new
        {
            title = ((HttpStatusCode)statusCode).ToString(),
            status = statusCode,
            detail,
            code,
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(payload, JsonOptions));
    }
}
