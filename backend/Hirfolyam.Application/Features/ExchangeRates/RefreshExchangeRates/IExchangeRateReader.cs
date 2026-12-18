namespace Hirfolyam.Application.Features;

public interface IExchangeRateReader
{
    // Returns the working days from the given day on, each once. Days without all the rates are left out.
    Task<IReadOnlyList<DailyExchangeRate>> ReadAsync(DateOnly from, CancellationToken cancellationToken);
}
