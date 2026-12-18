using Microsoft.EntityFrameworkCore;
using Pennywise.BLL.DTOs.Accounts;
using Pennywise.BLL.Interfaces;
using Pennywise.BLL.Interfaces.Accounts;
using Pennywise.Common.Enums;
using Pennywise.DAL.Database;
using Pennywise.DAL.Entities;

namespace Pennywise.BLL.Services.Accounts;

public class AccountService : IAccountService
{
    private readonly ApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public AccountService(
        ApplicationDbContext context,
        ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    // Get all accounts for current user
    public async Task<IEnumerable<AccountResponseDto>> GetAllAsync()
    {
        var userId = _currentUserService.UserId;

        // Get all accounts for current user
        var accounts = await _context.Accounts
            .Where(a => a.UserId == userId)
            .ToListAsync();

        // Calculate income, expenses and outgoing transfers
        var sourceTotals = await _context.Transactions
            .Where(t => t.UserId == userId)
            .GroupBy(t => new { t.AccountId, t.Type })
            .Select(g => new
            {
                AccountId = g.Key.AccountId,
                Type = g.Key.Type,
                Total = g.Sum(t => t.Amount)
            })
            .ToListAsync();

        // Calculate incoming transfers
        var incomingTotals = await _context.Transactions
            .Where(t => t.UserId == userId
                        && t.Type == TransactionType.Transfer
                        && t.TransferToAccountId.HasValue)
            .GroupBy(t => t.TransferToAccountId!.Value)
            .Select(g => new
            {
                AccountId = g.Key,
                Total = g.Sum(t => t.Amount)
            })
            .ToListAsync();

        var sourceDictionary = sourceTotals.ToDictionary(
            x => (x.AccountId, x.Type),
            x => x.Total);

        var incomingDictionary = incomingTotals.ToDictionary(
            x => x.AccountId,
            x => x.Total);

        var result = accounts.Select(account =>
        {
            sourceDictionary.TryGetValue(
                (account.Id, TransactionType.Income), out var income);

            sourceDictionary.TryGetValue(
                (account.Id, TransactionType.Expense), out var expenses);

            sourceDictionary.TryGetValue(
                (account.Id, TransactionType.Transfer), out var outgoing);

            incomingDictionary.TryGetValue(
                account.Id, out var incoming);

            return new AccountResponseDto
            {
                Id = account.Id,
                Name = account.Name,
                AccountType = account.AccountType,
                OpeningBalance = account.OpeningBalance,
                CurrentBalance = account.OpeningBalance
                                 + income
                                 - expenses
                                 - outgoing
                                 + incoming,
                IsActive = account.IsActive,
                CreatedAt = account.CreatedAt
            };
        }).ToList();

        return result;
    }

    // Get account by ID
    public async Task<AccountResponseDto?> GetByIdAsync(int id)
    {
        var account = await _context.Accounts
            .FirstOrDefaultAsync(a =>
                a.Id == id &&
                a.UserId == _currentUserService.UserId);

        if (account == null)
            return null;

        return await MapToResponseDto(account);
    }

    // Create account
    public async Task<AccountResponseDto> CreateAsync(CreateAccountDto dto)
    {
        var account = new Account
        {
            UserId = _currentUserService.UserId,
            Name = dto.Name.Trim(),
            AccountType = dto.AccountType,
            OpeningBalance = dto.OpeningBalance,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.Accounts.Add(account);
        await _context.SaveChangesAsync();

        return await MapToResponseDto(account);
    }

    // Update account
    public async Task<bool> UpdateAsync(int id, UpdateAccountDto dto)
    {
        var account = await _context.Accounts
            .FirstOrDefaultAsync(a =>
                a.Id == id &&
                a.UserId == _currentUserService.UserId);

        if (account == null)
            return false;

        account.Name = dto.Name.Trim();
        account.AccountType = dto.AccountType;
        account.IsActive = dto.IsActive;

        await _context.SaveChangesAsync();

        return true;
    }

    // Delete account
    public async Task<bool> DeleteAsync(int id)
    {
        var account = await _context.Accounts
            .FirstOrDefaultAsync(a =>
                a.Id == id &&
                a.UserId == _currentUserService.UserId);

        if (account == null)
            return false;

        var hasTransactions = await _context.Transactions.AnyAsync(t =>
            t.UserId == _currentUserService.UserId &&
            (t.AccountId == id || t.TransferToAccountId == id));

        if (hasTransactions)
        {
            throw new InvalidOperationException(
                "Cannot delete an account that has transactions. You can deactivate it instead.");
        }

        _context.Accounts.Remove(account);
        await _context.SaveChangesAsync();

        return true;
    }

    // Calculate account balance
    private async Task<AccountResponseDto> MapToResponseDto(Account account)
    {
        var transactions = _context.Transactions
            .Where(t => t.UserId == account.UserId);

        var income = await transactions
            .Where(t => t.AccountId == account.Id &&
                        t.Type == TransactionType.Income)
            .SumAsync(t => (decimal?)t.Amount) ?? 0;

        var expenses = await transactions
            .Where(t => t.AccountId == account.Id &&
                        t.Type == TransactionType.Expense)
            .SumAsync(t => (decimal?)t.Amount) ?? 0;

        var outgoingTransfers = await transactions
            .Where(t => t.AccountId == account.Id &&
                        t.Type == TransactionType.Transfer)
            .SumAsync(t => (decimal?)t.Amount) ?? 0;

        var incomingTransfers = await transactions
            .Where(t => t.TransferToAccountId == account.Id &&
                        t.Type == TransactionType.Transfer)
            .SumAsync(t => (decimal?)t.Amount) ?? 0;

        var currentBalance = account.OpeningBalance
                             + income
                             - expenses
                             - outgoingTransfers
                             + incomingTransfers;

        return new AccountResponseDto
        {
            Id = account.Id,
            Name = account.Name,
            AccountType = account.AccountType,
            OpeningBalance = account.OpeningBalance,
            CurrentBalance = currentBalance,
            IsActive = account.IsActive,
            CreatedAt = account.CreatedAt
        };
    }
}