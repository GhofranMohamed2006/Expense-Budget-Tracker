using Pennywise.Common.Enums;

namespace Pennywise.BLL.DTOs.Categories;

public class CategoryResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public CategoryType Type { get; set; }
    public bool IsDefault { get; set; }
    public DateTime CreatedAt { get; set; }
    public int TransactionCount { get; set; }
    public int BudgetCount { get; set; }
}