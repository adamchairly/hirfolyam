using Hirfolyam.Application.Features;
using Hirfolyam.Domain.Entities;
using Hirfolyam.Tests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;

namespace Hirfolyam.Tests.Application;

public sealed class RefreshTickersCommandHandlerTests
{
    private static readonly DateTimeOffset Now = DateTimeOffset.Parse("2026-12-03T12:40:00Z");
    private static readonly DateTimeOffset Earlier = Now.AddHours(-1);

    private string databaseName = null!;

    [SetUp]
    public async Task SetUp()
    {
        databaseName = Guid.NewGuid().ToString();

        await using var context = TestDatabase.Create(databaseName);
        context.Tickers.Add(new Ticker
        {
            Id = 1,
            Symbol = "OTP.BD",
            Name = "OTP",
            Currency = "HUF",
            PreviousClose = 39000m,
            RefreshedAt = Earlier
        });
        await context.SaveChangesAsync();
    }

    [Test]
    public async Task PricesAreStoredByPeriodAndTheTickerIsUpdated()
    {
        await HandleAsync(Series(("12:00:00", 38800m), ("12:15:00", 38860m), ("12:30:31", 38730m)));

        var prices = await ReadPricesAsync();
        var ticker = await ReadTickerAsync();

        Assert.That(prices.Select(price => (price.Time, price.Price)), Is.EqualTo(new[]
        {
            (At("12:00:00"), 38800m),
            (At("12:15:00"), 38860m),
            (At("12:30:00"), 38730m)
        }));
        Assert.That(ticker.PreviousClose, Is.EqualTo(39670m));
        Assert.That(ticker.RefreshedAt, Is.EqualTo(Now));
    }

    [Test]
    public async Task LastTradeReplacesThePriceOfItsPeriod()
    {
        await HandleAsync(Series(("12:15:00", 38860m), ("12:29:43", 38900m)));

        var price = (await ReadPricesAsync()).Single();

        Assert.That(price.Time, Is.EqualTo(At("12:15:00")));
        Assert.That(price.Price, Is.EqualTo(38900m));
    }

    [Test]
    public async Task RepeatedRefreshUpdatesTheStoredPrices()
    {
        await HandleAsync(Series(("12:15:00", 38860m), ("12:30:31", 38730m)));
        await HandleAsync(Series(("12:15:00", 38860m), ("12:30:00", 38700m)));

        var prices = await ReadPricesAsync();

        Assert.That(prices.Select(price => price.Price), Is.EqualTo(new[] { 38860m, 38700m }));
    }

    [Test]
    public async Task OldAndFuturePricesAreNotStored()
    {
        await HandleAsync(new TickerSeries("OTP.BD", 39670m,
        [
            new TickerPoint(Now.AddDays(-8), 1m),
            new TickerPoint(At("12:15:00"), 38860m),
            new TickerPoint(Now.AddHours(1), 2m)
        ]));

        Assert.That((await ReadPricesAsync()).Single().Price, Is.EqualTo(38860m));
    }

    [Test]
    public async Task SeriesWithoutARecentPriceLeavesTheTickerAlone()
    {
        await HandleAsync(new TickerSeries("OTP.BD", 9680m, [new TickerPoint(Now.AddYears(-2), 9765m)]));

        await AssertUntouchedAsync();
    }

    [Test]
    public async Task MissingSeriesLeavesTheTickerAlone()
    {
        await HandleAsync();

        await AssertUntouchedAsync();
    }

    [Test]
    public async Task FailedReadLeavesTheTickerAlone()
    {
        await HandleAsync(new StubTickerReader(null));

        await AssertUntouchedAsync();
    }

    private async Task AssertUntouchedAsync()
    {
        var ticker = await ReadTickerAsync();

        Assert.That(await ReadPricesAsync(), Is.Empty);
        Assert.That(ticker.PreviousClose, Is.EqualTo(39000m));
        Assert.That(ticker.RefreshedAt, Is.EqualTo(Earlier));
    }

    private Task HandleAsync(params TickerSeries[] series)
    {
        return HandleAsync(new StubTickerReader(series));
    }

    private async Task HandleAsync(ITickerReader reader)
    {
        await using var context = TestDatabase.Create(databaseName);
        var handler = new RefreshTickersCommandHandler(
            context,
            reader,
            new FixedTimeProvider(Now),
            NullLogger<RefreshTickersCommandHandler>.Instance);

        await handler.Handle(new RefreshTickersCommand(), CancellationToken.None);
    }

    private async Task<List<TickerPrice>> ReadPricesAsync()
    {
        await using var context = TestDatabase.Create(databaseName);

        return await context.TickerPrices.AsNoTracking().OrderBy(price => price.Time).ToListAsync();
    }

    private async Task<Ticker> ReadTickerAsync()
    {
        await using var context = TestDatabase.Create(databaseName);

        return await context.Tickers.AsNoTracking().SingleAsync();
    }

    private static TickerSeries Series(params (string Time, decimal Price)[] points)
    {
        return new TickerSeries(
            "OTP.BD",
            39670m,
            points.Select(point => new TickerPoint(At(point.Time), point.Price)).ToList());
    }

    private static DateTimeOffset At(string time)
    {
        return DateTimeOffset.Parse($"2026-12-03T{time}Z");
    }

    // Fails when there is nothing to answer with.
    private sealed class StubTickerReader(IReadOnlyCollection<TickerSeries>? series) : ITickerReader
    {
        public Task<IReadOnlyCollection<TickerSeries>> ReadAsync(
            IReadOnlyCollection<string> symbols,
            CancellationToken cancellationToken)
        {
            return series is null
                ? throw new HttpRequestException("Yahoo is unavailable.")
                : Task.FromResult(series);
        }
    }
}
