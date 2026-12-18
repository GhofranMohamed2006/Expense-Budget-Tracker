using Microsoft.EntityFrameworkCore;
using Pennywise.BLL.DTOs.Categories;
using Pennywise.BLL.Interfaces;
using Pennywise.BLL.Interfaces.Categories;
using Pennywise.Common.Enums;
using Pennywise.DAL.Database;
using Pennywise.DAL.Entities;

namespace Pennywise.BLL.Services.Categories;

public class CategoryService : ICategoryService
{
    private readonly ApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public CategoryService(
        ApplicationDbContext context,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    // Get all default and current user's categories
    public async Task<IEnumerable<CategoryResponseDto>> GetAllAsync(
        CategoryType? type = null)
    {
        var userId = _currentUserService.UserId;

        var query = _context.Categories
            .AsNoTracking()
            .Where(c => c.UserId == userId ||
                        (c.UserId == null && c.IsDefault));

        if (type.HasValue)
            query = query.Where(c => c.Type == type.Value);

        return await query
            .OrderBy(c => c.Name)
            .Select(c => new CategoryResponseDto
            {
                Id = c.Id,
                Name = c.Name,
                Type = c.Type,
                IsDefault = c.IsDefault,
                CreatedAt = c.CreatedAt,

                TransactionCount = _context.Transactions.Count(t =>
                    t.CategoryId == c.Id && t.UserId == userId),

                BudgetCount = _context.Budgets.Count(b =>
                    b.CategoryId == c.Id && b.UserId == userId)
            })
            .ToListAsync();
    }

    // Get category by ID
    public async Task<CategoryResponseDto?> GetByIdAsync(int id)
    {
        var userId = _currentUserService.UserId;

        return await _context.Categories
            .AsNoTracking()
            .Where(c => c.Id == id &&
                        (c.UserId == userId ||
                         (c.UserId == null && c.IsDefault)))
            .Select(c => new CategoryResponseDto
            {
                Id = c.Id,
                Name = c.Name,
                Type = c.Type,
                IsDefault = c.IsDefault,
                CreatedAt = c.CreatedAt,

                TransactionCount = _context.Transactions.Count(t =>
                    t.CategoryId == c.Id && t.UserId == userId),

                BudgetCount = _context.Budgets.Count(b =>
                    b.CategoryId == c.Id && b.UserId == userId)
            })
            .FirstOrDefaultAsync();
    }

    // Create custom category
    public async Task<CategoryResponseDto> CreateAsync(CategorySaveDto dto)
    {
        ValidateDto(dto);

        var userId = _currentUserService.UserId;
        var name = dto.Name.Trim();

        var exists = await _context.Categories.AnyAsync(c =>
            c.UserId == userId &&
            c.Type == dto.Type &&
            c.Name.ToLower() == name.ToLower());

        if (exists)
            throw new InvalidOperationException(
                "A category with this name already exists.");

        var category = new Category
        {
            UserId = userId,
            Name = name,
            Type = dto.Type,
            IsDefault = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Categories.Add(category);
        await _context.SaveChangesAsync();

        return new CategoryResponseDto
        {
            Id = category.Id,
            Name = category.Name,
            Type = category.Type,
            IsDefault = category.IsDefault,
            CreatedAt = category.CreatedAt,
            TransactionCount = 0,
            BudgetCount = 0
        };
    }

    // Update custom category
    public async Task<bool> UpdateAsync(int id, CategorySaveDto dto)
    {
        ValidateDto(dto);

        var userId = _currentUserService.UserId;

        var category = await _context.Categories.FirstOrDefaultAsync(c =>
            c.Id == id && c.UserId == userId);

        if (category == null)
            return false;

        var name = dto.Name.Trim();

        var exists = await _context.Categories.AnyAsync(c =>
            c.UserId == userId &&
            c.Type == dto.Type &&
            c.Name.ToLower() == name.ToLower() &&
            c.Id != id);

        if (exists)
            throw new InvalidOperationException(
                "A category with this name already exists.");

        if (dto.Type != category.Type)
        {
            var hasTransactions = await _context.Transactions.AnyAsync(t =>
                t.CategoryId == id && t.UserId == userId);

            var hasBudgets = await _context.Budgets.AnyAsync(b =>
                b.CategoryId == id && b.UserId == userId);

            if (hasTransactions || hasBudgets)
                throw new InvalidOperationException(
                    "Cannot change category type while it is used by transactions or budgets.");
        }

        category.Name = name;
        category.Type = dto.Type;

        await _context.SaveChangesAsync();

        return true;
    }

    // Delete custom category
    public async Task<bool> DeleteAsync(int id)
    {
        var userId = _currentUserService.UserId;

        var category = await _context.Categories.FirstOrDefaultAsync(c =>
            c.Id == id && c.UserId == userId);

        if (category == null)
            return false;

        var hasTransactions = await _context.Transactions.AnyAsync(t =>
            t.CategoryId == id && t.UserId == userId);

        var hasBudgets = await _context.Budgets.AnyAsync(b =>
            b.CategoryId == id && b.UserId == userId);

        if (hasTransactions || hasBudgets)
            throw new InvalidOperationException(
                "Cannot delete a category that is being used by transactions or budgets.");

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();

        return true;
    }

    // Validate input
    private static void ValidateDto(CategorySaveDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
            throw new ArgumentException("Category name is required.");

        if (!Enum.IsDefined(typeof(CategoryType), dto.Type))
            throw new ArgumentException("Invalid category type.");
    }
}