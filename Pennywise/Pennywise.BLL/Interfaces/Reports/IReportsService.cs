using System.Collections.Generic;
using System.Threading.Tasks;
using Pennywise.BLL.DTOs.Reports;

namespace Pennywise.BLL.Interfaces.Reports
{
    public interface IReportsService
    {
        Task<ReportSummaryDto> GetSummaryAsync(
            string userId,
            string period);

        Task<IEnumerable<IncomeExpenseChartDto>> GetIncomeExpenseChartAsync(
            string userId,
            string period);

        Task<IEnumerable<ExpenseDistributionDto>> GetExpenseDistributionAsync(
            string userId,
            string period);

        Task<IEnumerable<ExpenseBreakdownDto>> GetExpenseBreakdownAsync(
            string userId,
            string period);
    }
}