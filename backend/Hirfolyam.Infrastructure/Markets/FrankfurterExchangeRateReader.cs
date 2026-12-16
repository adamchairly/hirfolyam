using System.Globalization;
using System.Net.Http.Json;
using Hirfolyam.Application.Features;

namespace Hirfolyam.Infrastructure.Markets;

// Reads the daily ECB reference rates through the Frankfurter API.
public sealed class FrankfurterExchangeRateReader(HttpClient client) : IExchangeRateReader
{
    // Five years of rates take about 160 KB.
    public const int MaximumResponseBytes = 2 * 1024 * 1024;

    private const string Endpoint = "https://api.frankfurter.dev/v2/rates";

    public async Task<IReadOnlyList<DailyExchangeRate>> ReadAsync(DateOnly from, CancellationToken cancellationToken)
    {
        var start = from.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var items = await client.GetFromJsonAsync<List<RateItem?>>(
            $"{Endpoint}?base=EUR&quotes=HUF,USD&providers=ECB&from={start}",
            cancellationToken)
            ?? throw new InvalidDataException("The Frankfurter response is empty.");

        return items
            .OfType<RateItem>()
            .Where(item => item is { Base: "EUR", Date: not null, Rate: > 0 })
            .GroupBy(item => item.Date!.Value)
            .Select(day => new
            {
                Date = day.Key,
                Huf = day.FirstOrDefault(item => item.Quote == "HUF")?.Rate,
                Usd = day.FirstOrDefault(item => item.Quote == "USD")?.Rate
            })
            .Where(day => day.Huf is not null && day.Usd is not null)
            .Select(day => new DailyExchangeRate(day.Date, day.Huf!.Value, day.Usd!.Value))
            .OrderBy(rate => rate.Date)
            .ToList();
    }

    private sealed record RateItem(DateOnly? Date, string? Base, string? Quote, decimal? Rate);
}
