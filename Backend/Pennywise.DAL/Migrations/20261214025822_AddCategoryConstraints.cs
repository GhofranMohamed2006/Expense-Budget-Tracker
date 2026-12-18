using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Pennywise.DAL.Migrations
{
    /// <inheritdoc />
    public partial class AddCategoryConstraints : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Categories_UserId",
                table: "Categories");

            migrationBuilder.CreateIndex(
                name: "IX_Categories_UserId_Type_Name",
                table: "Categories",
                columns: new[] { "UserId", "Type", "Name" },
                unique: true,
                filter: "[UserId] IS NOT NULL");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Categories_Default_User",
                table: "Categories",
                sql: "([IsDefault] = 1 AND [UserId] IS NULL) OR ([IsDefault] = 0 AND [UserId] IS NOT NULL)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Categories_UserId_Type_Name",
                table: "Categories");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Categories_Default_User",
                table: "Categories");

            migrationBuilder.CreateIndex(
                name: "IX_Categories_UserId",
                table: "Categories",
                column: "UserId");
        }
    }
}
