using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Pennywise.BLL.DTOs.Reports;
using Pennywise.BLL.Interfaces.Reports;
using Pennywise.Common.Enums;
using Pennywise.DAL.Database;

namespace Pennywise.BLL.Services.Reports
{
    public class ReportsService : IReportsService
    {
        private readonly ApplicationDbContext _db;

        public ReportsService(ApplicationDbContext db)
        {
            _db = db;
        }

        // =========================
        // 1. Summary
        // =========================
        public async Task<ReportSummaryDto> GetSummaryAsync(
            string userId,
            string period)
        {
            ValidateUserId(userId);

            var (startDate, endDate) = GetDateRange(period);

            var query = _db.Transactions
                .AsNoTracking()
                .Where(t => t.UserId == userId);

            if (startDate.HasValue)
                query = query.Where(t => t.TransactionDate >= startDate.Value);

            if (endDate.HasValue)
                query = query.Where(t => t.TransactionDate < endDate.Value);

            var transactions = await query
                .Select(t => new
                {
                    t.Type,
                    t.Amount
                })
                .ToListAsync();

            var income = transactions
                .Where(t => t.Type == TransactionType.Income)
                .Sum(t => t.Amount);

            var expenses = transactions
                .Where(t => t.Type == TransactionType.Expense)
                .Sum(t => t.Amount);

            return new ReportSummaryDto
            {
                TotalIncome = income,
                TotalExpenses = expenses,
                NetSavings = income - expenses,
                TotalTransactions = transactions.Count
            };
        }

        // =========================
        // 2. Income vs Expenses Chart
        // =========================
        public async Task<IEnumerable<IncomeExpenseChartDto>>
            GetIncomeExpenseChartAsync(string userId, string period)
        {
            ValidateUserId(userId);
            period = period?.Trim() ?? string.Empty;

            var (startDate, endDate) = GetDateRange(period);

            var query = _db.Transactions
                .AsNoTracking()
                .Where(t =>
                    t.UserId == userId &&
                    (t.Type == TransactionType.Income ||
                     t.Type == TransactionType.Expense));

            if (startDate.HasValue)
                query = query.Where(t => t.TransactionDate >= startDate.Value);

            if (endDate.HasValue)
                query = query.Where(t => t.TransactionDate < endDate.Value);

            var transactions = await query
                .Select(t => new
                {
                    t.TransactionDate,
                    t.Type,
                    t.Amount
                })
                .ToListAsync();


            var isMonthly = period.Equals(
                "ThisYear", StringComparison.OrdinalIgnoreCase) ||
                period.Equals("AllTime", StringComparison.OrdinalIgnoreCase);

            var grouped = transactions
                .GroupBy(t => isMonthly
                    ? new DateTime(t.TransactionDate.Year, t.TransactionDate.Month, 1)
                    : t.TransactionDate.Date)
                .ToDictionary(
                    g => g.Key,
                    g => new
                    {
                        Income = g.Where(t => t.Type == TransactionType.Income)
                                  .Sum(t => t.Amount),

                        Expenses = g.Where(t => t.Type == TransactionType.Expense)
                                    .Sum(t => t.Amount)
                    });

            DateTime firstDate;
            DateTime lastDate;

            if (period.Equals("Last7Days", StringComparison.OrdinalIgnoreCase))
            {
                firstDate = DateTime.Today.AddDays(-6);
                lastDate = DateTime.Today;
            }
            else if (period.Equals("ThisMonth", StringComparison.OrdinalIgnoreCase))
            {
                firstDate = new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1);
                lastDate = DateTime.Today;
            }
            else if (period.Equals("ThisYear", StringComparison.OrdinalIgnoreCase))
            {
                firstDate = new DateTime(DateTime.Today.Year, 1, 1);
                lastDate = new DateTime(DateTime.Today.Year, DateTime.Today.Month, 1);
            }
            else
            {
                if (!transactions.Any())
                    return Enumerable.Empty<IncomeExpenseChartDto>();

                firstDate = new DateTime(
                    transactions.Min(t => t.TransactionDate).Year,
                    transactions.Min(t => t.TransactionDate).Month, 1);

                lastDate = new DateTime(
                    transactions.Max(t => t.TransactionDate).Year,
                    transactions.Max(t => t.TransactionDate).Month, 1);
            }

            var result = new List<IncomeExpenseChartDto>();

