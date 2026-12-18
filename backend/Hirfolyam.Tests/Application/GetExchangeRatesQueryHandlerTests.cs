using Hirfolyam.Application.Features;
using Hirfolyam.Domain.Entities;
using Hirfolyam.Tests.Support;

namespace Hirfolyam.Tests.Application;

public sealed class GetExchangeRatesQueryHandlerTests
{
    private static readonly DateTimeOffset Now = DateTimeOffset.Parse("2026-12-16T12:00:00Z");

    private string databaseName = null!;

    [SetUp]
    public void SetUp()
    {
        databaseName = Guid.NewGuid().ToString();
    }

    [Test]
    public async Task TheLastTwoDaysAreReturnedInForints()
    {
        await SeedAsync(
            Stored("2026-12-11", 368.43m, 1.082m),
            Stored("2026-12-15", 368.45m, 1.0733m, 5.3463m, 117.7693m),
            Stored("2026-12-14", 368.15m, 1.0754m));

        var result = await HandleAsync();

        Assert.That(result.Current!.Date, Is.EqualTo(new DateOnly(2026, 12, 15)));
        Assert.That(result.Current.Eur, Is.EqualTo(368.45m));
        Assert.That(result.Current.Usd, Is.EqualTo(343.2871m));
        Assert.That(result.Current.Ron, Is.EqualTo(68.9168m));
        Assert.That(result.Current.Rsd, Is.EqualTo(3.1286m));
        Assert.That(result.Previous!.Date, Is.EqualTo(new DateOnly(2026, 12, 14)));
        Assert.That(result.Previous.Eur, Is.EqualTo(368.15m));
        Assert.That(result.Previous.Usd, Is.EqualTo(342.3377m));
    }

    [Test]
    public async Task ASingleDayHasNoPreviousRates()
    {
        await SeedAsync(Stored("2026-12-15", 368.45m, 1.0733m));

        var result = await HandleAsync();

        Assert.That(result.Current, Is.Not.Null);
        Assert.That(result.Previous, Is.Null);
    }

    [Test]
    public async Task NothingIsReturnedBeforeTheFirstRefresh()
    {
        var result = await HandleAsync();

        Assert.That(result.Current, Is.Null);
        Assert.That(result.Previous, Is.Null);
    }

    [Test]
    public async Task TheHistoryCoversFiveYearsOldestFirst()
    {
        await SeedAsync(
            Stored("2021-12-14", 360m, 1.13m),
            Stored("2026-12-15", 368.45m, 1.0733m),
            Stored("2021-12-15", 361m, 1.13m),
            Stored("2021-12-17", 362m, 1.13m),
            Stored("2024-06-03", 390m, 1.09m));

        var result = await HandleHistoryAsync();

        // The 15th is kept, because its rate was still in effect on the 16th, the first day of the period.
        Assert.That(result.Items.Select(item => item.Date), Is.EqualTo(new[]
        {
            new DateOnly(2021, 12, 15),
            new DateOnly(2021, 12, 17),
            new DateOnly(2024, 6, 3),
            new DateOnly(2026, 12, 15)
        }));
        Assert.That(result.Items[^1].Usd, Is.EqualTo(343.2871m));
    }

    [Test]
    public async Task TheHistoryIsEmptyBeforeTheFirstRefresh()
    {
        Assert.That((await HandleHistoryAsync()).Items, Is.Empty);
    }

    private async Task<GetExchangeRatesResponse> HandleAsync()
    {
        await using var context = TestDatabase.Create(databaseName);

        return await new GetExchangeRatesQueryHandler(context)
            .Handle(new GetExchangeRatesQuery(), CancellationToken.None);
    }

    private async Task<GetExchangeRateHistoryResponse> HandleHistoryAsync()
    {
        await using var context = TestDatabase.Create(databaseName);

        return await new GetExchangeRateHistoryQueryHandler(context, new FixedTimeProvider(Now))
            .Handle(new GetExchangeRateHistoryQuery(), CancellationToken.None);
    }

    private async Task SeedAsync(params ExchangeRate[] rates)
    {
        await using var context = TestDatabase.Create(databaseName);
        context.ExchangeRates.AddRange(rates);
        await context.SaveChangesAsync();
    }

    private static ExchangeRate Stored(string date, decimal huf, decimal usd, decimal ron = 5.3463m, decimal rsd = 117.7693m)
    {
        return new ExchangeRate
        {
            Date = DateOnly.Parse(date),
            Huf = huf,
            Usd = usd,
            Ron = ron,
            Rsd = rsd,
            UpdatedAt = Now
        };
    }
}
