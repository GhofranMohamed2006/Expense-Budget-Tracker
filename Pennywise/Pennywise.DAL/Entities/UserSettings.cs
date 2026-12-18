namespace Pennywise.DAL.Entities;

public class UserSettings
{
    public int Id { get; set; }

    public string UserId { get; set; } = string.Empty;

    public string Language { get; set; } = "English";

    public string Theme { get; set; } = "dark";

    public bool BudgetNotifications { get; set; } = true;

    public bool TransactionNotifications { get; set; } = true;

    public bool ReportNotifications { get; set; } = false;

    public ApplicationUser User { get; set; } = null!;
}