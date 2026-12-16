using Hirfolyam.Application.Features;
using Hirfolyam.Domain.Entities;
using Hirfolyam.Tests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;

namespace Hirfolyam.Tests.Application;

public sealed class RefreshExchangeRatesCommandHandlerTests
{
    // Already the 16th in Budapest
    private static readonly DateTimeOffset Now = DateTimeOffset.Parse("2026-12-15T23:30:00Z");
    private static readonly DateTimeOffset Earlier = Now.AddDays(-1);

    private string databaseName = null!;

    [SetUp]
    public void SetUp()
    {
        databaseName = Guid.NewGuid().ToString();
    }

    [Test]
    public async Task TheFirstRefreshFillsFiveYears()
    {
        var reader = new StubReader(Rate("2021-12-16", 363.78m, 1.1314m), Rate("2026-12-15", 368.45m, 1.0733m));

        await HandleAsync(reader);

        Assert.That(reader.From, Is.EqualTo(new DateOnly(2021, 12, 16)));
        Assert.That((await ReadRatesAsync()).Select(rate => (rate.Date, rate.Huf, rate.Usd, rate.UpdatedAt)), Is.EqualTo(new[]
        {
            (new DateOnly(2021, 12, 16), 363.78m, 1.1314m, Now),
            (new DateOnly(2026, 12, 15), 368.45m, 1.0733m, Now)
        }));
    }

    [Test]
    public async Task LaterRefreshesReadTheLastWeekAgainAndUpdateTheChangedDays()
    {
        await SeedAsync(
            Stored("2026-12-10", 367.63m, 1.0855m),
            Stored("2026-12-11", 368.43m, 1.082m),
            Stored("2026-12-14", 368.15m, 1.0754m));
        var reader = new StubReader(
            Rate("2026-12-11", 368.43m, 1.082m),
            Rate("2026-12-14", 368.2m, 1.0754m),
            Rate("2026-12-15", 368.45m, 1.0733m));

        await HandleAsync(reader);

        Assert.That(reader.From, Is.EqualTo(new DateOnly(2026, 12, 7)));
        Assert.That((await ReadRatesAsync()).Select(rate => (rate.Date, rate.Huf, rate.UpdatedAt)), Is.EqualTo(new[]
        {
            (new DateOnly(2026, 12, 10), 367.63m, Earlier),
            (new DateOnly(2026, 12, 11), 368.43m, Earlier),
            (new DateOnly(2026, 12, 14), 368.2m, Now),
            (new DateOnly(2026, 12, 15), 368.45m, Now)
        }));
    }

    // Days older than the asked period, and days after today
    [Test]
    public async Task DaysOutsideThePeriodAreNotStored()
    {
        await SeedAsync(Stored("2026-12-14", 368.15m, 1.0754m));

        await HandleAsync(new StubReader(
            Rate("2026-12-01", 380m, 1.1m),
            Rate("2026-12-15", 368.45m, 1.0733m),
            Rate("2026-12-17", 360m, 1.1m)));

        Assert.That(
            (await ReadRatesAsync()).Select(rate => rate.Date),
            Is.EqualTo(new[] { new DateOnly(2026, 12, 14), new DateOnly(2026, 12, 15) }));
    }

    [Test]
    public async Task AFailedReadKeepsTheStoredRates()
    {
        await SeedAsync(Stored("2026-12-14", 368.15m, 1.0754m));

        Assert.That(() => HandleAsync(new StubReader { Failure = new HttpRequestException("Down") }), Throws.Nothing);
        Assert.That((await ReadRatesAsync()).Single().Huf, Is.EqualTo(368.15m));
    }

    private async Task HandleAsync(StubReader reader)
    {
        await using var context = TestDatabase.Create(databaseName);
        var handler = new RefreshExchangeRatesCommandHandler(
            context,
            reader,
            new FixedTimeProvider(Now),
            NullLogger<RefreshExchangeRatesCommandHandler>.Instance);

        await handler.Handle(new RefreshExchangeRatesCommand(), CancellationToken.None);
    }

    private async Task SeedAsync(params ExchangeRate[] rates)
    {
        await using var context = TestDatabase.Create(databaseName);
        context.ExchangeRates.AddRange(rates);
        await context.SaveChangesAsync();
    }

    private async Task<List<ExchangeRate>> ReadRatesAsync()
    {
        await using var context = TestDatabase.Create(databaseName);

        return await context.ExchangeRates.OrderBy(rate => rate.Date).ToListAsync();
    }

    private static DailyExchangeRate Rate(string date, decimal huf, decimal usd)
    {
        return new DailyExchangeRate(DateOnly.Parse(date), huf, usd);
    }

    private static ExchangeRate Stored(string date, decimal huf, decimal usd)
    {
        return new ExchangeRate
        {
            Date = DateOnly.Parse(date),
            Huf = huf,
            Usd = usd,
            UpdatedAt = Earlier
        };
    }

    private sealed class StubReader(params DailyExchangeRate[] rates) : IExchangeRateReader
    {
        public DateOnly? From { get; private set; }

        public Exception? Failure { get; init; }

        public Task<IReadOnlyList<DailyExchangeRate>> ReadAsync(DateOnly from, CancellationToken cancellationToken)
        {
            From = from;

            return Failure is null
                ? Task.FromResult<IReadOnlyList<DailyExchangeRate>>(rates)
                : Task.FromException<IReadOnlyList<DailyExchangeRate>>(Failure);
        }
    }
}
