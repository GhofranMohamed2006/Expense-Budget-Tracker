using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Pennywise.BLL.Interfaces;
using Pennywise.BLL.Services;
using Pennywise.BLL.Interfaces.Accounts;
using Pennywise.BLL.Services.Accounts;
using Pennywise.BLL.Interfaces.Categories;
using Pennywise.BLL.Services.Categories;
using Pennywise.BLL.Settings;
using Pennywise.BLL.Interfaces.Settings;
using Pennywise.BLL.Services.Settings;
using Pennywise.BLL.Interfaces.Transactions;
using Pennywise.BLL.Services.Transactions;
using Pennywise.BLL.Interfaces.Reports;
using Pennywise.BLL.Services.Reports;
using Pennywise.DAL;

namespace Pennywise.BLL;

public static class DependencyInjection
{
    /// <summary>Presentation only references BLL, so BLL wires up the DAL as well.</summary>
    public static IServiceCollection AddBusinessLayer(this IServiceCollection services, IConfiguration config)
    {
        var cs = config.GetConnectionString("DefaultConnection")
                 ?? throw new InvalidOperationException("Missing ConnectionStrings:DefaultConnection.");
        services.AddDataAccess(cs);

        services.Configure<JwtSettings>(config.GetSection(JwtSettings.SectionName));
        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IBudgetService, BudgetService>();
        services.AddScoped<ITransactionService, TransactionService>();
        services.AddScoped<IAccountService, AccountService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<ISettingsService, SettingsService>();
        services.AddScoped<IReportsService, ReportsService>();

        return services;
    }
}

