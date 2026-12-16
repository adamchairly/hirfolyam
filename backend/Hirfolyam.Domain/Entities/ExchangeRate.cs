namespace Hirfolyam.Domain.Entities;

// The ECB reference rates of one working day, against one euro
public sealed class ExchangeRate
{
    public DateOnly Date { get; set; }

    public decimal Huf { get; set; }

    public decimal Usd { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }
}
