using System.Globalization;
using System.Net.Http.Json;
using Hirfolyam.Application.Features;

namespace Hirfolyam.Infrastructure.Markets;

// Reads the daily ECB reference rates through the Frankfurter API. The ECB has no dinar rate, so that one is the
// official middle rate of the National Bank of Serbia.
public sealed class FrankfurterExchangeRateReader(HttpClient client) : IExchangeRateReader
{
    // Five years of the ECB rates take about 250 KB.
    public const int MaximumResponseBytes = 2 * 1024 * 1024;

    private const string Endpoint = "https://api.frankfurter.dev/v2/rates";

    // A day without a dinar rate, such as a Serbian holiday, takes the last one of this many days before.
    private const int DinarLookbackDays = 10;

    public async Task<IReadOnlyList<DailyExchangeRate>> ReadAsync(DateOnly from, CancellationToken cancellationToken)
    {
        var ecbDays = await ReadDaysAsync("ECB", "HUF,USD,RON", from, cancellationToken);
        var dinarDays = await ReadDaysAsync("NBS", "RSD", from.AddDays(-DinarLookbackDays), cancellationToken);
        var dinarRates = dinarDays
            .Where(day => day.Rates.ContainsKey("RSD"))
            .Select(day => (day.Date, Rate: day.Rates["RSD"]))
            .ToList();
        var rates = new List<DailyExchangeRate>();
        var dinarIndex = -1;

        foreach (var (date, ecbRates) in ecbDays)
        {
            while (dinarIndex + 1 < dinarRates.Count && dinarRates[dinarIndex + 1].Date <= date)
            {
                dinarIndex++;
            }

            if (dinarIndex < 0
                || dinarRates[dinarIndex].Date < date.AddDays(-DinarLookbackDays)
                || !ecbRates.TryGetValue("HUF", out var huf)
                || !ecbRates.TryGetValue("USD", out var usd)
                || !ecbRates.TryGetValue("RON", out var ron))
            {
                continue;
            }

            rates.Add(new DailyExchangeRate(date, huf, usd, ron, dinarRates[dinarIndex].Rate));
        }

        return rates;
    }

    // The usable rates against one euro, by day, oldest first
    private async Task<List<(DateOnly Date, Dictionary<string, decimal> Rates)>> ReadDaysAsync(
        string provider,
        string quotes,
        DateOnly from,
        CancellationToken cancellationToken)
    {
        var start = from.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var items = await client.GetFromJsonAsync<List<RateItem?>>(
            $"{Endpoint}?base=EUR&quotes={quotes}&providers={provider}&from={start}",
            cancellationToken)
            ?? throw new InvalidDataException("The Frankfurter response is empty.");

        return items
            .OfType<RateItem>()
            .Where(item => item is { Base: "EUR", Date: not null, Quote: not null, Rate: > 0 })
            .GroupBy(item => item.Date!.Value)
            .Select(day => (
                day.Key,
                day.GroupBy(item => item.Quote!).ToDictionary(quote => quote.Key, quote => quote.First().Rate!.Value)))
            .OrderBy(day => day.Key)
            .ToList();
    }

    private sealed record RateItem(DateOnly? Date, string? Base, string? Quote, decimal? Rate);
}
