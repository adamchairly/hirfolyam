using MediatR;

namespace Hirfolyam.Application.Features;

public sealed class GetExchangeRateHistoryQuery : IRequest<GetExchangeRateHistoryResponse>;

public sealed class GetExchangeRateHistoryResponse
{
    // Oldest first
    public required IReadOnlyList<ExchangeRateResponse> Items { get; init; }
}
