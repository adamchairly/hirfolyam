namespace Hirfolyam.Application.Features;

// The forint and dollar value of one euro on a working day
public sealed record DailyExchangeRate(DateOnly Date, decimal Huf, decimal Usd);
