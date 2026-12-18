namespace Hirfolyam.Application.Features;

// The forint, dollar, leu and dinar value of one euro on a working day
public sealed record DailyExchangeRate(DateOnly Date, decimal Huf, decimal Usd, decimal Ron, decimal Rsd);
