namespace Hirfolyam.Application.Features;

public interface ITickerReader
{
    // Symbols without usable data are left out of the result.
    Task<IReadOnlyCollection<TickerSeries>> ReadAsync(
        IReadOnlyCollection<string> symbols,
        CancellationToken cancellationToken);
}
