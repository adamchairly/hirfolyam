namespace Hirfolyam.Domain.Entities;

// The last price of a 15 minute period
public sealed class TickerPrice
{
    public int TickerId { get; set; }

    // The start of the period
    public DateTimeOffset Time { get; set; }

    public decimal Price { get; set; }
}
