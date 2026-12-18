using Pennywise.BLL.DTOs.Settings;

namespace Pennywise.BLL.Interfaces.Settings;

public interface ISettingsService
{
    Task<UserSettingsDto> GetAsync(string userId);

    Task<UserSettingsDto> UpdateAsync(string userId, UserSettingsDto dto);
}