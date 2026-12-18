using Microsoft.EntityFrameworkCore;
using Pennywise.BLL.DTOs.Budgets;
using Pennywise.BLL.Interfaces;
using Pennywise.DAL.Database;
using Pennywise.DAL.Entities;
using Pennywise.Common.Enums;

namespace Pennywise.BLL.Services
{
    public class BudgetService : IBudgetService
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;

        public BudgetService(
            ApplicationDbContext context,
            ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }

        // Get all budgets for a specific month
        public async Task<IEnumerable<BudgetResponseDto>> GetAllAsync(int month, int year)
        {
            var budgets = await _context.Budgets
                .Where(b => b.UserId == _currentUserService.UserId
                    && b.Month == month
                    && b.Year == year)
                .ToListAsync();

            var result = new List<BudgetResponseDto>();

            foreach (var budget in budgets)
            {
                result.Add(await MapToResponseDto(budget));
            }

            return result;
        }

        // Get a specific budget by ID
        public async Task<BudgetResponseDto?> GetByIdAsync(int id)
        {
            var budget = await _context.Budgets
                .FirstOrDefaultAsync(b => b.Id == id
                    && b.UserId == _currentUserService.UserId);

            if (budget == null)
            {
                return null;
            }

            return await MapToResponseDto(budget);
        }

        // Create a new budget
        public async Task<BudgetResponseDto> CreateAsync(CreateBudgetDto dto)
        {
            // Validate category if provided
            if (dto.CategoryId.HasValue)
            {
                var categoryExists = await _context.Categories.AnyAsync(c =>
                    c.Id == dto.CategoryId.Value &&
                    (c.UserId == _currentUserService.UserId || c.UserId == null) &&
                    c.Type == CategoryType.Expense);

                if (!categoryExists)
                {
                    throw new ArgumentException(
                        "Invalid category. Please select a valid expense category.");
                }
            }

            // Check if budget already exists
            var budgetExists = await _context.Budgets.AnyAsync(b =>
                b.UserId == _currentUserService.UserId &&
                b.CategoryId == dto.CategoryId &&
                b.Month == dto.Month &&
                b.Year == dto.Year);

            if (budgetExists)
            {
                throw new ArgumentException(
                    "A budget already exists for this category in the selected month.");
            }

            var budget = new Budget
            {
                UserId = _currentUserService.UserId,
                CategoryId = dto.CategoryId,
                Amount = dto.Amount,
                Month = dto.Month,
                Year = dto.Year,
                CreatedAt = DateTime.UtcNow,
            };

            _context.Budgets.Add(budget);
            await _context.SaveChangesAsync();

            return await MapToResponseDto(budget);
        }

        // Update an existing budget
        public async Task<bool> UpdateAsync(int id, UpdateBudgetDto dto)
        {
            var budget = await _context.Budgets
                .FirstOrDefaultAsync(b => b.Id == id
                    && b.UserId == _currentUserService.UserId);

            if (budget == null)
            {
                return false;
            }

            budget.Amount = dto.Amount;

            await _context.SaveChangesAsync();

            return true;
        }

        // Delete a budget
        public async Task<bool> DeleteAsync(int id)
        {
            var budget = await _context.Budgets
                .FirstOrDefaultAsync(b => b.Id == id
                    && b.UserId == _currentUserService.UserId);

            if (budget == null)
            {
                return false;
            }

            _context.Budgets.Remove(budget);

            await _context.SaveChangesAsync();

            return true;
        }

        // Calculate budget spending details
        private async Task<BudgetResponseDto> MapToResponseDto(Budget budget)
        {
            var startDate = new DateTime(budget.Year, budget.Month, 1);
            var endDate = startDate.AddMonths(1);

            var expenses = _context.Transactions
                .Where(t => t.UserId == budget.UserId
                    && t.Type == TransactionType.Expense
                    && t.TransactionDate >= startDate
                    && t.TransactionDate < endDate);

            // Filter by category if this is a category-specific budget
            if (budget.CategoryId.HasValue)
            {
                expenses = expenses.Where(t => t.CategoryId == budget.CategoryId);
            }

            var spentAmount = await expenses.SumAsync(t => (decimal?)t.Amount) ?? 0;

            var categoryName = budget.CategoryId.HasValue
                ? await _context.Categories
                    .Where(c => c.Id == budget.CategoryId.Value)
                    .Select(c => c.Name)
                    .FirstOrDefaultAsync()
                : null;

            return new BudgetResponseDto
            {
                Id = budget.Id,
                CategoryId = budget.CategoryId,
                CategoryName = categoryName,
                Amount = budget.Amount,
                Month = budget.Month,
                Year = budget.Year,
                SpentAmount = spentAmount,
                RemainingAmount = budget.Amount - spentAmount,
                UsagePercentage = budget.Amount > 0
                    ? (double)(spentAmount / budget.Amount * 100)
                    : 0
            };
        }
    }
}