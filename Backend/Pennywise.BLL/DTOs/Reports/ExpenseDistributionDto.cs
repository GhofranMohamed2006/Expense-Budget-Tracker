namespace Pennywise.BLL.DTOs.Reports
{
    public class ExpenseDistributionDto
    {
        public int? CategoryId { get; set; }

        public string CategoryName { get; set; } = string.Empty;

        public decimal Amount { get; set; }

        public decimal Percentage { get; set; }
    }
}