using MediatR;

namespace Hirfolyam.Application.Features;

public sealed class GetExchangeRatesQuery : IRequest<GetExchangeRatesResponse>;

public sealed class GetExchangeRatesResponse
{
    public ExchangeRateResponse? Current { get; init; }

    // The working day before the current one
    public ExchangeRateResponse? Previous { get; init; }
}

// The forint value of one euro and one dollar
public sealed class ExchangeRateResponse
{
    public DateOnly Date { get; init; }

    public decimal Eur { get; init; }

    public decimal Usd { get; init; }

    internal static ExchangeRateResponse From(DateOnly date, decimal huf, decimal usd)
    {
        return new ExchangeRateResponse
        {
            Date = date,
            Eur = huf,
            Usd = Math.Round(huf / usd, 4)
        };
    }
}
