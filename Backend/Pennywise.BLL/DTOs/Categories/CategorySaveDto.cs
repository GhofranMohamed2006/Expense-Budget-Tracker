using System.ComponentModel.DataAnnotations;
using Pennywise.Common.Enums;

namespace Pennywise.BLL.DTOs.Categories;

public class CategorySaveDto
{
    [Required]
    [StringLength(100, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;

    [EnumDataType(typeof(CategoryType))]
    public CategoryType Type { get; set; } = CategoryType.Expense;
}