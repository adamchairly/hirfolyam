using Hirfolyam.Domain.Entities;
using MediatR;

namespace Hirfolyam.Application.Features;

public sealed class GetExchangeRatesQuery : IRequest<GetExchangeRatesResponse>;

public sealed class GetExchangeRatesResponse
{
    public ExchangeRateResponse? Current { get; init; }

    // The working day before the current one
    public ExchangeRateResponse? Previous { get; init; }
}

// The forint value of one euro, dollar, leu and dinar
public sealed class ExchangeRateResponse
{
    public DateOnly Date { get; init; }

    public decimal Eur { get; init; }

    public decimal Usd { get; init; }

    public decimal Ron { get; init; }

    public decimal Rsd { get; init; }

    internal static ExchangeRateResponse From(ExchangeRate rate)
    {
        return new ExchangeRateResponse
        {
            Date = rate.Date,
            Eur = rate.Huf,
            Usd = Math.Round(rate.Huf / rate.Usd, 4),
            Ron = Math.Round(rate.Huf / rate.Ron, 4),
            Rsd = Math.Round(rate.Huf / rate.Rsd, 4)
        };
    }
}
