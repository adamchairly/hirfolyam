namespace Hirfolyam.Domain.Entities;

// The rates of one working day, against one euro: the ECB reference rates, and for the dinar the official middle rate
// of the National Bank of Serbia
public sealed class ExchangeRate
{
    public DateOnly Date { get; set; }

    public decimal Huf { get; set; }

    public decimal Usd { get; set; }

    public decimal Ron { get; set; }

    public decimal Rsd { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }
}
