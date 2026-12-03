using Hirfolyam.Application.Abstractions;
using Hirfolyam.Domain.Entities;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Hirfolyam.Application.Features;

internal sealed class RefreshTickersCommandHandler(
    IApplicationDbContext context,
    ITickerReader reader,
    TimeProvider timeProvider,
    ILogger<RefreshTickersCommandHandler> logger) : IRequestHandler<RefreshTickersCommand>
{
    private static readonly TimeSpan Period = TimeSpan.FromMinutes(15);

    // Longer than the longest closure of the exchanges, a retired symbol keeps its old price for years.
    private static readonly TimeSpan MaximumAge = TimeSpan.FromDays(7);

    public async Task Handle(RefreshTickersCommand request, CancellationToken cancellationToken)
    {
        var tickers = await context.Tickers.ToListAsync(cancellationToken);
        IReadOnlyCollection<TickerSeries> series;

        try
        {
            series = await reader.ReadAsync(tickers.Select(ticker => ticker.Symbol).ToList(), cancellationToken);
        }
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            // The stored prices stay on the page until they expire.
            logger.LogWarning(exception, "Ticker refresh failed");

            return;
        }

        var now = timeProvider.GetUtcNow();
        var oldest = now - MaximumAge;
        var seriesBySymbol = series.ToDictionary(item => item.Symbol);
        var storedPrices = await context.TickerPrices
            .Where(price => price.Time >= oldest)
            .ToDictionaryAsync(price => (price.TickerId, price.Time), cancellationToken);
        var missing = new List<string>();
        var added = 0;

        foreach (var ticker in tickers)
        {
            var points = seriesBySymbol.TryGetValue(ticker.Symbol, out var found)
                ? found.Points.Where(point => point.Time <= now).ToList()
                : [];

            if (found is null || points.Count == 0 || points[^1].Time < oldest)
            {
                missing.Add(ticker.Symbol);

                continue;
            }

            // The newest point has the time of the last trade, so it can fall into the period before it.
            var pricesByPeriod = new Dictionary<DateTimeOffset, decimal>();

            foreach (var point in points)
            {
                pricesByPeriod[GetPeriodStart(point.Time)] = point.Price;
            }

            foreach (var (time, price) in pricesByPeriod.Where(item => item.Key >= oldest))
            {
                if (storedPrices.TryGetValue((ticker.Id, time), out var stored))
                {
                    stored.Price = price;

                    continue;
                }

                context.TickerPrices.Add(new TickerPrice
                {
                    TickerId = ticker.Id,
                    Time = time,
                    Price = price
                });
                added++;
            }

            ticker.PreviousClose = found.PreviousClose;
            ticker.RefreshedAt = now;
        }

        await context.SaveChangesAsync(cancellationToken);

        if (missing.Count > 0)
        {
            logger.LogWarning("Tickers without current data: {Symbols}", string.Join(", ", missing));
        }

        logger.LogInformation(
            "Tickers refreshed: {Refreshed} of {Tickers}, {Added} new prices",
            tickers.Count - missing.Count,
            tickers.Count,
            added);
    }

    private static DateTimeOffset GetPeriodStart(DateTimeOffset time)
    {
        return new DateTimeOffset(time.UtcTicks - time.UtcTicks % Period.Ticks, TimeSpan.Zero);
    }
}
