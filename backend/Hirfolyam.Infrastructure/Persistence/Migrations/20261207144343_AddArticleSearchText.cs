using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Hirfolyam.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddArticleSearchText : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("Npgsql:PostgresExtension:pg_trgm", ",,")
                .Annotation("Npgsql:PostgresExtension:unaccent", ",,");

            // unaccent() depends on the search path, so it is only STABLE. The wrapper names its dictionary,
            // which makes it IMMUTABLE and usable in a generated column.
            migrationBuilder.Sql("""
                CREATE FUNCTION public.immutable_unaccent(text)
                    RETURNS text
                    LANGUAGE sql
                    IMMUTABLE PARALLEL SAFE STRICT
                    RETURN public.unaccent('public.unaccent'::regdictionary, $1);
                """);

            migrationBuilder.AddColumn<string>(
                name: "SearchText",
                table: "Articles",
                type: "text",
                nullable: true,
                computedColumnSql: "public.immutable_unaccent(\"Title\" || E'\\n' || coalesce(\"LeadText\", ''))",
                stored: true);

            migrationBuilder.CreateIndex(
                name: "IX_Articles_SearchText",
                table: "Articles",
                column: "SearchText")
                .Annotation("Npgsql:IndexMethod", "gin")
                .Annotation("Npgsql:IndexOperators", new[] { "gin_trgm_ops" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Articles_SearchText",
                table: "Articles");

            migrationBuilder.DropColumn(
                name: "SearchText",
                table: "Articles");

            migrationBuilder.Sql("DROP FUNCTION public.immutable_unaccent(text);");

            migrationBuilder.AlterDatabase()
                .OldAnnotation("Npgsql:PostgresExtension:pg_trgm", ",,")
                .OldAnnotation("Npgsql:PostgresExtension:unaccent", ",,");
        }
    }
}
