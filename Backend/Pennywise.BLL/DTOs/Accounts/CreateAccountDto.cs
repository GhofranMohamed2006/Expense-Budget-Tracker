using System.ComponentModel.DataAnnotations;
using Pennywise.Common.Enums;

namespace Pennywise.BLL.DTOs.Accounts;

public class CreateAccountDto
{
    [Required]
    [RegularExpression(@".*\S.*", ErrorMessage = "Account name cannot contain only whitespace.")]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [EnumDataType(typeof(AccountType))]
    public AccountType AccountType { get; set; }

    [Required]
    [Range(typeof(decimal), "0", "999999999")]
    public decimal OpeningBalance { get; set; }
}