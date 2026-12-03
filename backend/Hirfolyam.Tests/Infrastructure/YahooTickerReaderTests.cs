using System.Net;
using System.Text;
using Hirfolyam.Application.Features;
using Hirfolyam.Infrastructure.Markets;

namespace Hirfolyam.Tests.Infrastructure;

public sealed class YahooTickerReaderTests
{
    [Test]
    public async Task PricesAndThePreviousCloseAreRead()
    {
        var handler = new StubHandler("""
            {"OTP.BD":{"timestamp":[1796284800,1796285700],"close":[39500.0,38730.5],"previousClose":39670.0,"chartPreviousClose":39710.0}}
            """);

        var series = (await ReadAsync(handler, "OTP.BD")).Single();

        Assert.That(series.Symbol, Is.EqualTo("OTP.BD"));
        Assert.That(series.PreviousClose, Is.EqualTo(39670m));
        Assert.That(series.Points, Is.EqualTo(new[]
        {
            new TickerPoint(DateTimeOffset.Parse("2026-12-03T08:00:00Z"), 39500m),
            new TickerPoint(DateTimeOffset.Parse("2026-12-03T08:15:00Z"), 38730.5m)
        }));
    }

    [Test]
    public async Task EverySymbolIsEscapedInOneRequest()
    {
        var handler = new StubHandler("{}");

        await ReadAsync(handler, "^GSPC", "OTP.BD");

        Assert.That(
            handler.RequestUri!.AbsoluteUri,
            Is.EqualTo("https://query1.finance.yahoo.com/v8/finance/spark?symbols=%5EGSPC,OTP.BD&range=5d&interval=15m"));
    }

    [Test]
    public async Task PeriodsWithoutAPriceAreLeftOut()
    {
        var handler = new StubHandler("""
            {"OTP.BD":{"timestamp":[1796284800,1796285700],"close":[39500.0,null],"previousClose":39670.0}}
            """);

        var series = (await ReadAsync(handler, "OTP.BD")).Single();

        Assert.That(series.Points.Single().Price, Is.EqualTo(39500m));
    }

    // The answer of Yahoo for a retired symbol, and for symbols it does not know.
    [TestCase("""{"RICHTER.BD":{"timestamp":[],"close":null,"previousClose":null,"chartPreviousClose":9680.0}}""")]
    [TestCase("""{"RICHTER.BD":{"timestamp":[1796284800],"close":[14160.0],"previousClose":null}}""")]
    [TestCase("""{"RICHTER.BD":{"timestamp":[1796284800],"close":[null],"previousClose":9680.0}}""")]
    [TestCase("""{"RICHTER.BD":null}""")]
    [TestCase("{}")]
    public async Task SymbolsWithoutUsableDataAreLeftOut(string body)
    {
        Assert.That(await ReadAsync(new StubHandler(body), "RICHTER.BD"), Is.Empty);
    }

    [Test]
    public void FailedRequestsAreReported()
    {
        var handler = new StubHandler("Too Many Requests", HttpStatusCode.TooManyRequests);

        Assert.That(() => ReadAsync(handler, "OTP.BD"), Throws.TypeOf<HttpRequestException>());
    }

    private static async Task<IReadOnlyCollection<TickerSeries>> ReadAsync(StubHandler handler, params string[] symbols)
    {
        using var client = new HttpClient(handler);

        return await new YahooTickerReader(client).ReadAsync(symbols, CancellationToken.None);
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
