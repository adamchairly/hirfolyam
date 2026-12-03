using Hirfolyam.Domain.Catalogs;
using Hirfolyam.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Hirfolyam.Infrastructure.Persistence;

public sealed class TickerConfiguration : IEntityTypeConfiguration<Ticker>
{
    public void Configure(EntityTypeBuilder<Ticker> builder)
    {
        builder.HasKey(ticker => ticker.Id);
        builder.Property(ticker => ticker.Symbol).HasMaxLength(32);
        builder.Property(ticker => ticker.Name).HasMaxLength(100);
        builder.Property(ticker => ticker.Currency).HasMaxLength(3);
        builder.Property(ticker => ticker.PreviousClose).HasPrecision(18, 4);
        builder.HasIndex(ticker => ticker.Symbol).IsUnique();
        builder.HasData(Tickers.All);
    }
}
