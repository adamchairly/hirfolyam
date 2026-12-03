using Hirfolyam.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Hirfolyam.Infrastructure.Persistence;

public sealed class TickerPriceConfiguration : IEntityTypeConfiguration<TickerPrice>
{
    public void Configure(EntityTypeBuilder<TickerPrice> builder)
    {
        builder.HasKey(price => new
        {
            price.TickerId,
            price.Time
        });
        builder.Property(price => price.Price).HasPrecision(18, 4);

        builder.HasOne<Ticker>()
            .WithMany()
            .HasForeignKey(price => price.TickerId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
