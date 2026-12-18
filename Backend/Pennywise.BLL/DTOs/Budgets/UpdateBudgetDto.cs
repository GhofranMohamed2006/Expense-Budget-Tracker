using System.ComponentModel.DataAnnotations;

namespace Pennywise.BLL.DTOs.Budgets
{
    public class UpdateBudgetDto
    {
        [Required]
        [Range(typeof(decimal), "0.01", "999999999")]
        public decimal Amount { get; set; }
    }
}
