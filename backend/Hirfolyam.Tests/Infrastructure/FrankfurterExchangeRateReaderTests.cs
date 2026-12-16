using System.Net;
using System.Text;
using Hirfolyam.Application.Features;
using Hirfolyam.Infrastructure.Markets;

namespace Hirfolyam.Tests.Infrastructure;

public sealed class FrankfurterExchangeRateReaderTests
{
    [Test]
    public async Task RatesAreReadByDay()
    {
        var handler = new StubHandler("""
            [
              {"date":"2026-12-14","base":"EUR","quote":"HUF","rate":368.15},
              {"date":"2026-12-14","base":"EUR","quote":"USD","rate":1.0754},
              {"date":"2026-12-15","base":"EUR","quote":"USD","rate":1.0733},
              {"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45}
            ]
            """);

        var rates = await ReadAsync(handler, new DateOnly(2026, 12, 14));

        Assert.That(rates, Is.EqualTo(new[]
        {
            new DailyExchangeRate(new DateOnly(2026, 12, 14), 368.15m, 1.0754m),
            new DailyExchangeRate(new DateOnly(2026, 12, 15), 368.45m, 1.0733m)
        }));
    }

    [Test]
    public async Task TheRatesAreAskedFromTheGivenDay()
    {
        var handler = new StubHandler("[]");

        await ReadAsync(handler, new DateOnly(2021, 12, 6));

        Assert.That(
            handler.RequestUri!.AbsoluteUri,
            Is.EqualTo("https://api.frankfurter.dev/v2/rates?base=EUR&quotes=HUF,USD&providers=ECB&from=2021-12-06"));
    }

    // A day is left out when one of its rates is missing or unusable.
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45}]""")]
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},{"date":"2026-12-15","base":"EUR","quote":"USD","rate":0}]""")]
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},{"date":"2026-12-15","base":"USD","quote":"EUR","rate":0.93}]""")]
    [TestCase("""[{"date":"2026-12-15","base":"EUR","quote":"HUF","rate":368.45},{"base":"EUR","quote":"USD","rate":1.0733}]""")]
    [TestCase("""[null]""")]
    [TestCase("[]")]
    public async Task DaysWithoutBothRatesAreLeftOut(string body)
    {
        Assert.That(await ReadAsync(new StubHandler(body), new DateOnly(2026, 12, 15)), Is.Empty);
    }

    [Test]
    public void FailedRequestsAreReported()
    {
        var handler = new StubHandler("Too Many Requests", HttpStatusCode.TooManyRequests);

        Assert.That(() => ReadAsync(handler, new DateOnly(2026, 12, 15)), Throws.TypeOf<HttpRequestException>());
    }

    private static async Task<IReadOnlyList<DailyExchangeRate>> ReadAsync(StubHandler handler, DateOnly from)
    {
        using var client = new HttpClient(handler);

        return await new FrankfurterExchangeRateReader(client).ReadAsync(from, CancellationToken.None);
    }

    private sealed class StubHandler(string body, HttpStatusCode status = HttpStatusCode.OK) : HttpMessageHandler
    {
        public Uri? RequestUri { get; private set; }

        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            RequestUri = request.RequestUri;

            return Task.FromResult(new HttpResponseMessage(status)
            {
                Content = new StringContent(body, Encoding.UTF8, "application/json")
            });
        }
    }
}
