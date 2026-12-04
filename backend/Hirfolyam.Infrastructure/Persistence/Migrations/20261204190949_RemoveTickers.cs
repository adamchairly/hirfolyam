using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Hirfolyam.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RemoveTickers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TickerPrices");

            migrationBuilder.DropTable(
                name: "Tickers");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Tickers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: true),
                    Name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    PreviousClose = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: true),
                    RefreshedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    Symbol = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tickers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "TickerPrices",
                columns: table => new
                {
                    TickerId = table.Column<int>(type: "integer", nullable: false),
                    Time = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    Price = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TickerPrices", x => new { x.TickerId, x.Time });
                    table.ForeignKey(
                        name: "FK_TickerPrices_Tickers_TickerId",
                        column: x => x.TickerId,
                        principalTable: "Tickers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Tickers",
                columns: new[] { "Id", "Currency", "Name", "PreviousClose", "RefreshedAt", "SortOrder", "Symbol" },
                values: new object[,]
                {
                    { 1, null, "S&P 500", null, null, 1, "^GSPC" },
                    { 2, null, "Nasdaq", null, null, 2, "^IXIC" },
                    { 3, null, "Dow Jones", null, null, 3, "^DJI" },
                    { 4, null, "Russell 2000", null, null, 4, "^RUT" },
                    { 5, null, "MSCI World", null, null, 5, "^990100-USD-STRD" },
                    { 6, "HUF", "OTP", null, null, 6, "OTP.BD" },
                    { 7, "HUF", "MOL", null, null, 7, "MOL.BD" },
                    { 8, "HUF", "Richter", null, null, 8, "RICHT.BD" },
                    { 9, "HUF", "Magyar Telekom", null, null, 9, "MTEL.BD" },
                    { 10, "HUF", "4iG", null, null, 10, "4IG.BD" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Tickers_Symbol",
                table: "Tickers",
                column: "Symbol",
                unique: true);
        }
    }
}
