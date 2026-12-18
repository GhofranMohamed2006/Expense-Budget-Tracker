using Pennywise.BLL.DTOs.Categories;
using Pennywise.Common.Enums;

namespace Pennywise.BLL.Interfaces.Categories;

public interface ICategoryService
{
    Task<IEnumerable<CategoryResponseDto>> GetAllAsync(CategoryType? type = null);

    Task<CategoryResponseDto?> GetByIdAsync(int id);

    Task<CategoryResponseDto> CreateAsync(CategorySaveDto dto);

    Task<bool> UpdateAsync(int id, CategorySaveDto dto);

    Task<bool> DeleteAsync(int id);
}