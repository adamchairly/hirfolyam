using Hirfolyam.Application.Abstractions;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Hirfolyam.Application.Features;

internal sealed class GetTickersQueryHandler(
    IApplicationDbContext context,
    TimeProvider timeProvider) : IRequestHandler<GetTickersQuery, GetTickersResponse>
{
    // After this many hours without a successful refresh the price is not shown as current.
    private const int MaxAgeHours = 2;

    public async Task<GetTickersResponse> Handle(GetTickersQuery request, CancellationToken cancellationToken)
    {
        var cutoff = timeProvider.GetUtcNow().AddHours(-MaxAgeHours);

        var tickers = await context.Tickers
            .AsNoTracking()
            .Where(ticker => ticker.RefreshedAt >= cutoff && ticker.PreviousClose != null)
            .OrderBy(ticker => ticker.SortOrder)
            .Select(ticker => new
            {
                Ticker = ticker,
                Latest = context.TickerPrices
                    .Where(price => price.TickerId == ticker.Id)
                    .OrderByDescending(price => price.Time)
                    .FirstOrDefault()
            })
            .ToListAsync(cancellationToken);

        return new GetTickersResponse
        {
            Items = tickers
                .Where(item => item.Latest is not null)
                .Select(item => new TickerResponse
                {
                    Id = item.Ticker.Id,
                    Name = item.Ticker.Name,
                    Currency = item.Ticker.Currency,
                    Price = item.Latest!.Price,
                    PreviousClose = item.Ticker.PreviousClose!.Value,
                    Time = item.Latest.Time
                })
                .ToList()
        };
    }
}
