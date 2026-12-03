using MediatR;

namespace Hirfolyam.Application.Features;

public sealed class GetTickersQuery : IRequest<GetTickersResponse>;

public sealed class GetTickersResponse
{
    public required IReadOnlyList<TickerResponse> Items { get; init; }
}

public sealed class TickerResponse
{
    public int Id { get; init; }

    public required string Name { get; init; }

    public string? Currency { get; init; }

    public decimal Price { get; init; }

    public decimal PreviousClose { get; init; }

    public DateTimeOffset Time { get; init; }
}
