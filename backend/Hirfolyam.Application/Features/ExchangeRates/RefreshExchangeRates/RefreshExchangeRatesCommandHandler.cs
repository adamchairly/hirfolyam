using Hirfolyam.Application.Abstractions;
using Hirfolyam.Application.Shared;
using Hirfolyam.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Hirfolyam.Application.Features;

internal sealed class RefreshExchangeRatesCommandHandler(
    IApplicationDbContext context,
    IExchangeRateReader reader,
    TimeProvider timeProvider,
    ILogger<RefreshExchangeRatesCommandHandler> logger) : IRequestHandler<RefreshExchangeRatesCommand>
{
    // Reads the last days again, so a correction of the ECB or a gap after an outage is filled too.
    private const int OverlapDays = 7;

    public async Task Handle(RefreshExchangeRatesCommand request, CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow();
        var today = BudapestTime.GetDay(now);
        var latest = await context.ExchangeRates.MaxAsync(rate => (DateOnly?)rate.Date, cancellationToken);
        var from = latest?.AddDays(-OverlapDays) ?? today.AddYears(-ExchangeRateHistory.Years);
        IReadOnlyList<DailyExchangeRate> rates;

        try
        {
            rates = await reader.ReadAsync(from, cancellationToken);
        }
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            // The stored rates stay on the page.
            logger.LogWarning(exception, "Exchange rate refresh failed");

            return;
        }

        var storedRates = await context.ExchangeRates
            .Where(rate => rate.Date >= from)
            .ToDictionaryAsync(rate => rate.Date, cancellationToken);
        var added = 0;
        var changed = 0;

        foreach (var rate in rates.Where(rate => rate.Date >= from && rate.Date <= today))
        {
            if (storedRates.TryGetValue(rate.Date, out var stored))
            {
                if (stored.Huf != rate.Huf || stored.Usd != rate.Usd || stored.Ron != rate.Ron || stored.Rsd != rate.Rsd)
                {
                    stored.Huf = rate.Huf;
                    stored.Usd = rate.Usd;
                    stored.Ron = rate.Ron;
                    stored.Rsd = rate.Rsd;
                    stored.UpdatedAt = now;
                    changed++;
                }

                continue;
            }

            var entity = new ExchangeRate
            {
                Date = rate.Date,
                Huf = rate.Huf,
                Usd = rate.Usd,
                Ron = rate.Ron,
                Rsd = rate.Rsd,
                UpdatedAt = now
            };

            context.ExchangeRates.Add(entity);
            storedRates.Add(rate.Date, entity);
            added++;
        }

        await context.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Exchange rates refreshed: {Added} new days, {Changed} changed days", added, changed);
    }
}
