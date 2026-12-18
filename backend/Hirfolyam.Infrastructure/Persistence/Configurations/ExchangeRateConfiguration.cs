using Hirfolyam.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Hirfolyam.Infrastructure.Persistence;

public sealed class ExchangeRateConfiguration : IEntityTypeConfiguration<ExchangeRate>
{
    public void Configure(EntityTypeBuilder<ExchangeRate> builder)
    {
        builder.HasKey(rate => rate.Date);
        builder.Property(rate => rate.Huf).HasPrecision(18, 6);
        builder.Property(rate => rate.Usd).HasPrecision(18, 6);
        builder.Property(rate => rate.Ron).HasPrecision(18, 6);
        builder.Property(rate => rate.Rsd).HasPrecision(18, 6);
    }
}
