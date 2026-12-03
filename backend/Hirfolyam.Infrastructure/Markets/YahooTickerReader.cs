using System.Net.Http.Json;
using Hirfolyam.Application.Features;

namespace Hirfolyam.Infrastructure.Markets;

public sealed class YahooTickerReader(HttpClient client) : ITickerReader
{
    public const int MaximumResponseBytes = 1024 * 1024;

    private const string Endpoint = "https://query1.finance.yahoo.com/v8/finance/spark";

    public async Task<IReadOnlyCollection<TickerSeries>> ReadAsync(
        IReadOnlyCollection<string> symbols,
        CancellationToken cancellationToken)
    {
        // Five days fill the gaps of a shorter outage too.
        var symbolList = string.Join(',', symbols.Select(Uri.EscapeDataString));
        var response = await client.GetFromJsonAsync<Dictionary<string, SparkSeries?>>(
            $"{Endpoint}?symbols={symbolList}&range=5d&interval=15m",
            cancellationToken)
            ?? throw new InvalidDataException("The Yahoo response is empty.");
        var result = new List<TickerSeries>();

        foreach (var symbol in symbols)
        {
            // Yahoo sends no previous close for retired symbols.
            if (response.GetValueOrDefault(symbol) is not { PreviousClose: > 0 } series)
            {
                continue;
            }

            var points = ReadPoints(series);

            if (points.Count > 0)
            {
                result.Add(new TickerSeries(symbol, series.PreviousClose.Value, points));
            }
        }

        return result;
    }

    private static List<TickerPoint> ReadPoints(SparkSeries series)
    {
        // Periods without a trade have no price.
        return (series.Timestamp ?? [])
            .Zip(series.Close ?? [], (timestamp, close) => (timestamp, close))
            .Where(item => item.close > 0)
            .Select(item => new TickerPoint(DateTimeOffset.FromUnixTimeSeconds(item.timestamp), item.close!.Value))
            .OrderBy(point => point.Time)
            .ToList();
    }

    private sealed record SparkSeries(
        IReadOnlyList<long>? Timestamp,
        IReadOnlyList<decimal?>? Close,
        decimal? PreviousClose);
}
