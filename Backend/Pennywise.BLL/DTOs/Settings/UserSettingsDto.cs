using System.ComponentModel.DataAnnotations;

namespace Pennywise.BLL.DTOs.Settings;

public class UserSettingsDto
{
    [Required]
    public string Language { get; set; } = "English";

    [Required]
    public string Theme { get; set; } = "dark";

    public bool BudgetNotifications { get; set; } = true;

    public bool TransactionNotifications { get; set; } = true;

    public bool ReportNotifications { get; set; } = false;
}