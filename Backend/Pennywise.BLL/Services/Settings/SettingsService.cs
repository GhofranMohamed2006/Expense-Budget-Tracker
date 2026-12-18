using Microsoft.EntityFrameworkCore;
using Pennywise.BLL.DTOs.Settings;
using Pennywise.BLL.Interfaces.Settings;
using Pennywise.Common.Exceptions;
using Pennywise.DAL.Database;
using Pennywise.DAL.Entities;

namespace Pennywise.BLL.Services.Settings;

public class SettingsService : ISettingsService
{
    private readonly ApplicationDbContext _context;

    public SettingsService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<UserSettingsDto> GetAsync(string userId)
    {
        var settings = await GetOrCreateAsync(userId);
        return ToDto(settings);
    }

    public async Task<UserSettingsDto> UpdateAsync(string userId, UserSettingsDto dto)
    {
        var settings = await GetOrCreateAsync(userId);

        if (dto.Language is not ("English" or "Arabic"))
            throw new ValidationFailedException(
                new Dictionary<string, string[]> { ["language"] = ["Language must be English or Arabic."] });

        if (dto.Theme is not ("dark" or "light"))
            throw new ValidationFailedException(
                new Dictionary<string, string[]> { ["theme"] = ["Theme must be dark or light."] });

        settings.Language = dto.Language;
        settings.Theme = dto.Theme;
        settings.BudgetNotifications = dto.BudgetNotifications;
        settings.TransactionNotifications = dto.TransactionNotifications;
        settings.ReportNotifications = dto.ReportNotifications;

        await _context.SaveChangesAsync();

        return ToDto(settings);
    }

    private async Task<UserSettings> GetOrCreateAsync(string userId)
    {
        var settings = await _context.UserSettings
            .FirstOrDefaultAsync(s => s.UserId == userId);

        if (settings is not null)
            return settings;

        settings = new UserSettings { UserId = userId };

        _context.UserSettings.Add(settings);
        await _context.SaveChangesAsync();

        return settings;
    }

    private static UserSettingsDto ToDto(UserSettings settings) => new()
    {
        Language = settings.Language,
        Theme = settings.Theme,
        BudgetNotifications = settings.BudgetNotifications,
        TransactionNotifications = settings.TransactionNotifications,
        ReportNotifications = settings.ReportNotifications
    };
}