            if (isMonthly)
            {
                for (var date = firstDate; date <= lastDate; date = date.AddMonths(1))
                {
                    grouped.TryGetValue(date, out var values);

                    result.Add(new IncomeExpenseChartDto
                    {
                        Label = date.ToString("MMM yyyy", CultureInfo.InvariantCulture),
                        Income = values?.Income ?? 0,
                        Expenses = values?.Expenses ?? 0
                    });
                }
            }
            else
            {
                for (var date = firstDate; date <= lastDate; date = date.AddDays(1))
                {
                    grouped.TryGetValue(date, out var values);

                    result.Add(new IncomeExpenseChartDto
                    {
                        Label = date.ToString("dd MMM", CultureInfo.InvariantCulture),
                        Income = values?.Income ?? 0,
                        Expenses = values?.Expenses ?? 0
                    });
                }
            }

            return result;
        }

        // =========================
        // 3. Expense Distribution
        // =========================
        public async Task<IEnumerable<ExpenseDistributionDto>>
            GetExpenseDistributionAsync(string userId, string period)
        {
            ValidateUserId(userId);

            var expenses = await GetExpenseGroupsAsync(userId, period);

            var totalExpenses = expenses.Sum(g => g.Amount);

            return expenses.Select(g => new ExpenseDistributionDto
            {
                CategoryId = g.CategoryId,
                CategoryName = g.CategoryName,
                Amount = g.Amount,
                Percentage = totalExpenses == 0
                    ? 0
                    : Math.Round(g.Amount / totalExpenses * 100, 2)
            });
        }

        // =========================
        // 4. Expense Breakdown
        // =========================
        public async Task<IEnumerable<ExpenseBreakdownDto>>
            GetExpenseBreakdownAsync(string userId, string period)
        {
            ValidateUserId(userId);

            var expenses = await GetExpenseGroupsAsync(userId, period);

            var totalExpenses = expenses.Sum(g => g.Amount);

            return expenses.Select(g => new ExpenseBreakdownDto
            {
                CategoryId = g.CategoryId,
                CategoryName = g.CategoryName,
                Amount = g.Amount,
                Percentage = totalExpenses == 0
                    ? 0
                    : Math.Round(g.Amount / totalExpenses * 100, 2)
            });
        }

        // =========================
        // Shared Expense Query
        // =========================
        private async Task<List<ExpenseGroupData>> GetExpenseGroupsAsync(
            string userId,
            string period)
        {
            var (startDate, endDate) = GetDateRange(period);

            var query = _db.Transactions
                .AsNoTracking()
                .Where(t =>
                    t.UserId == userId &&
                    t.Type == TransactionType.Expense);

            if (startDate.HasValue)
                query = query.Where(t => t.TransactionDate >= startDate.Value);

            if (endDate.HasValue)
                query = query.Where(t => t.TransactionDate < endDate.Value);

            return await query
                .GroupBy(t => new
                {
                    t.CategoryId,
                    CategoryName = t.Category != null
                        ? t.Category.Name
                        : "Uncategorized"
                })
                .Select(g => new ExpenseGroupData
                {
                    CategoryId = g.Key.CategoryId,
                    CategoryName = g.Key.CategoryName,
                    Amount = g.Sum(t => t.Amount)
                })
                .OrderByDescending(g => g.Amount)
                .ToListAsync();
        }

        // =========================
        // Date Range
        // =========================
        private static (DateTime? StartDate, DateTime? EndDate)
            GetDateRange(string period)
        {
            var today = DateTime.Today;
            var tomorrow = today.AddDays(1);

            return period?.Trim().ToLowerInvariant() switch
            {
                "last7days" => (today.AddDays(-6), tomorrow),

                "thismonth" => (
                    new DateTime(today.Year, today.Month, 1),
                    tomorrow),

                "thisyear" => (
                    new DateTime(today.Year, 1, 1),
                    tomorrow),

                "alltime" => (null, null),

                _ => throw new ArgumentException(
                    "Invalid period. Allowed values: Last7Days, ThisMonth, ThisYear, AllTime.")
            };
        }

        // =========================
        // Validation
        // =========================
        private static void ValidateUserId(string userId)
        {
            if (string.IsNullOrWhiteSpace(userId))
                throw new ArgumentException("User ID is required.", nameof(userId));
        }

        // =========================
        // Internal DTO
        // =========================
        private class ExpenseGroupData
        {
            public int? CategoryId { get; set; }

            public string CategoryName { get; set; } = string.Empty;

            public decimal Amount { get; set; }
        }
    }
}