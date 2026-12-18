namespace Pennywise.BLL.DTOs.Reports
{
    public class ReportSummaryDto
    {
        public decimal TotalIncome { get; set; }

        public decimal TotalExpenses { get; set; }

        public decimal NetSavings { get; set; }

        public int TotalTransactions { get; set; }
    }
}