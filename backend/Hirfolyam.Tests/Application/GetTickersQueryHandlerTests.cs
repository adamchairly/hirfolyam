using Hirfolyam.Application.Features;
using Hirfolyam.Domain.Entities;
using Hirfolyam.Tests.Support;

namespace Hirfolyam.Tests.Application;

public sealed class GetTickersQueryHandlerTests
{
    private static readonly DateTimeOffset Now = DateTimeOffset.Parse("2026-12-03T12:40:00Z");

    private string databaseName = null!;

    [SetUp]
    public void SetUp()
    {
        databaseName = Guid.NewGuid().ToString();
    }

    [Test]
    public async Task NewestPriceIsReturnedInTheOrderOfTheTickers()
    {
        await SeedAsync(CreateTicker(1, "MOL", sortOrder: 2), Now.AddHours(-1), 4604m);
        await SeedAsync(CreateTicker(2, "OTP", sortOrder: 1), Now.AddHours(-2), 38860m, 38730m);

        var items = await HandleAsync();

        Assert.That(items.Select(item => item.Name), Is.EqualTo(new[] { "OTP", "MOL" }));
        Assert.That(items[0].Price, Is.EqualTo(38730m));
        Assert.That(items[0].PreviousClose, Is.EqualTo(100m));
        Assert.That(items[0].Currency, Is.EqualTo("HUF"));
        Assert.That(items[0].Time, Is.EqualTo(Now.AddHours(-2).AddMinutes(15)));
    }

    [Test]
    public async Task TickersNotRefreshedForTwoHoursAreHidden()
    {
        await SeedAsync(CreateTicker(1, "Fresh", refreshedAt: Now.AddHours(-2)), Now.AddHours(-3), 1m);
        await SeedAsync(CreateTicker(2, "Expired", refreshedAt: Now.AddHours(-2).AddSeconds(-1)), Now.AddHours(-3), 1m);

        var items = await HandleAsync();

        Assert.That(items.Select(item => item.Name), Is.EqualTo(new[] { "Fresh" }));
    }

    [Test]
    public async Task ClosedExchangesKeepTheirLastPrice()
    {
        await SeedAsync(CreateTicker(1, "OTP"), Now.AddDays(-4), 38730m);

        Assert.That((await HandleAsync()).Single().Price, Is.EqualTo(38730m));
    }

    [Test]
    public async Task TickersWithoutAPriceAreHidden()
    {
        await SeedAsync(CreateTicker(1, "OTP"), Now);

        Assert.That(await HandleAsync(), Is.Empty);
    }

    private async Task<IReadOnlyList<TickerResponse>> HandleAsync()
    {
        await using var context = TestDatabase.Create(databaseName);
        var handler = new GetTickersQueryHandler(context, new FixedTimeProvider(Now));

        return (await handler.Handle(new GetTickersQuery(), CancellationToken.None)).Items;
    }

    private async Task SeedAsync(Ticker ticker, DateTimeOffset start, params decimal[] prices)
    {
        await using var context = TestDatabase.Create(databaseName);
        context.Tickers.Add(ticker);
        context.TickerPrices.AddRange(prices.Select((price, index) => new TickerPrice
        {
            TickerId = ticker.Id,
            Time = start.AddMinutes(15 * index),
            Price = price
        }));
        await context.SaveChangesAsync();
    }

    private static Ticker CreateTicker(int id, string name, int sortOrder = 0, DateTimeOffset? refreshedAt = null)
    {
        return new Ticker
        {
            Id = id,
            Symbol = $"{name}.BD",
            Name = name,
            Currency = "HUF",
            SortOrder = sortOrder,
            PreviousClose = 100m,
            RefreshedAt = refreshedAt ?? Now
        };
    }
}
