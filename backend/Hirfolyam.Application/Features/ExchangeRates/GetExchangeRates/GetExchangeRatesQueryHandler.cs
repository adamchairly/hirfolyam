using Hirfolyam.Application.Abstractions;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Hirfolyam.Application.Features;

internal sealed class GetExchangeRatesQueryHandler(IApplicationDbContext context)
    : IRequestHandler<GetExchangeRatesQuery, GetExchangeRatesResponse>
{
    public async Task<GetExchangeRatesResponse> Handle(GetExchangeRatesQuery request, CancellationToken cancellationToken)
    {
        var rates = await context.ExchangeRates
            .AsNoTracking()
            .OrderByDescending(rate => rate.Date)
            .Take(2)
            .Select(rate => new
            {
                rate.Date,
                rate.Huf,
                rate.Usd
            })
            .ToListAsync(cancellationToken);
        var responses = rates
            .Select(rate => ExchangeRateResponse.From(rate.Date, rate.Huf, rate.Usd))
            .ToList();

        return new GetExchangeRatesResponse
        {
            Current = responses.ElementAtOrDefault(0),
            Previous = responses.ElementAtOrDefault(1)
        };
    }
}
