using Pennywise.BLL.DTOs.Accounts;

namespace Pennywise.BLL.Interfaces.Accounts;

public interface IAccountService
{
    Task<IEnumerable<AccountResponseDto>> GetAllAsync();
    Task<AccountResponseDto?> GetByIdAsync(int id);
    Task<AccountResponseDto> CreateAsync(CreateAccountDto dto);
    Task<bool> UpdateAsync(int id, UpdateAccountDto dto);
    Task<bool> DeleteAsync(int id);
}