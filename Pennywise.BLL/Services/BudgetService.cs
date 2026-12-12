using Microsoft.EntityFrameworkCore;
using Pennywise.BLL.DTOs.Budgets;
using Pennywise.BLL.Interfaces;
using Pennywise.DAL.Database;
using Pennywise.DAL.Entities;

namespace Pennywise.BLL.Services
{
    public class BudgetService : IBudgetService
    {
        private readonly ApplicationDbContext _context;
        private readonly ICurrentUserService _currentUserService;
        public BudgetService(ApplicationDbContext context, ICurrentUserService currentUserService)
        {
            _context = context;
            _currentUserService = currentUserService;
        }
        public async Task<IEnumerable<BudgetResponseDto>> GetAllAsync(int month, int year)
        {
            var budgets = await _context.Budgets
                .Where(b => b.UserId == _currentUserService.UserId
                    && b.Month == month && b.Year == year)
                .Select(b => new BudgetResponseDto
                {
                    Id = b.Id,
                    CategoryId = b.CategoryId,
                    Amount = b.Amount,
                    Month = b.Month,
                    Year = b.Year,
                    SpentAmount = 0,
                    RemainingAmount = b.Amount,
                    UsagePercentage = 0
                })
                .ToListAsync();
            return budgets;
        }

        public async Task<BudgetResponseDto?> GetByIdAsync(int id)
        {
            var budget = await _context.Budgets
                .Where(b => b.Id == id && b.UserId == _currentUserService.UserId)
                .Select(b => new BudgetResponseDto
                {
                    Id = b.Id,
                    CategoryId = b.CategoryId,
                    Amount = b.Amount,
                    Month = b.Month,
                    Year = b.Year,
                    SpentAmount = 0,
                    RemainingAmount = b.Amount,
                    UsagePercentage = 0
                })
                .FirstOrDefaultAsync();
            return budget;
        }
        public async Task<BudgetResponseDto> CreateAsync(CreateBudgetDto dto)
        {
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
            return new BudgetResponseDto
            {
                Id = budget.Id,
                CategoryId = budget.CategoryId,
                Amount = budget.Amount,
                Month = budget.Month,
                Year = budget.Year,
                SpentAmount = 0,
                RemainingAmount = budget.Amount,
                UsagePercentage = 0
            };
        }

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

        public async Task<bool> DeleteAsync(int id)
        {
            var budget = await _context.Budgets
                .FirstOrDefaultAsync(b => b.Id == id && 
                    b.UserId == _currentUserService.UserId);
            if (budget == null)
            {
                return false;
            }
            _context.Budgets.Remove(budget);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
