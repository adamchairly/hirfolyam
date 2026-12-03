namespace Hirfolyam.Domain.Entities;

public sealed class Ticker
{
    public int Id { get; set; }

    // The code of the instrument at Yahoo Finance
    public required string Symbol { get; set; }

    public required string Name { get; set; }

    // Missing for indices, they are measured in points
    public string? Currency { get; set; }

    public int SortOrder { get; set; }

    public decimal? PreviousClose { get; set; }

    public DateTimeOffset? RefreshedAt { get; set; }
}
