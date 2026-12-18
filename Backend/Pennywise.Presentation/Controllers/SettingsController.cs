using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pennywise.BLL.DTOs.Settings;
using Pennywise.BLL.Interfaces.Settings;
using Pennywise.Presentation.Extensions;

namespace Pennywise.Presentation.Controllers;

[Authorize]
[ApiController]
[Route("api/settings")]
public class SettingsController : ControllerBase
{
    private readonly ISettingsService _settings;

    public SettingsController(ISettingsService settings)
    {
        _settings = settings;
    }

    [HttpGet]
    public async Task<ActionResult<UserSettingsDto>> Get()
    {
        var userId = User.GetUserId();
        return Ok(await _settings.GetAsync(userId));
    }

    [HttpPut]
    public async Task<ActionResult<UserSettingsDto>> Update(UserSettingsDto dto)
    {
        var userId = User.GetUserId();
        return Ok(await _settings.UpdateAsync(userId, dto));
    }
}