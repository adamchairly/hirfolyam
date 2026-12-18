using System.Net;
using System.Text;
using Hirfolyam.Application.Features;
using Hirfolyam.Infrastructure.Markets;

namespace Hirfolyam.Tests.Infrastructure;

public sealed class FrankfurterExchangeRateReaderTests
{
    private const string DinarRates = """
        [
          {"date":"2026-12-14","base":"EUR","quote":"RSD","rate":117.7475},
          {"date":"2026-12-15","base":"EUR","quote":"RSD","rate":117.7693}
        ]
        """;

    [Test]
    public async Task RatesAreReadByDay()
    {
        var handler = new StubHandler(
            """
            [
              {"date":"2026-12-14","base":"EUR","quote":"HUF","rate":368.15},
              {"date":"2026-12-14","base":"EUR","quote":"RON","rate":5.3487},
              {"date":"2026-12-14","base":"EUR","quote":"USD","rate":1.0754},
              {"date":"2026-12-15","base":"EUR","quote":"USD","rate":1.0733},
              {"date":"2026-12-15","base":"EUR","quote":"RON","rate":5.3463},
              {"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45}
            ]
            """,
            DinarRates);

        var rates = await ReadAsync(handler, new DateOnly(2026, 12, 14));

        Assert.That(rates, Is.EqualTo(new[]
        {
            new DailyExchangeRate(new DateOnly(2026, 12, 14), 368.15m, 1.0754m, 5.3487m, 117.7475m),
            new DailyExchangeRate(new DateOnly(2026, 12, 15), 368.45m, 1.0733m, 5.3463m, 117.7693m)
        }));
    }

    [Test]
    public async Task TheRatesAreAskedFromTheGivenDay()
    {
        var handler = new StubHandler("[]", "[]");

        await ReadAsync(handler, new DateOnly(2021, 12, 6));

        // The dinar rates start earlier, so the first days have one even after a Serbian holiday.
        Assert.That(handler.RequestUris.Select(uri => uri.AbsoluteUri), Is.EqualTo(new[]
        {
            "https://api.frankfurter.dev/v2/rates?base=EUR&quotes=HUF,USD,RON&providers=ECB&from=2021-12-06",
            "https://api.frankfurter.dev/v2/rates?base=EUR&quotes=RSD&providers=NBS&from=2021-11-26"
        }));
    }

    [Test]
    public async Task ADayWithoutADinarRateHasTheLastOneBefore()
    {
        var handler = new StubHandler(
            """
            [
              {"date":"2027-01-06","base":"EUR","quote":"HUF","rate":368.15},
              {"date":"2027-01-06","base":"EUR","quote":"USD","rate":1.0754},
              {"date":"2027-01-06","base":"EUR","quote":"RON","rate":5.3487},
              {"date":"2027-01-07","base":"EUR","quote":"HUF","rate":368.45},
              {"date":"2027-01-07","base":"EUR","quote":"USD","rate":1.0733},
              {"date":"2027-01-07","base":"EUR","quote":"RON","rate":5.3463}
            ]
            """,
            """
            [
              {"date":"2026-12-31","base":"EUR","quote":"RSD","rate":117.5},
              {"date":"2027-01-06","base":"EUR","quote":"RSD","rate":117.7475},
              {"date":"2027-01-08","base":"EUR","quote":"RSD","rate":117.7693}
            ]
            """);

        var rates = await ReadAsync(handler, new DateOnly(2027, 1, 6));

        Assert.That(rates.Select(rate => (rate.Date, rate.Rsd)), Is.EqualTo(new[]
        {
            (new DateOnly(2027, 1, 6), 117.7475m),
            (new DateOnly(2027, 1, 7), 117.7475m)
        }));
    }

    [Test]
    public async Task ADinarRateIsKeptForTenDaysAtMost()
    {
        var handler = new StubHandler(
            """
            [
              {"date":"2026-12-14","base":"EUR","quote":"HUF","rate":368.15},
              {"date":"2026-12-14","base":"EUR","quote":"USD","rate":1.0754},
              {"date":"2026-12-14","base":"EUR","quote":"RON","rate":5.3487}
            ]
            """,
            """[{"date":"2026-12-03","base":"EUR","quote":"RSD","rate":117.7475}]""");

        Assert.That(await ReadAsync(handler, new DateOnly(2026, 12, 14)), Is.Empty);
    }

    // A day is left out when one of its rates is missing or unusable.
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},{"date":"2026-12-15","base":"EUR","quote":"RON","rate":5.3463}]""")]
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},{"date":"2026-12-15","base":"EUR","quote":"USD","rate":1.0733}]""")]
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},{"date":"2026-12-15","base":"EUR","quote":"RON","rate":5.3463},{"date":"2026-12-15","base":"EUR","quote":"USD","rate":0}]""")]
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},{"date":"2026-12-15","base":"EUR","quote":"RON","rate":5.3463},{"date":"2026-12-15","base":"USD","quote":"EUR","rate":0.93}]""")]
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},{"date":"2026-12-15","base":"EUR","quote":"RON","rate":5.3463},{"base":"EUR","quote":"USD","rate":1.0733}]""")]
    [TestCase("""[null]""")]
    [TestCase("[]")]
    public async Task DaysWithoutAllTheRatesAreLeftOut(string ecbBody)
    {
        Assert.That(await ReadAsync(new StubHandler(ecbBody, DinarRates), new DateOnly(2026, 12, 15)), Is.Empty);
    }

    [Test]
    public async Task DaysWithoutADinarRateAreLeftOut()
    {
        var handler = new StubHandler(
            """
            [
              {"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},
              {"date":"2026-12-15","base":"EUR","quote":"USD","rate":1.0733},
              {"date":"2026-12-15","base":"EUR","quote":"RON","rate":5.3463}
            ]
            """,
            """[{"date":"2026-12-15","base":"EUR","quote":"RSD","rate":0}]""");

        Assert.That(await ReadAsync(handler, new DateOnly(2026, 12, 15)), Is.Empty);
    }

    [Test]
    public void FailedRequestsAreReported()
    {
        var handler = new StubHandler("[]", "Too Many Requests", HttpStatusCode.TooManyRequests);

        Assert.That(() => ReadAsync(handler, new DateOnly(2026, 12, 15)), Throws.TypeOf<HttpRequestException>());
    }

    private static async Task<IReadOnlyList<DailyExchangeRate>> ReadAsync(StubHandler handler, DateOnly from)
    {
        using var client = new HttpClient(handler);

        return await new FrankfurterExchangeRateReader(client).ReadAsync(from, CancellationToken.None);
    }

    // Answers the ECB request with the first body, and the National Bank of Serbia request with the second.
    private sealed class StubHandler(string ecbBody, string dinarBody, HttpStatusCode dinarStatus = HttpStatusCode.OK)
        : HttpMessageHandler
    {
        public List<Uri> RequestUris { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            RequestUris.Add(request.RequestUri!);

            var isDinar = request.RequestUri!.Query.Contains("providers=NBS", StringComparison.Ordinal);

            return Task.FromResult(new HttpResponseMessage(isDinar ? dinarStatus : HttpStatusCode.OK)
            {
                Content = new StringContent(isDinar ? dinarBody : ecbBody, Encoding.UTF8, "application/json")
            });
        }
    }
}
