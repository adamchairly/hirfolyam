namespace Hirfolyam.Application.Features;

public sealed record TickerPoint(DateTimeOffset Time, decimal Price);

// The points are in chronological order.
public sealed record TickerSeries(string Symbol, decimal PreviousClose, IReadOnlyList<TickerPoint> Points);
