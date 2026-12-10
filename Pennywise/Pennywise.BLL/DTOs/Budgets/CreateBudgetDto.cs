using System.ComponentModel.DataAnnotations;

namespace Pennywise.BLL.DTOs.Budgets
{
    public class CreateBudgetDto
    {
        public int? CategoryId { get; set; }

        [Required]
        [Range(typeof(decimal), "0.01", "999999999")]
        public decimal Amount { get; set; }

        [Required]
        [Range(1, 12)]
        public int Month { get; set; }

        [Required]
        [Range(2000, 2100)]
        public int Year { get; set; }
    }
}