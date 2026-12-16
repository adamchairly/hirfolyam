using Hirfolyam.Application.Abstractions;
using Hirfolyam.Application.Shared;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Hirfolyam.Application.Features;

internal sealed class GetExchangeRateHistoryQueryHandler(
    IApplicationDbContext context,
    TimeProvider timeProvider) : IRequestHandler<GetExchangeRateHistoryQuery, GetExchangeRateHistoryResponse>
{
    public async Task<GetExchangeRateHistoryResponse> Handle(
        GetExchangeRateHistoryQuery request,
        CancellationToken cancellationToken)
    {
        // The last day before the period is kept, so the chart starts with the rate in effect on its first day.
        var start = BudapestTime.GetDay(timeProvider.GetUtcNow()).AddYears(-ExchangeRateHistory.Years);
        var from = await context.ExchangeRates
            .Where(rate => rate.Date <= start)
            .MaxAsync(rate => (DateOnly?)rate.Date, cancellationToken) ?? start;
        var rates = await context.ExchangeRates
            .AsNoTracking()
            .Where(rate => rate.Date >= from)
            .OrderBy(rate => rate.Date)
            .Select(rate => new
            {
                rate.Date,
                rate.Huf,
                rate.Usd
            })
            .ToListAsync(cancellationToken);

        return new GetExchangeRateHistoryResponse
        {
            Items = rates
                .Select(rate => ExchangeRateResponse.From(rate.Date, rate.Huf, rate.Usd))
                .ToList()
        };
    }
}
