using Hirfolyam.Domain.Entities;

namespace Hirfolyam.Domain.Catalogs;

public static class Tickers
{
    // Yahoo still answers for some retired symbols (RICHTER.BD, MTELEKOM.BD) with prices from 2024.
    public static IReadOnlyList<Ticker> All { get; } =
    [
        new()
        {
            Id = 1,
            Symbol = "^GSPC",
            Name = "S&P 500",
            SortOrder = 1
        },
        new()
        {
            Id = 2,
            Symbol = "^IXIC",
            Name = "Nasdaq",
            SortOrder = 2
        },
        new()
        {
            Id = 3,
            Symbol = "^DJI",
            Name = "Dow Jones",
            SortOrder = 3
        },
        new()
        {
            Id = 4,
            Symbol = "^RUT",
            Name = "Russell 2000",
            SortOrder = 4
        },
        new()
        {
            Id = 5,
            Symbol = "^990100-USD-STRD",
            Name = "MSCI World",
            SortOrder = 5
        },
        new()
        {
            Id = 6,
            Symbol = "OTP.BD",
            Name = "OTP",
            Currency = "HUF",
            SortOrder = 6
        },
        new()
        {
            Id = 7,
            Symbol = "MOL.BD",
            Name = "MOL",
            Currency = "HUF",
            SortOrder = 7
        },
        new()
        {
            Id = 8,
            Symbol = "RICHT.BD",
            Name = "Richter",
            Currency = "HUF",
            SortOrder = 8
        },
        new()
        {
            Id = 9,
            Symbol = "MTEL.BD",
            Name = "Magyar Telekom",
            Currency = "HUF",
            SortOrder = 9
        },
        new()
        {
            Id = 10,
            Symbol = "4IG.BD",
            Name = "4iG",
            Currency = "HUF",
            SortOrder = 10
        }
    ];
}
