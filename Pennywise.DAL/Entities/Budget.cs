
namespace Pennywise.DAL.Entities
{
    public class Budget
    {
        public int Id { get; set; }

        // Owner of the budget
        public string UserId { get; set; } = string.Empty;
        public ApplicationUser User { get; set; } = null!;

        // Optional category association
        public int? CategoryId { get; set; }
        public Category? Category { get; set; }

        // Budget details
        public decimal Amount { get; set; }

        public int Month { get; set; }

        public int Year { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
