using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hirfolyam.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddRonAndRsdExchangeRates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // The stored days have no leu and dinar rates. The next refresh reads the five years again with them.
            migrationBuilder.Sql("""DELETE FROM "ExchangeRates";""");

            migrationBuilder.AddColumn<decimal>(
                name: "Ron",
                table: "ExchangeRates",
                type: "numeric(18,6)",
                precision: 18,
                scale: 6,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "Rsd",
                table: "ExchangeRates",
                type: "numeric(18,6)",
                precision: 18,
                scale: 6,
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Ron",
                table: "ExchangeRates");

            migrationBuilder.DropColumn(
                name: "Rsd",
                table: "ExchangeRates");
        }
    }
}
