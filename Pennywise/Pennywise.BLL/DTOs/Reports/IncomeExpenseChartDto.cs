namespace Pennywise.BLL.DTOs.Reports
{
    public class IncomeExpenseChartDto
    {
        public string Label { get; set; } = string.Empty;

        public decimal Income { get; set; }

        public decimal Expenses { get; set; }
    }
}